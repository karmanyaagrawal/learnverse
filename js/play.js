/* =====================================================================
   Playful interactions (Matter.js + GSAP from CDNs, rest plain JS)

     Gravity mode    "Don't press this" (or the Konami code ↑↑↓↓←→←→BA):
                     visible cards, buttons, headings and images break loose
                     and fall with real physics; grab, drag and throw them.
                     Press again ("Restore") and they float back into place.
     Zero-G mode     elements drift upward and bob weightlessly; the mouse
                     pushes them gently.
     Topic assemble  topic pages fly together from scattered pieces.
     Text scramble   headings scramble hacker-style on hover.
     Liquid hover    cards and images ripple like liquid when hovered.
     Cursor trail    glowing trail behind the custom cursor.
     Shockwaves      every click sends out a ring.
     Secret          type "hackathon" (outside text fields) for fireworks.

   How elements move: they stay in their place in the page; only their
   CSS transform changes, so styles stay intact and Restore just animates
   the transform back to zero. While a physics mode is on, the page is
   frozen (no scrolling, no link clicks) and any route change resets
   everything instantly, so routing can't break.

   API: LV.play.toggle("gravity" | "anti"), LV.play.reset(), LV.play.assemble(root),
        LV.play.fireworks()
   ===================================================================== */
(function () {
  const LV = (window.LV = window.LV || {});
  const M = window.Matter;
  const gsap = window.gsap;
  const html = document.documentElement;
  const rand = (a, b) => a + Math.random() * (b - a);
  const reduce = () => LV.fx?.reduce?.() || false;
  const mouseDevice = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
  const toast = (msg) => LV.toast?.(msg);

  /* =================================================================
     Physics modes
     ================================================================= */
  const BODY_SEL = [
    ".brand", ".nav-link", ".icon-btn", ".eyebrow", "h1", "h2", "h3", ".lead", ".hero-sub",
    ".search-box", ".btn", ".pills-track", ".stats > div", ".card", ".badge", ".chip", ".filter",
    ".crumbs", "img", ".sj-label", ".ss-stat", ".terminal", ".sw-word", ".story-kicker",
    ".scroll-hint", ".kp-num", ".tl-node", ".sg-progress", ".footer-inner > *",
  ].join(",");
  const NEVER = ".play-dock, .play-overlay, .planet-layer, .holo-card, .cursor-dot, .cursor-ring, .toast, dialog, .modal, .intro, .expander, .expander-clone, .slot, .galaxy-stage, .warp-flash, .confetti, .fireworks";
  const MAX_BODIES = 140;

  let state = null; // { mode, engine, items, overlay, raf, ... }

  function collect() {
    const W = window.innerWidth, H = window.innerHeight;
    const picked = [];
    document.querySelectorAll(BODY_SEL).forEach((el) => {
      if (el.closest(NEVER)) return;
      const r = el.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) return;
      if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) return;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) < 0.05) return;
      picked.push(el);
    });
    // keep only outermost elements (a card falls as one piece with its contents)
    const set = new Set(picked);
    const outer = picked.filter((el) => {
      for (let p = el.parentElement; p; p = p.parentElement) if (set.has(p)) return false;
      return true;
    });
    // big things first if we have to cap the count
    return outer
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height)
      .slice(0, MAX_BODIES);
  }

  function lockPage(on) {
    html.classList.toggle("play-lock", on);
    html.classList.toggle("play-active", on);
    if (on) LV.lenis?.stop(); else LV.lenis?.start();
  }

  function start(mode) {
    if (state) return;
    if (!M) { toast("The physics engine didn't load (are you offline?)"); return; }
    const found = collect();
    if (!found.length) return;

    const W = window.innerWidth, H = window.innerHeight;
    const anti = mode === "anti";
    lockPage(true);

    const engine = M.Engine.create();
    engine.gravity.y = anti ? -0.06 : 1;
    engine.gravity.scale = 0.001;
    const wall = { isStatic: true };
    const T = 400;
    M.Composite.add(engine.world, [
      M.Bodies.rectangle(W / 2, H + T / 2, W * 4, T, wall),                         // floor
      M.Bodies.rectangle(-T / 2, H / 2, T, H * 6, wall),                            // left
      M.Bodies.rectangle(W + T / 2, H / 2, T, H * 6, wall),                         // right
      M.Bodies.rectangle(W / 2, anti ? -T / 2 : -H * 0.6 - T / 2, W * 4, T, wall),  // ceiling (just above the screen)
    ]);

    const items = found.map(({ el, r }, i) => {
      const w = Math.max(10, Math.min(r.width, W * 0.92));
      const h = Math.max(10, Math.min(r.height, H * 0.7));
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const body = M.Bodies.rectangle(cx, cy, w, h, {
        restitution: anti ? 0.7 : 0.32,
        friction: 0.25,
        frictionAir: anti ? 0.05 : 0.012,
        density: 0.0012,
        chamfer: { radius: Math.min(14, w / 4, h / 4) },
      });
      if (anti) {
        M.Body.setVelocity(body, { x: rand(-0.8, 0.8), y: rand(-1.4, -0.2) });
        M.Body.setAngularVelocity(body, rand(-0.006, 0.006));
      } else {
        M.Body.setVelocity(body, { x: rand(-1.2, 1.2), y: rand(-2, 0) });
        M.Body.setAngularVelocity(body, rand(-0.03, 0.03));
      }
      el.classList.add("play-body");
      return { el, body, x0: cx, y0: cy, inline: el.getAttribute("style"), phase: Math.random() * Math.PI * 2, i };
    });
    M.Composite.add(engine.world, items.map((it) => it.body));

    // Grab & throw: a transparent layer above the page feeds Matter's mouse
    const overlay = document.createElement("div");
    overlay.className = "play-overlay";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);
    const mouse = M.Mouse.create(overlay);
    mouse.pixelRatio = 1;
    const grab = M.MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.32, damping: 0.08 } });
    M.Composite.add(engine.world, grab);
    // Pick up whatever is under the pointer the instant the button goes down
    // (otherwise a fast drag can leave a thin element before the next physics step)
    const pickNow = () => M.MouseConstraint.update(grab, items.map((it) => it.body));
    overlay.addEventListener("mousedown", pickNow);
    overlay.addEventListener("touchstart", pickNow, { passive: true });
    // Keep throws fun but on-screen: cap the release speed
    M.Events.on(grab, "enddrag", ({ body }) => {
      const v = body.velocity, s = Math.hypot(v.x, v.y), max = 38;
      if (s > max) M.Body.setVelocity(body, { x: (v.x / s) * max, y: (v.y / s) * max });
    });

    // Zero-G: the cursor pushes things gently
    const push = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0 };
    overlay.addEventListener("pointermove", (e) => {
      const now = performance.now();
      const dt = Math.max(8, now - push.t);
      push.vx = (e.clientX - push.x) / dt;
      push.vy = (e.clientY - push.y) / dt;
      push.x = e.clientX; push.y = e.clientY; push.t = now;
    });

    state = { mode, engine, items, overlay, grab, raf: 0, last: performance.now(), time: 0 };
    setDock(mode);

    const frame = (now) => {
      if (!state) return;
      state.raf = requestAnimationFrame(frame);
      const dt = Math.min(32, now - state.last);
      state.last = now;
      state.time += dt / 1000;
      if (anti) {
        const speed = Math.min(3, Math.hypot(push.vx, push.vy));
        for (const it of items) {
          const b = it.body;
          // weightless bobbing
          M.Body.applyForce(b, b.position, { x: Math.cos(state.time * 0.7 + it.phase) * 0.000012 * b.mass, y: Math.sin(state.time * 1.1 + it.phase) * 0.00003 * b.mass });
          // cursor wake
          const dx = b.position.x - push.x, dy = b.position.y - push.y;
          const d = Math.hypot(dx, dy);
          if (d < 220 && speed > 0.05) {
            const f = (1 - d / 220) * 0.0009 * b.mass * (0.4 + speed);
            M.Body.applyForce(b, b.position, { x: (dx / (d || 1)) * f, y: (dy / (d || 1)) * f });
          }
        }
        push.vx *= 0.9; push.vy *= 0.9;
      }
      // fixed sub-steps (≤ 16.7 ms each) keep the simulation stable on slow frames
      const steps = Math.ceil(dt / 16.667);
      for (let s = 0; s < steps; s++) M.Engine.update(engine, dt / steps);
      for (const it of items) {
        const p = it.body.position;
        it.el.style.transform = `translate3d(${(p.x - it.x0).toFixed(1)}px, ${(p.y - it.y0).toFixed(1)}px, 0) rotate(${it.body.angle.toFixed(4)}rad)`;
      }
    };
    state.raf = requestAnimationFrame(frame);
    LV.sound?.whoosh?.();
    toast(anti ? "🪐 Zero-G. Move your mouse through things, or grab them." : "😱 You pressed it. Grab and throw things, then press Restore.");
  }

  // Everything floats back into place
  function restore() {
    if (!state) return;
    const { items, overlay, engine } = state;
    cancelAnimationFrame(state.raf);
    overlay.remove();
    M.Engine.clear(engine);
    state = null;
    setDock(null, true);

    let pending = items.length;
    const done = (it) => {
      it.el.classList.remove("play-body");
      if (it.inline === null) it.el.removeAttribute("style"); else it.el.setAttribute("style", it.inline);
      if (--pending === 0) {
        lockPage(false);
        setDock(null);
        window.ScrollTrigger?.refresh();
      }
    };
    items.forEach((it, i) => {
      const p = it.body.position;
      const dx = p.x - it.x0, dy = p.y - it.y0;
      const deg = ((((it.body.angle * 180) / Math.PI) % 360) + 540) % 360 - 180;
      if (gsap) {
        gsap.fromTo(it.el, { x: dx, y: dy, rotation: deg }, {
          x: 0, y: 0, rotation: 0, duration: rand(1.1, 1.6), delay: i * 0.012, ease: "power3.inOut",
          onComplete: () => { gsap.set(it.el, { clearProps: "transform" }); done(it); },
        });
      } else {
        it.el.animate([{ transform: it.el.style.transform }, { transform: "none" }], { duration: 1200, delay: i * 12, easing: "cubic-bezier(0.65,0,0.35,1)", fill: "forwards" })
          .finished.then(() => { it.el.getAnimations().forEach((a) => a.cancel()); done(it); });
      }
    });
  }

  // Instant reset (route change while a mode is on)
  function reset() {
    if (!state) return;
    cancelAnimationFrame(state.raf);
    state.overlay.remove();
    state.items.forEach((it) => {
      gsap?.killTweensOf(it.el);
      it.el.classList.remove("play-body");
      if (it.inline === null) it.el.removeAttribute("style"); else it.el.setAttribute("style", it.inline);
    });
    M.Engine.clear(state.engine);
    state = null;
    lockPage(false);
    setDock(null);
  }

  function toggle(mode) {
    if (state) restore();
    else start(mode);
  }

  /* ---------- Floating dock ---------- */
  const dock = document.createElement("div");
  dock.className = "play-dock";
  dock.innerHTML = `
    <button class="play-btn play-danger" type="button" data-play="gravity" aria-pressed="false">
      <span class="pb-icon" aria-hidden="true">⚠</span><span class="pb-label">Don't press this</span>
    </button>
    <button class="play-btn" type="button" data-play="anti" aria-pressed="false">
      <span class="pb-icon" aria-hidden="true">🪐</span><span class="pb-label">Zero-G</span>
    </button>`;
  const labels = { gravity: "Don't press this", anti: "Zero-G" };
  function setDock(active, busy = false) {
    dock.querySelectorAll(".play-btn").forEach((b) => {
      const m = b.dataset.play;
      const on = active === m;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
      b.hidden = Boolean(active) && !on;
      b.disabled = busy;
      b.querySelector(".pb-label").textContent = on ? "Restore" : labels[m];
      b.querySelector(".pb-icon").textContent = on ? "↺" : m === "gravity" ? "⚠" : "🪐";
    });
  }
  dock.addEventListener("click", (e) => {
    const b = e.target.closest(".play-btn");
    if (b && !b.disabled) toggle(b.dataset.play);
  });

  // Any navigation while a mode is on: put everything back first
  window.addEventListener("hashchange", reset);
  window.addEventListener("resize", () => { if (state) restore(); });

  /* =================================================================
     Keyboard secrets: Konami code → gravity, "hackathon" → fireworks
     ================================================================= */
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konami = 0, typed = "";
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konami = key === KONAMI[konami] ? konami + 1 : key === KONAMI[0] ? 1 : 0;
    if (konami === KONAMI.length) { konami = 0; toast("⬆⬆⬇⬇⬅➡⬅➡🅱🅰 Konami code!"); toggle("gravity"); }
    if (key.length === 1 && /[a-z]/.test(key)) {
      typed = (typed + key).slice(-9);
      if (typed === "hackathon") { typed = ""; fireworks(); }
    }
  });

  /* =================================================================
     Fireworks
     ================================================================= */
  let fwRunning = false;
  function fireworks() {
    if (fwRunning) return;
    fwRunning = true;
    toast("🎆 Secret unlocked: hackathon mode!");
    LV.sound?.hover?.(5);
    const c = document.createElement("canvas");
    c.className = "fireworks";
    c.setAttribute("aria-hidden", "true");
    const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = W * dpr; c.height = H * dpr;
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    if (!ctx) { c.remove(); fwRunning = false; return; }
    ctx.scale(dpr, dpr);
    const palettes = [["#f472b6", "#fb7185", "#fff"], ["#22d3ee", "#67e8f9", "#fff"], ["#a78bfa", "#c4b5fd", "#fff"], ["#fbbf24", "#fde68a", "#fff"], ["#34d399", "#6ee7b7", "#fff"], ["#f97316", "#fdba74", "#fff"]];
    const rockets = [], sparks = [];
    const SHOW = 5.5;
    let launched = 0, t = 0, last = performance.now();
    const launch = () => {
      const x = rand(W * 0.12, W * 0.88);
      rockets.push({ x, y: H + 10, vx: rand(-40, 40), vy: -rand(H * 0.9, H * 1.25), fuse: rand(0.75, 1.1), age: 0, pal: palettes[(Math.random() * palettes.length) | 0], trail: [] });
      launched++;
    };
    const explode = (r) => {
      const n = 90 + ((Math.random() * 50) | 0);
      const ring = Math.random() < 0.35;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05);
        const v = ring ? 260 : rand(60, 320);
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rand(1.1, 1.9), c: r.pal[(Math.random() * r.pal.length) | 0], s: rand(1.4, 2.8), crackle: Math.random() < 0.15 });
      }
      LV.sound?.tick?.();
    };
    const frame = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      t += dt;
      if (t < SHOW && launched < t * 2.6 + 1) launch();
      // fade previous frame for trails
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.age += dt;
        r.vy += 520 * dt;
        r.x += r.vx * dt; r.y += r.vy * dt;
        ctx.fillStyle = "#fff7e6";
        ctx.beginPath(); ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2); ctx.fill();
        if (r.age > r.fuse || r.vy > -60) { explode(r); rockets.splice(i, 1); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life > s.max) { sparks.splice(i, 1); continue; }
        s.vx *= 1 - 1.6 * dt; s.vy *= 1 - 1.6 * dt;
        s.vy += 140 * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
        const k = 1 - s.life / s.max;
        ctx.globalAlpha = s.crackle ? (Math.random() < 0.5 ? k : 0.1) : k;
        ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.s * (0.5 + k * 0.5), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (t < SHOW || rockets.length || sparks.length) requestAnimationFrame(frame);
      else { c.remove(); fwRunning = false; }
    };
    requestAnimationFrame(frame);
  }

  /* =================================================================
     Topic pages assemble from scattered pieces
     ================================================================= */
  function assemble(root) {
    if (!gsap || reduce()) return;
    const H = window.innerHeight;
    const pieces = [...root.querySelectorAll(
      ".crumbs, .topic-head .badge, .topic-head h1, .topic-head .lead, .topic-head .btn-row > *, .topic-progress, .tabs-bar, " +
      ".tab-panel:not([hidden]) .card, .tab-panel:not([hidden]) .panel-next")]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.top < H * 1.3; });
    if (!pieces.length) return;
    pieces.forEach((el) => el.classList.add("is-visible", "no-anim", "assembling"));
    gsap.fromTo(pieces,
      { x: () => rand(-520, 520), y: () => rand(-380, 380), rotation: () => rand(-50, 50), scale: () => rand(0.35, 0.8), opacity: 0 },
      {
        x: 0, y: 0, rotation: 0, scale: 1, opacity: 1,
        duration: 1.2, ease: "expo.out", stagger: { each: 0.028, from: "random" },
        onComplete: () => {
          gsap.set(pieces, { clearProps: "transform,opacity" });
          pieces.forEach((el) => el.classList.remove("assembling"));
        },
      });
  }

  /* =================================================================
     Heading text scramble (hover)
     ================================================================= */
  const GLYPHS = "!<>-_\\/[]{}—=+*^?#01ABCDEFGHXYZ$%&";
  const scrambling = new WeakSet();
  function scramble(el) {
    if (scrambling.has(el)) return;
    const nodes = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) });
    while (walker.nextNode()) nodes.push({ node: walker.currentNode, text: walker.currentNode.nodeValue, written: walker.currentNode.nodeValue });
    const total = nodes.reduce((n, x) => n + x.text.length, 0);
    if (!total || total > 140) return;
    scrambling.add(el);
    const duration = Math.min(1100, 420 + total * 14);
    const start = performance.now();
    const frame = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const settled = Math.floor(p * total);
      let idx = 0, aborted = false;
      for (const n of nodes) {
        // someone else changed this text (e.g. a live update): stop and leave it alone
        if (!n.node.isConnected || n.node.nodeValue !== n.written) { aborted = true; break; }
        let out = "";
        for (const ch of n.text) {
          out += idx < settled || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          idx++;
        }
        n.node.nodeValue = out;
        n.written = out;
      }
      if (!aborted && p < 1) requestAnimationFrame(frame);
      else {
        if (!aborted) nodes.forEach((n) => { if (n.node.nodeValue === n.written) n.node.nodeValue = n.text; });
        scrambling.delete(el);
      }
    };
    requestAnimationFrame(frame);
  }
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || state) return;
    const h = e.target.closest?.("h1, h2, h3");
    if (!h || h.matches(".hero-title, [aria-live] *, [aria-live]") || h.closest(".sw, .play-dock, .holo-card")) return;
    if (e.relatedTarget && h.contains(e.relatedTarget)) return; // moving within the heading
    scramble(h);
  });

  /* =================================================================
     Liquid / blob hover distortion (SVG turbulence + displacement)
     ================================================================= */
  const svgNS = "http://www.w3.org/2000/svg";
  const defs = document.createElementNS(svgNS, "svg");
  defs.setAttribute("aria-hidden", "true");
  defs.setAttribute("width", "0");
  defs.setAttribute("height", "0");
  defs.style.position = "absolute";
  defs.innerHTML = `
    <filter id="lv-liquid" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="1" seed="4" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
  const turb = defs.querySelector("feTurbulence");
  const disp = defs.querySelector("feDisplacementMap");
  const LIQUID_SEL = "a.card, .project-card, .resource-card, img, .thumb";
  let liquidEl = null, liquidStart = 0, liquidLeave = 0, liquidRaf = 0;
  function liquidFrame(now) {
    if (!liquidEl) return;
    const t = (now - liquidStart) / 1000;
    let s;
    if (liquidLeave) {
      const k = Math.min(1, (now - liquidLeave) / 320);
      s = 5 * (1 - k);
      if (k >= 1) { liquidEl.style.removeProperty("filter"); liquidEl = null; liquidLeave = 0; disp.setAttribute("scale", "0"); return; }
    } else {
      // a splash when the cursor arrives, then a gentle ongoing ripple
      s = t < 0.9 ? 18 * Math.sin(Math.PI * Math.min(1, t / 0.9)) * (1 - t * 0.4) + 5 * Math.min(1, t / 0.45) : 5;
    }
    disp.setAttribute("scale", s.toFixed(2));
    turb.setAttribute("baseFrequency", `${(0.012 + Math.sin(t * 1.3) * 0.003).toFixed(4)} ${(0.02 + Math.cos(t * 1.1) * 0.004).toFixed(4)}`);
    liquidRaf = requestAnimationFrame(liquidFrame);
  }
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || state || reduce()) return;
    const el = e.target.closest?.(LIQUID_SEL);
    if (!el || el === liquidEl || el.closest(".expander, .expander-clone, .slot, .play-body") || el.classList.contains("fx-hidden")) return;
    if (liquidEl) liquidEl.style.removeProperty("filter");
    liquidEl = el;
    liquidStart = performance.now();
    liquidLeave = 0;
    el.style.filter = "url(#lv-liquid)";
    cancelAnimationFrame(liquidRaf);
    liquidRaf = requestAnimationFrame(liquidFrame);
  });
  document.addEventListener("pointerout", (e) => {
    if (liquidEl && !liquidEl.contains(e.relatedTarget) && !liquidLeave) liquidLeave = performance.now();
  });
  window.addEventListener("hashchange", () => {
    if (liquidEl) { liquidEl.style.removeProperty("filter"); liquidEl = null; liquidLeave = 0; cancelAnimationFrame(liquidRaf); }
  });

  /* =================================================================
     Glowing cursor trail + click shockwaves
     ================================================================= */
  function initTrail() {
    if (!mouseDevice()) return;
    const c = document.createElement("canvas");
    c.className = "cursor-trail";
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    let W = 0, H = 0, dpr = 1, raf = 0;
    const pts = [];
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);
    const LIFE = 380;
    const draw = (now) => {
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      ctx.clearRect(0, 0, W, H);
      if (pts.length > 1) {
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          const k = 1 - (now - b.t) / LIFE;
          ctx.strokeStyle = `rgba(139, 92, 246, ${0.18 * k})`;
          ctx.lineWidth = 14 * k;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          ctx.strokeStyle = `rgba(103, 232, 249, ${0.85 * k})`;
          ctx.lineWidth = 2.6 * k;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        ctx.globalCompositeOperation = "source-over";
      }
      raf = pts.length ? requestAnimationFrame(draw) : 0;
    };
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || reduce()) return;
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (pts.length > 40) pts.shift();
      if (!raf) raf = requestAnimationFrame(draw);
    }, { passive: true });
  }

  document.addEventListener("pointerdown", (e) => {
    if (reduce() || e.button !== 0) return;
    for (let i = 0; i < 2; i++) {
      const ring = document.createElement("span");
      ring.className = "shockwave";
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      ring.style.animationDelay = `${i * 90}ms`;
      if (i) ring.classList.add("shockwave-2");
      document.body.appendChild(ring);
      ring.addEventListener("animationend", () => ring.remove());
    }
  });

  function boot() {
    document.body.appendChild(defs);
    document.body.appendChild(dock);
    initTrail();
  }
  if (document.body) boot(); else document.addEventListener("DOMContentLoaded", boot);

  LV.play = {
    toggle, restore, reset, assemble, fireworks,
    get mode() { return state?.mode || null; },
    // for debugging/tests: what the mouse is holding, in physics coordinates
    get grabInfo() { return state ? { holding: Boolean(state.grab.body), mouse: { ...state.grab.mouse.position }, pressed: state.grab.mouse.button } : null; },
  };
})();
