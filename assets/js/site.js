/* Sourav Das portfolio: navigation, reveal, counters, filters, video + image lightbox, hero reel labels. No dependencies. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav */
  const nav = $(".nav");
  const onScroll = () => nav && nav.classList.toggle("solid", window.scrollY > 30 || !$(".hero"));
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  const mb = $(".menu-btn");
  if (mb) mb.addEventListener("click", () => { const o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
  $$(".nav ul a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

  /* active section in nav / toc */
  const spy = $$("[data-spy]");
  if (spy.length && "IntersectionObserver" in window) {
    const links = $$(".nav ul a, .toc a");
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(l => l.classList.toggle("on", l.getAttribute("href").endsWith("#" + e.target.id)));
    }), { rootMargin: "-45% 0px -50% 0px" });
    spy.forEach(s => io.observe(s));
  }

  /* reveal */
  const rv = $$(".rv");
  if (reduce || !("IntersectionObserver" in window)) rv.forEach(e => e.classList.add("in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(e => io.observe(e));
  }

  /* counters: <span data-count="18.72" data-dec="2"> */
  const fmt = (v, d) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const cs = $$("[data-count]");
  const run = el => {
    const end = parseFloat(el.dataset.count), d = parseInt(el.dataset.dec || "0", 10);
    if (reduce) { el.textContent = fmt(end, d); return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(end * e, d); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .6 });
    cs.forEach(c => io.observe(c));
  } else cs.forEach(run);

  /* role rotator */
  const rr = $("[data-roles]");
  if (rr && !reduce) {
    const roles = JSON.parse(rr.dataset.roles); let i = 0;
    setInterval(() => { i = (i + 1) % roles.length; rr.style.opacity = 0; setTimeout(() => { rr.textContent = roles[i]; rr.style.opacity = 1; }, 250); }, 2800);
    rr.style.transition = "opacity .25s";
  }

  /* filters: buttons [data-filter] inside [data-filters=target] */
  $$("[data-filters]").forEach(bar => {
    const target = $(bar.dataset.filters);
    const btns = $$("button", bar);
    btns.forEach(b => b.addEventListener("click", () => {
      btns.forEach(x => x.setAttribute("aria-pressed", x === b));
      const f = b.dataset.filter;
      let n = 0;
      $$("[data-tags]", target).forEach(c => {
        const show = f === "all" || c.dataset.tags.split(" ").includes(f);
        c.classList.toggle("hide", !show); if (show) n++;
      });
      const live = $(bar.dataset.live || "#none"); if (live) live.textContent = n + " shown";
    }));
  });
  /* links that jump to a grid with a filter set: <a href="#projects" data-set-filter="robotics"> */
  $$("[data-set-filter]").forEach(l => l.addEventListener("click", () => {
    const b = $(`#projects [data-filter="${l.dataset.setFilter}"]`); if (b) b.click();
  }));

  /* project cards: preview the CAD/sim loop on hover (desktop only) */
  if (window.matchMedia("(hover: hover)").matches && !reduce) {
    $$(".card[data-preview]").forEach(c => {
      let v;
      c.addEventListener("mouseenter", () => {
        if (!v) {
          v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
          v.src = c.dataset.preview; v.setAttribute("aria-hidden", "true");
          v.addEventListener("playing", () => v.classList.add("ready"));
          $(".media", c).appendChild(v);
        }
        v.play().catch(() => {});
      });
      c.addEventListener("mouseleave", () => { if (v) v.pause(); });
    });
  }

  /* inline videos with data-autoplay play only while visible */
  const ivs = $$("video[data-autoplay]");
  if (ivs.length && "IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .35 });
    ivs.forEach(v => io.observe(v));
  }

  /* modal */
  const modal = $("#modal");
  let lastFocus = null;
  const closeModal = () => {
    if (!modal) return;
    const v = $("video", modal); if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
    modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };
  const openModal = (html, title) => {
    lastFocus = document.activeElement;
    $(".box", modal).innerHTML = html;
    modal.setAttribute("aria-label", title || "Media");
    modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $(".close", modal).focus();
  };
  if (modal) {
    $(".close", modal).addEventListener("click", closeModal);
    modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", e => {
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "Tab") { /* keep focus inside */
        const f = $$("button, video, a, [tabindex]", modal).filter(x => x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const evTag = k => k ? `<span class="ev ${esc(k.toLowerCase())}">${esc(k)}</span>` : "";
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-video]");
    if (t && modal) {
      e.preventDefault();
      const d = t.dataset;
      openModal(`<video controls autoplay playsinline muted poster="${esc(d.poster || "")}" src="${esc(d.video)}"></video>
        <div class="meta"><div><h3>${esc(d.title || "")}</h3><p>${esc(d.desc || "")}</p></div>${evTag(d.kind)}</div>`, d.title);
      return;
    }
    const im = e.target.closest("figure .fm img, [data-zoom]");
    if (im && modal) {
      const fig = im.closest("figure");
      const cap = fig ? (fig.querySelector("figcaption") || {}).innerHTML || "" : "";
      const src = im.dataset.full || im.currentSrc || im.src;
      openModal(`<img src="${esc(src)}" alt="${esc(im.alt)}"><div class="meta"><div><p>${cap}</p></div></div>`, im.alt);
    }
  });

  /* hero reel labels + pause control (WCAG 2.2.2) */
  const hv = $("#hero-video");
  if (hv) {
    const btn = $("#reel-toggle"), lbl = $("#reel-label"), ev = $("#reel-ev"), lnk = $("#reel-link");
    const ico = { pause: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>', play: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>' };
    if (reduce) { hv.removeAttribute("autoplay"); hv.pause(); }
    const sync = () => { btn.innerHTML = hv.paused ? ico.play : ico.pause; btn.setAttribute("aria-label", hv.paused ? "Play background video" : "Pause background video"); };
    btn.addEventListener("click", () => { hv.paused ? hv.play() : hv.pause(); sync(); });
    hv.addEventListener("play", sync); hv.addEventListener("pause", sync); sync();
    fetch(hv.dataset.cues).then(r => r.json()).then(cues => {
      let cur = -1;
      const upd = () => {
        let i = 0; for (let k = 0; k < cues.length; k++) if (hv.currentTime >= cues[k].t) i = k;
        if (i === cur) return; cur = i;
        lbl.textContent = cues[i].label;
        ev.className = "ev " + cues[i].kind.toLowerCase(); ev.textContent = cues[i].kind;
        lnk.href = "projects/" + cues[i].project + ".html";
      };
      hv.addEventListener("timeupdate", upd); upd();
    }).catch(() => {});
  }

  /* year */
  $$("[data-year]").forEach(e => e.textContent = new Date().getFullYear());
})();
