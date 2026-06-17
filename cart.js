/* ============================================================
   Shining Springs — cart
   - Live product data (price + availability + variant IDs) via the
     Shopify Storefront API (public token, safe in client code).
   - Checkout hands off to Shopify's native cart permalink
     (https://shining-springs.com/cart/{variantId}:{qty}) ->
     Shopify's secure checkout (payment, VAT, shipping).
   - Falls back to baked-in prices if the API is unreachable.
   ============================================================ */
(function () {
  "use strict";

  var CHECKOUT_DOMAIN = "shining-springs.com";          // nice domain for checkout
  var SF_DOMAIN = "wfyez1-53.myshopify.com";            // Storefront API endpoint
  var SF_TOKEN = "1f8a77d137c26ae8e3e7c993bc2bf70d";    // PUBLIC Storefront token (safe client-side)
  var SF_VER = "2025-01";
  var CUR = "€";
  var KEY = "ss_cart_v1";

  // handle -> static presentation (local images + friendly names + size labels)
  var PRODUCTS = {
    "moffee-adaptogenic-mushroom-drink": {
      name: "Moffee", img: "photos/rn-image_picker_lib_temp_0c98b5c9-4134-4f38-a472-b3c53454c13a.png",
      labels: { "0.150 gr": "150 g", "0.400 gr": "400 g" }
    },
    "hot-chocolate-with-lions-mane-reishi-cordyceps": { name: "Hot Choco", img: "photos/hot-choco-cacao-chaga-cayenne.jpg" },
    "chili-chaga": { name: "Chili Chaga", img: "photos/choco-coco-cacao-chaga-coconut.jpg" },
    "green-fusion-omega-3-d-tox-smoothie-mix": { name: "Green Fusion", img: "photos/Green_Fusion_Alkalizing_Superfood_Blend.jpg" }
  };

  // variantId -> { title, variant, price, img, available }  (seeded as fallback, refreshed live)
  var CATALOG = {
    "53183028822339": { title: "Moffee", variant: "150 g", price: 37.0, img: PRODUCTS["moffee-adaptogenic-mushroom-drink"].img, available: true },
    "53183028855107": { title: "Moffee", variant: "400 g", price: 94.0, img: PRODUCTS["moffee-adaptogenic-mushroom-drink"].img, available: true },
    "53113744359747": { title: "Hot Choco", variant: "", price: 14.0, img: PRODUCTS["hot-chocolate-with-lions-mane-reishi-cordyceps"].img, available: true },
    "53113744032067": { title: "Chili Chaga", variant: "", price: 12.0, img: PRODUCTS["chili-chaga"].img, available: true },
    "53113743900995": { title: "Green Fusion", variant: "", price: 22.0, img: PRODUCTS["green-fusion-omega-3-d-tox-smoothie-mix"].img, available: true }
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var money = function (n) { return CUR + n.toFixed(2); };
  var gidNum = function (gid) { return String(gid).replace(/^.*\//, ""); };

  var cart = load();
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() { localStorage.setItem(KEY, JSON.stringify(cart)); }

  function count() { return Object.keys(cart).reduce(function (a, id) { return a + cart[id]; }, 0); }
  function subtotal() { return Object.keys(cart).reduce(function (s, id) { return s + (CATALOG[id] ? CATALOG[id].price * cart[id] : 0); }, 0); }

  function add(id, qty) { if (!CATALOG[id]) return; cart[id] = (cart[id] || 0) + (qty || 1); save(); render(); open(); }
  function setQty(id, qty) { if (!cart[id]) return; if (qty <= 0) { delete cart[id]; } else { cart[id] = qty; } save(); render(); }

  var body = document.body;
  function open() { body.classList.add("cart-open"); var d = $(".cart-drawer"); if (d) d.setAttribute("aria-hidden", "false"); }
  function close() { body.classList.remove("cart-open"); var d = $(".cart-drawer"); if (d) d.setAttribute("aria-hidden", "true"); }

  function render() {
    var itemsEl = $("[data-cart-items]"), emptyEl = $("[data-cart-empty]"), footEl = $("[data-cart-foot]");
    var n = count();
    $$("[data-cart-count]").forEach(function (b) { b.textContent = n; b.hidden = n === 0; });
    if (!itemsEl) return;
    var ids = Object.keys(cart);
    if (ids.length === 0) {
      itemsEl.innerHTML = "";
      if (emptyEl) emptyEl.style.display = "";
      if (footEl) footEl.hidden = true;
      return;
    }
    if (emptyEl) emptyEl.style.display = "none";
    if (footEl) footEl.hidden = false;
    itemsEl.innerHTML = ids.map(function (id) {
      var p = CATALOG[id]; if (!p) return "";
      var q = cart[id];
      return '<div class="cart-item" data-id="' + id + '">' +
        '<div class="cart-item__img"><img src="' + p.img + '" alt="' + p.title + '"></div>' +
        '<div class="cart-item__info">' +
          '<div class="cart-item__top"><span class="cart-item__title">' + p.title +
            (p.variant ? ' <span class="cart-item__var">' + p.variant + '</span>' : '') +
          '</span><button type="button" class="cart-item__rm" data-rm aria-label="Remove">&times;</button></div>' +
          '<div class="cart-item__bottom">' +
            '<div class="qty"><button type="button" class="qty__btn" data-dec aria-label="Decrease">&minus;</button>' +
            '<span class="qty__n">' + q + '</span>' +
            '<button type="button" class="qty__btn" data-inc aria-label="Increase">+</button></div>' +
            '<span class="cart-item__price">' + money(p.price * q) + '</span>' +
          '</div>' +
        '</div></div>';
    }).join("");
    var sub = $("[data-cart-subtotal]"); if (sub) sub.textContent = money(subtotal());
  }

  function checkout() {
    var ids = Object.keys(cart); if (!ids.length) return;
    var parts = ids.map(function (id) { return id + ":" + cart[id]; });
    window.location.href = "https://" + CHECKOUT_DOMAIN + "/cart/" + parts.join(",");
  }

  // ---- live data via Storefront API ----
  function loadLive() {
    var handles = Object.keys(PRODUCTS);
    var q = "{" + handles.map(function (h, i) {
      return "p" + i + ': product(handle:"' + h + '"){ handle variants(first:10){ nodes { id title availableForSale price{ amount } } } }';
    }).join(" ") + "}";
    fetch("https://" + SF_DOMAIN + "/api/" + SF_VER + "/graphql.json", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": SF_TOKEN },
      body: JSON.stringify({ query: q })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.data) return;
      Object.keys(j.data).forEach(function (k) {
        var prod = j.data[k]; if (!prod) return;
        var meta = PRODUCTS[prod.handle]; if (!meta) return;
        prod.variants.nodes.forEach(function (v) {
          var id = gidNum(v.id);
          var label = (meta.labels && meta.labels[v.title]) || (v.title === "Default Title" ? "" : v.title);
          CATALOG[id] = { title: meta.name, variant: label, price: parseFloat(v.price.amount), img: meta.img, available: v.availableForSale };
        });
      });
      updatePrices();
      render();
    }).catch(function () { /* keep baked-in fallback */ });
  }

  // reflect live prices/availability on the product cards
  function updatePrices() {
    // single-variant price tags + add buttons
    $$("[data-add][data-variant]").forEach(function (btn) {
      var id = btn.getAttribute("data-variant");
      var p = CATALOG[id]; if (!p) return;
      var buy = btn.closest(".buy");
      var tag = buy && buy.querySelector(".price-tag");
      if (!p.available) {
        if (tag) tag.textContent = "Sold out";
        btn.disabled = true; btn.classList.add("is-disabled");
      } else if (tag) {
        tag.textContent = money(p.price);
      }
    });
    // Moffee size options
    $$(".variant-opt").forEach(function (opt) {
      var id = opt.getAttribute("data-variant");
      var p = CATALOG[id]; if (!p) return;
      opt.textContent = (p.variant || "") + " · " + money(p.price);
      if (!p.available) { opt.disabled = true; opt.classList.add("is-disabled"); }
    });
  }

  // ---- events ----
  document.addEventListener("click", function (e) {
    var t = e.target;
    var opt = t.closest && t.closest(".variant-opt");
    if (opt && !opt.disabled) {
      $$(".variant-opt", opt.parentNode).forEach(function (o) { o.classList.remove("is-active"); });
      opt.classList.add("is-active"); return;
    }
    var addBtn = t.closest && t.closest("[data-add]");
    if (addBtn && !addBtn.disabled) {
      var id = addBtn.getAttribute("data-variant");
      if (!id) {
        var bodyEl = addBtn.closest(".product-body") || document;
        var active = $(".variant-opt.is-active", bodyEl);
        if (active) id = active.getAttribute("data-variant");
      }
      if (id) { add(id); addBtn.classList.add("added"); setTimeout(function () { addBtn.classList.remove("added"); }, 900); }
      return;
    }
    if (t.closest && t.closest("[data-cart-open]")) { open(); return; }
    if (t.closest && t.closest("[data-cart-close]")) { close(); return; }
    if (t.closest && t.closest("[data-cart-checkout]")) { checkout(); return; }
    var row = t.closest && t.closest(".cart-item");
    if (row) {
      var rid = row.getAttribute("data-id");
      if (t.closest("[data-inc]")) setQty(rid, (cart[rid] || 0) + 1);
      else if (t.closest("[data-dec]")) setQty(rid, (cart[rid] || 0) - 1);
      else if (t.closest("[data-rm]")) setQty(rid, 0);
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  render();
  loadLive();
})();
