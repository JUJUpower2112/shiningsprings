/* ============================================================
   Shining Springs — interactions & motion
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- Header condense on scroll ---------- */
  const header = $(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile nav ---------- */
  const body = document.body;
  const toggle = $(".nav-toggle");
  const backdrop = $(".nav-backdrop");
  if (toggle) {
    const close = () => body.classList.remove("nav-open");
    toggle.addEventListener("click", () => body.classList.toggle("nav-open"));
    backdrop && backdrop.addEventListener("click", close);
    $$(".nav a").forEach((a) => a.addEventListener("click", close));
    window.addEventListener("keydown", (e) => e.key === "Escape" && close());
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$("[data-reveal]");
  if (revealEls.length && "IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- 3D tilt (products + ingredient cards) ---------- */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    const tiltEls = $$("[data-tilt]");
    tiltEls.forEach((el) => {
      const strength = parseFloat(el.dataset.tilt) || 8;
      let raf = null;
      const move = (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * strength;
        const ry = (px - 0.5) * strength;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
          el.style.setProperty("--gx", `${px * 100}%`);
          el.style.setProperty("--gy", `${py * 100}%`);
        });
      };
      const reset = () => {
        if (raf) cancelAnimationFrame(raf);
        el.style.transform = "";
      };
      el.addEventListener("mousemove", move);
      el.addEventListener("mouseleave", reset);
    });
  }

  /* ---------- Button glow tracking ---------- */
  $$(".btn").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty("--mx", `${e.clientX - r.left}px`);
      btn.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Parallax ---------- */
  if (!reduceMotion) {
    const layers = $$("[data-parallax]");
    if (layers.length) {
      let ticking = false;
      const update = () => {
        const vh = window.innerHeight;
        layers.forEach((el) => {
          const speed = parseFloat(el.dataset.parallax) || 0.15;
          const r = el.getBoundingClientRect();
          const offset = (r.top + r.height / 2 - vh / 2) * -speed;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
        ticking = false;
      };
      window.addEventListener("scroll", () => {
        if (!ticking) { requestAnimationFrame(update); ticking = true; }
      }, { passive: true });
      update();
    }
  }

  /* ---------- Hero word stagger ---------- */
  const heroHeading = $("[data-words]");
  if (heroHeading && !reduceMotion) {
    const words = heroHeading.textContent.trim().split(/\s+/);
    heroHeading.innerHTML = words
      .map((w, i) => `<span class="word" style="animation-delay:${0.12 + i * 0.08}s">${w}</span>`)
      .join(" ");
    heroHeading.classList.add("fade-up-words");
  }

  /* ---------- Hero steam (canvas) ---------- */
  const canvas = $(".hero-steam");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let w, h, particles, dpr;
    const COUNT = 26;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = () => ({
      x: w / 2 + (Math.random() - 0.5) * w * 0.14,
      y: h * (0.62 + Math.random() * 0.3),
      r: 30 + Math.random() * 70,
      vy: 0.25 + Math.random() * 0.5,
      vx: (Math.random() - 0.5) * 0.25,
      life: 0,
      max: 220 + Math.random() * 200,
      drift: Math.random() * Math.PI * 2,
    });

    const init = () => { resize(); particles = Array.from({ length: COUNT }, spawn); };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p, i) => {
        p.life++;
        p.drift += 0.01;
        p.y -= p.vy;
        p.x += p.vx + Math.sin(p.drift) * 0.3;
        const t = p.life / p.max;
        const alpha = Math.sin(Math.min(t, 1) * Math.PI) * 0.07;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(255,255,255,${alpha})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.life >= p.max || p.y < -p.r) particles[i] = spawn();
      });
      requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener("resize", resize);
  }

  /* ---------- Footer year ---------- */
  const yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
