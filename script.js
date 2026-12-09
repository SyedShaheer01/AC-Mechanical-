/* ===== AC Mechanical – animations (GSAP + ScrollTrigger + Lenis) ===== */
document.documentElement.classList.add("js");

window.addEventListener("DOMContentLoaded", () => {
  const hasLibs = window.gsap && window.ScrollTrigger && window.Lenis;
  if (!hasLibs) {
    // Fail safe: show everything if a CDN is blocked
    document.documentElement.classList.remove("js");
    document.querySelectorAll(".hero__eyebrow,.hero__text,.hero__cta,.hero__badge").forEach(el => (el.style.opacity = 1));
    document.querySelectorAll(".hero__title .line > span,.split-title .word > span").forEach(el => (el.style.transform = "none"));
    document.getElementById("preloader")?.remove();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = window.matchMedia("(min-width: 861px) and (hover: hover)").matches;

  /* ---------- Lenis smooth scroll ---------- */
  const lenis = new Lenis({
    duration: 1.2,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop(); // locked until preloader finishes

  /* ---------- Split titles into masked words ---------- */
  document.querySelectorAll(".split-title").forEach(title => {
    const frag = document.createDocumentFragment();
    const addWords = (text, accent) => {
      text.split(/(\s+)/).forEach(part => {
        if (!part.trim()) { if (part) frag.appendChild(document.createTextNode(" ")); return; }
        const w = document.createElement("span");
        w.className = "word" + (accent ? " accent" : "");
        const inner = document.createElement("span");
        inner.textContent = part;
        w.appendChild(inner);
        frag.appendChild(w);
      });
    };
    title.childNodes.forEach(node => {
      if (node.nodeType === 3) addWords(node.textContent, false);
      else if (node.nodeName === "BR") frag.appendChild(document.createElement("br"));
      else if (node.nodeName === "EM") addWords(node.textContent, true);
    });
    title.textContent = "";
    title.appendChild(frag);
  });

  /* ---------- Hero water drops ---------- */
  const dropsWrap = document.getElementById("drops");
  if (dropsWrap && !reduceMotion) {
    const count = window.innerWidth < 700 ? 8 : 16;
    for (let i = 0; i < count; i++) {
      const d = document.createElement("span");
      d.className = "drop";
      d.style.left = Math.random() * 100 + "%";
      d.style.transform = `scale(${0.6 + Math.random() * 0.9})`;
      dropsWrap.appendChild(d);
      gsap.fromTo(d,
        { y: -30, opacity: 0 },
        {
          y: () => dropsWrap.offsetHeight + 40,
          opacity: 0.55,
          duration: 2.2 + Math.random() * 2.2,
          delay: 2 + Math.random() * 5,
          ease: "power1.in",
          repeat: -1,
          repeatDelay: Math.random() * 3,
        }
      );
    }
  }

  /* ---------- Preloader + hero intro ---------- */
  const intro = gsap.timeline({ defaults: { ease: "power4.out" } });

  intro
    .fromTo(".preloader__logo", { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8 })
    .to(".preloader__bar span", { scaleX: 1, duration: 0.9, ease: "power2.inOut" }, "-=0.3")
    .to(".preloader__inner", { y: -30, opacity: 0, duration: 0.5, ease: "power2.in" })
    .to("#preloader", { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "-=0.1")
    .add(() => { lenis.start(); document.getElementById("preloader").style.display = "none"; })
    .fromTo(".hero__bg img", { scale: 1.25 }, { scale: 1, duration: 2, ease: "power3.out" }, "-=0.6")
    .to(".hero__eyebrow", { opacity: 1, y: 0, duration: 0.8 }, "-=1.6")
    .to(".hero__title .line > span", { yPercent: 0, duration: 1.1, stagger: 0.12 }, "-=1.4")
    .to(".hero__text", { opacity: 1, duration: 0.9 }, "-=0.7")
    .to(".hero__cta", { opacity: 1, duration: 0.9 }, "-=0.7")
    .fromTo(".hero__badge", { opacity: 0, scale: 0.7, rotate: -25 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.4, ease: "elastic.out(1, 0.7)" }, "-=1.1")
    .fromTo(".nav", { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9 }, "-=1.2");

  // The title spans were pushed down 110% in CSS; animate to 0
  gsap.set(".hero__title .line > span", { yPercent: 110 });
  gsap.set(".hero__eyebrow", { y: 20 });
  intro.eventCallback("onComplete", () => ScrollTrigger.refresh());
  if (reduceMotion) intro.progress(1);

  // Floating hero badge
  if (!reduceMotion) {
    gsap.to(".hero__badge", { y: -14, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 4 });
  }

  /* ---------- Hero parallax ---------- */
  if (!reduceMotion) {
    gsap.to(".hero__bg", {
      yPercent: 14, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
    gsap.to(".hero__content", {
      yPercent: -12, opacity: 0.2, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "20% top", end: "bottom top", scrub: true },
    });
    gsap.to(".hero__badge", {
      yPercent: -30, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
  }

  /* ---------- Marquee ---------- */
  const track = document.querySelector(".marquee__track");
  if (track && !reduceMotion) {
    const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
    // Speed up with scroll velocity
    ScrollTrigger.create({
      onUpdate: self => {
        const v = Math.min(Math.abs(self.getVelocity()) / 300, 6);
        gsap.to(loop, { timeScale: 1 + v, duration: 0.3, overwrite: true });
        gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.3 });
      },
    });
  }

  /* ---------- Split-title reveals ---------- */
  document.querySelectorAll(".split-title").forEach(title => {
    gsap.to(title.querySelectorAll(".word > span"), {
      yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.07,
      scrollTrigger: { trigger: title, start: "top 85%", once: true },
    });
  });
  gsap.set(".split-title .word > span", { yPercent: 110 });

  /* ---------- Generic reveals ---------- */
  gsap.utils.toArray(".reveal").forEach(el => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });

  /* ---------- Card & feature groups (staggered) ---------- */
  [".cards", ".features"].forEach(sel => {
    const group = document.querySelector(sel);
    if (!group) return;
    gsap.to(group.querySelectorAll(".reveal-card"), {
      opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.16,
      scrollTrigger: { trigger: group, start: "top 82%", once: true },
    });
  });

  /* ---------- Card image parallax ---------- */
  if (!reduceMotion) {
    gsap.utils.toArray(".card__img img").forEach(img => {
      gsap.fromTo(img, { yPercent: -8, scale: 1.15 }, {
        yPercent: 8, ease: "none",
        scrollTrigger: { trigger: img.closest(".card"), start: "top bottom", end: "bottom top", scrub: true },
      });
    });
  }

  /* ---------- Work section: frames fly in + parallax ---------- */
  const fa = document.querySelector(".work__frame--a");
  const fb = document.querySelector(".work__frame--b");
  if (fa && fb) {
    gsap.from(fa, { xPercent: -30, opacity: 0, rotate: -6, duration: 1.4, ease: "power4.out",
      scrollTrigger: { trigger: ".work__visual", start: "top 80%", once: true } });
    gsap.from(fb, { xPercent: 30, opacity: 0, rotate: 6, duration: 1.4, ease: "power4.out", delay: 0.15,
      scrollTrigger: { trigger: ".work__visual", start: "top 80%", once: true } });
    if (!reduceMotion) {
      gsap.to(fa, { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".work", start: "top bottom", end: "bottom top", scrub: 1 } });
      gsap.to(fb, { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".work", start: "top bottom", end: "bottom top", scrub: 1 } });
    }
  }

  /* ---------- Service area rings ---------- */
  const rings = document.querySelectorAll(".area__rings > span");
  if (rings.length) {
    gsap.from(rings, {
      scale: 0, opacity: 0, duration: 1.4, ease: "power4.out", stagger: 0.18,
      scrollTrigger: { trigger: ".area__rings", start: "top 80%", once: true },
    });
    gsap.from(".area__pin", {
      y: -60, opacity: 0, duration: 1.1, ease: "bounce.out", delay: 0.6,
      scrollTrigger: { trigger: ".area__rings", start: "top 80%", once: true },
    });
    if (!reduceMotion) {
      gsap.to(".area__rings > span:nth-child(3)", { rotate: 360, duration: 60, ease: "none", repeat: -1 });
      gsap.to(".area__rings > span:nth-child(1)", { scale: 1.12, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
    }
  }

  /* ---------- Contact bg parallax ---------- */
  if (!reduceMotion) {
    gsap.fromTo(".contact__bg", { yPercent: -8 }, {
      yPercent: 8, ease: "none",
      scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom top", scrub: true },
    });
  }

  /* ---------- Nav: scrolled state + hide on scroll down ---------- */
  const nav = document.getElementById("nav");
  let menuOpen = false;
  lenis.on("scroll", ({ scroll, direction }) => {
    nav.classList.toggle("is-scrolled", scroll > 60);
    nav.classList.toggle("is-hidden", direction === 1 && scroll > 500 && !menuOpen);
  });

  /* ---------- Mobile menu ---------- */
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  const setMenu = open => {
    menuOpen = open;
    toggle.setAttribute("aria-expanded", open);
    links.classList.toggle("is-open", open);
    open ? lenis.stop() : lenis.start();
    if (open) {
      gsap.fromTo("#navLinks > *", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.07, delay: 0.25, ease: "power3.out" });
    }
  };
  toggle.addEventListener("click", () => setMenu(!menuOpen));

  /* ---------- Smooth anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (menuOpen) setMenu(false);
      lenis.scrollTo(target, { offset: id === "#home" ? 0 : -60, duration: 1.6 });
    });
  });

  /* ---------- Desktop-only: cursor glow + magnetic buttons ---------- */
  if (isDesktop && !reduceMotion) {
    const glow = document.getElementById("cursorGlow");
    const gx = gsap.quickTo(glow, "x", { duration: 0.6, ease: "power3" });
    const gy = gsap.quickTo(glow, "y", { duration: 0.6, ease: "power3" });
    window.addEventListener("mousemove", e => { glow.style.opacity = 1; gx(e.clientX); gy(e.clientY); });

    document.querySelectorAll(".btn").forEach(btn => {
      const bx = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3" });
      const by = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3" });
      btn.addEventListener("mousemove", e => {
        const r = btn.getBoundingClientRect();
        bx((e.clientX - (r.left + r.width / 2)) * 0.25);
        by((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      btn.addEventListener("mouseleave", () => { bx(0); by(0); });
    });
  }

  /* ---------- Quote form (front-end only) ---------- */
  const form = document.getElementById("quoteForm");
  const note = document.getElementById("formNote");
  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach(f => {
      const bad = !f.value.trim();
      f.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) { note.style.color = "#ff5c6c"; note.textContent = "Please fill in your name and phone number."; return; }

    // Hook this up to the client's email/form service (Formspree, EmailJS, etc.)
    note.style.color = "";
    note.textContent = "Thanks! We'll be in touch shortly.";
    form.reset();
    gsap.fromTo(note, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 });
  });
  form.querySelectorAll("input").forEach(i => i.addEventListener("input", () => i.classList.remove("invalid")));

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  window.addEventListener("load", () => ScrollTrigger.refresh());
});
