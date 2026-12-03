/* BEAR Active Wear — tienda + interacciones */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ================= DATOS ================= */
  const SHIP = 100, SIZES = ["S", "M", "L", "XL", "2XL"];
  // Número de WhatsApp del negocio (formato internacional, sin + ni espacios). Vacío = el cliente elige contacto.
  const WHATSAPP = "";
  const img = (n) => `assets/img/${n}.jpg`;
  const PRODUCTS = [
    { id: "leg-negro", name: "Legging BEAR", color: "Negro", img: "leg_negro", cat: "Leggings", price: 899, tag: "Más vendido", stock: { S: 5, M: 3, L: 6, XL: 4, "2XL": 2 } },
    { id: "leg-marino", name: "Legging BEAR", color: "Azul marino", img: "leg_marino", cat: "Leggings", price: 899, stock: { S: 4, M: 2, L: 5, XL: 3, "2XL": 2 } },
    { id: "leg-vino", name: "Legging BEAR", color: "Vino", img: "leg_vino", cat: "Leggings", price: 899, stock: { S: 3, M: 2, L: 4, XL: 2, "2XL": 1 } },
    { id: "leg-caramelo", name: "Legging BEAR", color: "Caramelo", img: "leg_caramelo", cat: "Leggings", price: 899, tag: "Nuevo color", stock: { S: 2, M: 3, L: 3, XL: 2, "2XL": 1 } },
    { id: "leg-lila", name: "Legging BEAR", color: "Lila", img: "leg_lila", cat: "Leggings", price: 899, stock: { S: 4, M: 1, L: 3, XL: 2, "2XL": 0 } },
    { id: "calcetas", name: "Calcetas BEAR", color: "Blanco o negro", img: "calcetas", cat: "Accesorios", price: 220, opts: ["Blanco", "Negro"], stock: { Blanco: 10, Negro: 8 } },
  ];
  const LIMITED = [
    { id: "ims-vino", name: "Infinite Motion Set", color: "Mauve · Limited", img: "ims_vino", price: 1000, ltd: true, stock: { S: 2, M: 1, L: 2, XL: 1, "2XL": 1 } },
    { id: "ims-caramelo", name: "Infinite Motion Set", color: "Caramelo · Limited", img: "ims_caramelo", price: 1000, ltd: true, stock: { S: 1, M: 2, L: 2, XL: 1, "2XL": 1 } },
    { id: "ims-marino", name: "Infinite Motion Set", color: "Azul marino · Limited", img: "ims_marino", price: 1000, ltd: true, stock: { S: 1, M: 1, L: 2, XL: 1, "2XL": 0 } },
  ];
  const ALL = [...PRODUCTS, ...LIMITED];

  /* ================= ESTADO (localStorage) ================= */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("bear3_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("bear3_" + k, JSON.stringify(v)); } catch (e) {} },
  };
  const saved = store.get("stock", null);
  if (saved) ALL.forEach((p) => { if (saved[p.id]) p.stock = saved[p.id]; });
  const find = (id) => ALL.find((p) => p.id === id);
  let cart = store.get("cart", []).filter((c) => find(c.id));
  let orders = store.get("orders", 0), filter = "Todo";
  const sel = {};
  const L = (n) => "L" + n.toLocaleString("en-US");
  const total = (p) => Object.values(p.stock).reduce((a, b) => a + b, 0);
  const inCart = (id, sz) => cart.filter((c) => c.id === id && c.size === sz).reduce((a, c) => a + c.q, 0);
  const avail = (p, sz) => p.stock[sz] - inCart(p.id, sz);
  const save = () => { store.set("cart", cart); store.set("orders", orders); store.set("stock", Object.fromEntries(ALL.map((p) => [p.id, p.stock]))); };

  function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("show"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("show"), 2000); }

  /* ================= RENDER ================= */
  function card(p) {
    const opts = p.opts || SIZES, s = sel[p.id];
    const left = total(p) - cart.filter((c) => c.id === p.id).reduce((a, c) => a + c.q, 0);
    const low = left > 0 && left <= 4, soldOut = left <= 0;
    return `<article class="card" id="p-${p.id}" data-reveal>
      <div class="ph tilt"><img src="${img(p.img)}" alt="${p.name} color ${p.color}" loading="lazy" decoding="async"><span class="glare"></span>
        ${p.ltd ? '<span class="tag ltd">Limited</span>' : p.tag ? `<span class="tag">${p.tag}</span>` : ""}</div>
      <h3>${p.name}</h3>
      <div class="meta"><span>${p.color}</span><span class="price">${L(p.price)}</span></div>
      <div class="sizes" role="group" aria-label="${p.opts ? "Color" : "Talla"}">${opts.map((z) => `<button class="sz ${s === z ? "on" : ""}" data-p="${p.id}" data-s="${z}" ${avail(p, z) <= 0 ? "disabled" : ""} aria-pressed="${s === z}">${z}</button>`).join("")}</div>
      <div class="stock ${low ? "low" : ""}">${soldOut ? "Agotado" : low ? `¡Solo quedan ${left}!` : `${left} disponibles`}</div>
      <button class="add" data-add="${p.id}" ${soldOut ? "disabled" : ""}>${soldOut ? "Agotado" : "Agregar a la bolsa"}</button>
    </article>`;
  }
  function render(first) {
    const cats = ["Todo", ...new Set(PRODUCTS.map((p) => p.cat))];
    $("#filters").innerHTML = cats.map((c) => `<button class="chip ${c === filter ? "on" : ""}" data-f="${c}">${c}</button>`).join("");
    $("#grid").innerHTML = PRODUCTS.filter((p) => filter === "Todo" || p.cat === filter).map(card).join("");
    $("#ltdGrid").innerHTML = LIMITED.map(card).join("");
    // las tarjetas re-renderizadas aparecen ya visibles (solo la primera carga anima)
    $$(".card[data-reveal]").forEach((el, i) => { if (first) { el.style.setProperty("--d", (i % 3) * 0.08 + "s"); io && io.observe(el); } else el.classList.add("in"); });
    bindTilt();
    renderCart(); renderLoyalty();
  }
  function renderLoyalty() {
    const perks = [["Envío gratis", "En tu siguiente compra"], ["5 % de descuento", "En tu siguiente compra"], ["Accesorio BEAR", "Headband, calcetines o guantes"]];
    if (!$("#steps").children.length) {
      $("#steps").innerHTML = perks.map((k, i) => `<div class="step" data-reveal style="--d:${i * 0.1}s"><div class="n">${i + 1}</div><div><b>${k[0]}</b><small>${k[1]}</small></div></div>`).join("");
      $$(".step").forEach((e) => (io ? io.observe(e) : e.classList.add("in")));
    }
    const got = orders ? ((orders - 1) % 3) + 1 : 0;
    $$(".step").forEach((e, i) => { e.classList.toggle("done", i < got); e.classList.toggle("next", i === got % 3 && cart.length > 0); });
    $("#bar").style.width = (got / 3) * 100 + "%";
    $("#loyaltyTxt").textContent = orders ? `Llevas ${orders} ${orders === 1 ? "compra" : "compras"}. Hito actual: ${got} de 3.` : "Haz tu primera compra para desbloquear el hito 1.";
  }
  const perkNow = () => { if (!orders) return null; const g = ((orders - 1) % 3) + 1; return g === 1 ? "ship" : g === 2 ? "disc" : "gift"; };
  function totals() {
    const sub = cart.reduce((a, c) => a + find(c.id).price * c.q, 0), perk = perkNow();
    const disc = perk === "disc" ? Math.round(sub * 0.05) : 0, ship = perk === "ship" ? 0 : SHIP;
    return { sub, disc, ship, tot: sub - disc + ship, perk };
  }
  function renderCart() {
    const n = cart.reduce((a, c) => a + c.q, 0), badge = $("#count");
    if (badge.textContent !== String(n)) { badge.textContent = n; badge.classList.add("bump"); setTimeout(() => badge.classList.remove("bump"), 300); }
    if (!cart.length) {
      $("#items").innerHTML = '<div class="empty">Tu bolsa está vacía.<br><a class="btn dark" href="#tienda" data-close><span>Ver tienda</span></a></div>';
      $("#df").style.display = "none"; return;
    }
    $("#df").style.display = "grid";
    $("#items").innerHTML = cart.map((c, i) => { const p = find(c.id); return `<div class="it"><img src="${img(p.img)}" alt="">
      <div><b>${p.name}</b><small>${p.opts ? c.size : p.color + " · Talla " + c.size}</small>
      <div class="qty"><button data-q="${i}" data-d="-1" aria-label="Quitar uno">−</button>${c.q}<button data-q="${i}" data-d="1" aria-label="Agregar uno">+</button></div></div>
      <div style="text-align:right"><div>${L(p.price * c.q)}</div><button class="rm" data-rm="${i}">Quitar</button></div></div>`; }).join("");
    const t = totals();
    $("#sub").textContent = L(t.sub); $("#discRow").hidden = !t.disc; $("#disc").textContent = "−" + L(t.disc);
    $("#ship").textContent = t.ship ? L(t.ship) : "Gratis"; $("#tot").textContent = L(t.tot);
    $("#perk").innerHTML = t.perk === "ship" ? "<b>Loyalty Club:</b> envío gratis aplicado." : t.perk === "disc" ? "<b>Loyalty Club:</b> 5 % de descuento aplicado." : t.perk === "gift" ? "<b>Loyalty Club:</b> incluye un accesorio BEAR de regalo." : "Con esta compra desbloqueas <b>envío gratis</b> para la próxima.";
  }

  /* ================= BOLSA ================= */
  function openCart(v) {
    document.body.classList.toggle("open", v); $("#drawer").setAttribute("aria-hidden", !v);
    if (window.lenis) v ? lenis.stop() : lenis.start();
  }
  function place(viaWa, ev) {
    const name = $("#name").value.trim(), city = $("#city").value.trim();
    if (!name || !city) { ev && ev.preventDefault(); toast("Completa tu nombre y dirección"); return; }
    const t = totals(), code = "BA-" + Date.now().toString().slice(-6);
    if (viaWa) {
      const lines = cart.map((c) => { const p = find(c.id); return `• ${c.q} × ${p.name} (${p.opts ? c.size : p.color + ", " + c.size}) ${L(p.price * c.q)}`; }).join("\n");
      const msg = `Hola BEAR Active, quiero hacer este pedido (${code}):\n${lines}\n• Sticker Pack BEAR (regalo)\nTotal: ${L(t.tot)}\nNombre: ${name}\nEnvío a: ${city}`;
      ev.currentTarget.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    }
    cart.forEach((c) => { find(c.id).stock[c.size] -= c.q; }); // inventario automático
    orders++; cart = []; save(); openCart(false); render();
    const got = ((orders - 1) % 3) + 1, next = ["envío gratis", "5 % de descuento", "un accesorio BEAR"][got - 1];
    $("#mtxt").innerHTML = `Pedido <span class="code">${code}</span><br><br>${escapeHtml(name)}, tu pedido llega a ${escapeHtml(city)} en 24–48 h. Total ${L(t.tot)}. Tu Sticker Pack va incluido.<br>Inventario actualizado.<br>Desbloqueaste el hito ${got} del Loyalty Club: ${next} en tu próxima compra.`;
    $("#modal").classList.add("show");
  }
  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  document.addEventListener("click", (e) => {
    const t = e.target.closest("button,a"); if (!t) return;
    if (t.dataset.f) { filter = t.dataset.f; render(); }
    else if (t.dataset.s) { sel[t.dataset.p] = t.dataset.s; render(); }
    else if (t.dataset.add) {
      const p = find(t.dataset.add), sz = sel[p.id];
      if (!sz) { toast(p.opts ? "Elige un color primero" : "Elige una talla primero"); return; }
      if (avail(p, sz) <= 0) { toast("Sin existencias en esa opción"); return; }
      const ex = cart.find((c) => c.id === p.id && c.size === sz); ex ? ex.q++ : cart.push({ id: p.id, size: sz, q: 1 });
      save(); render(); toast(`${p.name}${p.opts ? "" : " " + p.color} · ${sz} agregado`);
    }
    else if (t.dataset.q) { const c = cart[t.dataset.q], d = +t.dataset.d, p = find(c.id);
      if (d > 0 && avail(p, c.size) <= 0) { toast("No hay más existencias"); return; }
      c.q += d; if (c.q <= 0) cart.splice(t.dataset.q, 1); save(); render(); }
    else if (t.dataset.rm) { cart.splice(t.dataset.rm, 1); save(); render(); }
    else if (t.dataset.jump) { e.preventDefault(); filter = "Todo"; render(); const el = $("#p-" + t.dataset.jump); go(el, -120); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1500); }
    else if (t.id === "openCart") openCart(true);
    else if (t.id === "closeCart" || t.dataset.close !== undefined) { openCart(false); }
    else if (t.id === "mclose") $("#modal").classList.remove("show");
    else if (t.id === "wa") place(true, e);
  });
  $("#df").addEventListener("submit", (e) => { e.preventDefault(); place(false); });
  $("#scrim").addEventListener("click", () => openCart(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { openCart(false); $("#modal").classList.remove("show"); } });

  /* ================= SCROLL SUAVE (Lenis) ================= */
  if (!reduce && window.Lenis) {
    window.lenis = new Lenis({ duration: 1.25, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function go(target, offset = 0) {
    if (window.lenis) lenis.scrollTo(target, { offset, duration: 1.6 });
    else (typeof target === "string" ? $(target) : target).scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href"); if (id.length < 2 || !$(id)) return;
    e.preventDefault(); openCart(false); go(id === "#top" ? 0 : id, -70);
  }));

  /* ================= HEADER, PARALLAX, MARQUEE ================= */
  const header = $("#header"), hero = $("#hero"), marquee = $("#marquee");
  let lastY = 0, mx = 0, vel = 0;
  const parallaxEls = $$(".parallax");
  function onScroll(y, v) {
    const pastHero = y > hero.offsetHeight - 80;
    header.classList.toggle("solid", pastHero);
    header.classList.toggle("hide", y > lastY && y > 400 && !document.body.classList.contains("open"));
    lastY = y; vel = v || 0;
    if (reduce) return;
    const vh = innerHeight;
    parallaxEls.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const prog = (r.top + r.height / 2 - vh / 2) / vh; // -1..1
      el.style.transform = `translate3d(0,${(-prog * (parseFloat(el.dataset.speed) || 0.1) * 100).toFixed(2)}%,0)`;
    });
  }
  if (window.lenis) lenis.on("scroll", (l) => onScroll(l.scroll, l.velocity));
  else addEventListener("scroll", () => onScroll(scrollY, 0), { passive: true });
  if (!reduce) (function loop() {
    mx -= 0.6 + Math.min(Math.abs(vel) * 0.25, 8); // la cinta acelera con la velocidad del scroll
    const w = marquee.scrollWidth / 2; if (-mx >= w) mx += w;
    marquee.style.transform = `translate3d(${mx.toFixed(2)}px,0,0)`;
    vel *= 0.92; requestAnimationFrame(loop);
  })();

  /* ================= REVEAL ================= */
  const io = "IntersectionObserver" in window && !reduce
    ? new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" })
    : null;
  $$("[data-reveal]").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  /* ================= CURSOR + MAGNÉTICOS + TILT 3D ================= */
  const pointer = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  if (finePointer && !reduce) {
    document.body.classList.add("has-cursor");
    const cur = $(".cursor"), dot = $(".cursor-dot"), ring = $(".cursor-ring"), r = { x: pointer.x, y: pointer.y };
    (function tick() {
      r.x += (pointer.x - r.x) * 0.16; r.y += (pointer.y - r.y) * 0.16;
      dot.style.transform = `translate3d(${pointer.x}px,${pointer.y}px,0)`;
      ring.style.transform = `translate3d(${r.x}px,${r.y}px,0)`;
      requestAnimationFrame(tick);
    })();
    document.addEventListener("pointerover", (e) => cur.classList.toggle("hover", !!e.target.closest("a,button,.tilt")));
    addEventListener("pointerdown", () => cur.classList.add("down"));
    addEventListener("pointerup", () => cur.classList.remove("down"));
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const rc = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - rc.left - rc.width / 2) * 0.25}px,${(e.clientY - rc.top - rc.height / 2) * 0.35}px)`; });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
  }
  function bindTilt() {
    if (!finePointer || reduce) return;
    $$(".tilt:not([data-tb])").forEach((el) => {
      el.dataset.tb = 1;
      el.addEventListener("pointermove", (e) => {
        const rc = el.getBoundingClientRect(), px = (e.clientX - rc.left) / rc.width, py = (e.clientY - rc.top) / rc.height;
        el.style.transition = "transform .15s ease-out";
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg) translateZ(0)`;
        el.style.setProperty("--gx", px * 100 + "%"); el.style.setProperty("--gy", py * 100 + "%");
      });
      el.addEventListener("pointerleave", () => { el.style.transition = ""; el.style.transform = ""; });
    });
  }
  window.BEAR_POINTER = pointer; // lo usa la escena 3D

  /* ================= INICIO ================= */
  render(true);
  requestAnimationFrame(() => document.body.classList.add("ready"));
  onScroll(scrollY, 0);
})();
