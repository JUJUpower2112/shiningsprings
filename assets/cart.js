/* ============================================================
   Shining Springs — native Shopify AJAX cart
   Uses /cart/add.js, /cart.js, /cart/change.js. No API token.
   Checkout is the native /checkout (link in the drawer).
   ============================================================ */
(function () {
  "use strict";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function fmt(cents, cur) {
    try { return new Intl.NumberFormat(undefined, { style: "currency", currency: cur || "EUR" }).format((cents || 0) / 100); }
    catch (e) { return "€" + ((cents || 0) / 100).toFixed(2); }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var body = document.body;
  function openCart() { body.classList.add("cart-open"); var d = $(".cart-drawer"); if (d) d.setAttribute("aria-hidden", "false"); }
  function closeCart() { body.classList.remove("cart-open"); var d = $(".cart-drawer"); if (d) d.setAttribute("aria-hidden", "true"); }

  function getCart() { return fetch("/cart.js", { headers: { Accept: "application/json" } }).then(function (r) { return r.json(); }); }

  function render(cart) {
    var itemsEl = $("[data-cart-items]"), emptyEl = $("[data-cart-empty]"), footEl = $("[data-cart-foot]");
    $$("[data-cart-count]").forEach(function (b) { b.textContent = cart.item_count; b.hidden = cart.item_count === 0; });
    if (!itemsEl) return;
    if (cart.item_count === 0) {
      itemsEl.innerHTML = "";
      if (emptyEl) emptyEl.style.display = "";
      if (footEl) footEl.hidden = true;
      return;
    }
    if (emptyEl) emptyEl.style.display = "none";
    if (footEl) footEl.hidden = false;
    itemsEl.innerHTML = cart.items.map(function (it) {
      var img = it.image ? '<img src="' + it.image + '" alt="' + esc(it.product_title) + '">' : "";
      var vt = (it.variant_title && it.variant_title !== "Default Title") ? ' <span class="cart-item__var">' + esc(it.variant_title) + "</span>" : "";
      return '<div class="cart-item" data-key="' + it.key + '">' +
        '<div class="cart-item__img">' + img + "</div>" +
        '<div class="cart-item__info">' +
          '<div class="cart-item__top"><span class="cart-item__title">' + esc(it.product_title) + vt + "</span>" +
          '<button type="button" class="cart-item__rm" data-rm aria-label="Remove">&times;</button></div>' +
          '<div class="cart-item__bottom"><div class="qty">' +
            '<button type="button" class="qty__btn" data-dec aria-label="Decrease">&minus;</button>' +
            '<span class="qty__n">' + it.quantity + "</span>" +
            '<button type="button" class="qty__btn" data-inc aria-label="Increase">+</button></div>' +
            '<span class="cart-item__price">' + fmt(it.final_line_price, cart.currency) + "</span>" +
          "</div></div></div>";
    }).join("");
    var sub = $("[data-cart-subtotal]");
    if (sub) sub.textContent = fmt(cart.items_subtotal_price, cart.currency);
  }

  function refresh() { return getCart().then(render); }

  function addVariant(id) {
    return fetch("/cart/add.js", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ items: [{ id: id, quantity: 1 }] })
    }).then(function (r) { return r.json(); }).then(refresh).then(openCart);
  }
  function changeQty(key, qty) {
    return fetch("/cart/change.js", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ id: key, quantity: qty })
    }).then(function (r) { return r.json(); }).then(render);
  }

  document.addEventListener("click", function (e) {
    var t = e.target;

    var opt = t.closest && t.closest(".variant-opt");
    if (opt && !opt.disabled) {
      $$(".variant-opt", opt.parentNode).forEach(function (o) { o.classList.remove("is-active"); });
      opt.classList.add("is-active");
      return;
    }

    var addBtn = t.closest && t.closest("[data-add]");
    if (addBtn && !addBtn.disabled) {
      var id = addBtn.getAttribute("data-variant");
      if (!id) {
        var pb = addBtn.closest(".product-body") || document;
        var active = $(".variant-opt.is-active", pb);
        if (active) id = active.getAttribute("data-variant");
      }
      if (id) {
        addBtn.classList.add("added");
        addVariant(id).then(function () { setTimeout(function () { addBtn.classList.remove("added"); }, 900); });
      }
      return;
    }

    if (t.closest && t.closest("[data-cart-open]")) { openCart(); return; }
    if (t.closest && t.closest("[data-cart-close]")) { closeCart(); return; }

    var row = t.closest && t.closest(".cart-item");
    if (row) {
      var key = row.getAttribute("data-key");
      var q = parseInt(row.querySelector(".qty__n").textContent, 10) || 1;
      if (t.closest("[data-inc]")) changeQty(key, q + 1);
      else if (t.closest("[data-dec]")) changeQty(key, q - 1);
      else if (t.closest("[data-rm]")) changeQty(key, 0);
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCart(); });

  refresh();
})();
