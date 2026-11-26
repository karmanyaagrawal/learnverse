/* =====================================================================
   Micro-interactions (plain JS, no libraries)
     - Cards: 3D tilt toward the cursor, moving shine, rotating gradient border
     - Buttons: magnetic pull, click ripple (glow pulse on primary buttons is CSS)
     - Custom cursor: dot + trailing ring that grows over clickable things
     - Confetti burst              LV.fx.confetti(x, y)
     - Slot-machine topic picker   LV.fx.slot({ items, pick, onLand })
     - Animated list/grid updates  LV.fx.morph(container, html)
     - Count-up numbers, filling progress bars   LV.fx.enhance(root)

   Performance: everything animates transform/opacity only (confetti draws on
   a canvas). Pointer work is batched into one requestAnimationFrame.
   Tilt, magnetic and custom cursor need a mouse (hover + fine pointer).
   prefers-reduced-motion turns the heavy effects off.
   ===================================================================== */
(function () {
  const LV = (window.LV = window.LV || {});
  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  const mqMouse = matchMedia("(hover: hover) and (pointer: fine)");
  const reduce = () => mqReduce.matches && !window.LV_FORCE_MOTION; // FORCE_MOTION override
  const mouse = () => mqMouse.matches;
  const canAnimate = typeof Element.prototype.animate === "function";
  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const html = document.documentElement;

  /* =================================================================
     Pointer effects: tilt + shine + border (cards), magnetic (buttons)
     ================================================================= */
  const TILT_SEL = "a.card, .project-card, .resource-card";
  const MAG_SEL = ".btn, .icon-btn";
  const TILT_MAX = 7; // degrees

  let hotCard = null, magEl = null, raf = 0, px = 0, py = 0;

  function ensureCardFx(card) {
    if (card.querySelector(":scope > .card-fx")) return;
    const fx = document.createElement("span");
    fx.className = "card-fx";
    fx.setAttribute("aria-hidden", "true");
    fx.innerHTML = `<span class="card-border"><span class="card-border-spin"></span></span><span class="card-shine"></span>`;
    card.appendChild(fx);
  }
  function heat(card) {
    ensureCardFx(card);
    card.classList.add("is-hot");
  }
  function cool(card) {
    card.classList.remove("is-hot", "is-tilting");
    card.style.removeProperty("--rx");
    card.style.removeProperty("--ry");
  }
  function release(el) {
    el.classList.remove("is-magnetic");
    el.style.removeProperty("--mgx");
    el.style.removeProperty("--mgy");
  }

  function paintPointer() {
    raf = 0;
    if (hotCard && hotCard.isConnected) {
      const r = hotCard.getBoundingClientRect();
      const x = clamp((px - r.left) / r.width, 0, 1);
      const y = clamp((py - r.top) / r.height, 0, 1);
      hotCard.style.setProperty("--rx", `${((0.5 - y) * TILT_MAX * 2).toFixed(2)}deg`);
      hotCard.style.setProperty("--ry", `${((x - 0.5) * TILT_MAX * 2).toFixed(2)}deg`);
      hotCard.style.setProperty("--sx", `${(px - r.left).toFixed(1)}px`);
      hotCard.style.setProperty("--sy", `${(py - r.top).toFixed(1)}px`);
      hotCard.classList.add("is-tilting");
    }
    if (magEl && magEl.isConnected) {
      const r = magEl.getBoundingClientRect();
      // measure from the un-pulled centre so the pull doesn't feed back on itself
      const cx = r.left + r.width / 2 - (parseFloat(magEl.style.getPropertyValue("--mgx")) || 0);
      const cy = r.top + r.height / 2 - (parseFloat(magEl.style.getPropertyValue("--mgy")) || 0);
      magEl.style.setProperty("--mgx", `${clamp((px - cx) * 0.25, -8, 8).toFixed(1)}px`);
      magEl.style.setProperty("--mgy", `${clamp((py - cy) * 0.3, -6, 6).toFixed(1)}px`);
      magEl.classList.add("is-magnetic");
    }
  }

  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !mouse() || reduce()) return;
    px = e.clientX;
    py = e.clientY;

    const card = e.target.closest?.(TILT_SEL);
    if (card !== hotCard) {
      if (hotCard) cool(hotCard);
      hotCard = card && !card.classList.contains("fx-hidden") ? card : null;
      if (hotCard) heat(hotCard);
    }
    const mag = e.target.closest?.(MAG_SEL);
    if (mag !== magEl) {
      if (magEl) release(magEl);
      magEl = mag;
    }
    if ((hotCard || magEl) && !raf) raf = requestAnimationFrame(paintPointer);
  }, { passive: true });

  document.addEventListener("pointerout", (e) => {
    if (hotCard && !hotCard.contains(e.relatedTarget)) { cool(hotCard); hotCard = null; }
    if (magEl && !magEl.contains(e.relatedTarget)) { release(magEl); magEl = null; }
  });

  // Keyboard users get the rotating border (no tilt) on focused cards
  document.addEventListener("focusin", (e) => {
    const card = e.target.closest?.(TILT_SEL);
    if (card && !reduce()) heat(card);
  });
  document.addEventListener("focusout", (e) => {
    const card = e.target.closest?.(TILT_SEL);
    if (card && card !== hotCard) cool(card);
  });

  /* =================================================================
     Ripple on click
     ================================================================= */
  const RIPPLE_SEL = ".btn, .icon-btn, .pill, .filter";
  document.addEventListener("pointerdown", (e) => {
    if (reduce() || e.button !== 0) return;
    const el = e.target.closest?.(RIPPLE_SEL);
    if (!el) return;
    let wrap = el.querySelector(":scope > .ripple-wrap");
    if (!wrap) {
      wrap = document.createElement("span");
      wrap.className = "ripple-wrap";
      wrap.setAttribute("aria-hidden", "true");
      el.appendChild(wrap);
    }
    const r = el.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.2;
    const dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.width = dot.style.height = `${size}px`;
    dot.style.left = `${e.clientX - r.left - size / 2}px`;
    dot.style.top = `${e.clientY - r.top - size / 2}px`;
    wrap.appendChild(dot);
    dot.addEventListener("animationend", () => dot.remove());
  });

  /* =================================================================
     Custom cursor (mouse only)
     ================================================================= */
  function initCursor() {
    if (!mouse() || reduce()) return;
    const dot = document.createElement("div");
    const ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    dot.innerHTML = "<span></span>";
    ring.innerHTML = "<span></span>";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.append(dot, ring);
    html.classList.add("has-cursor");

    let x = -100, y = -100, rx = -100, ry = -100, loop = 0, last = 0;
    const CLICKABLE = 'a, button, [role="tab"], [role="option"], select, summary, label, .card-cover, [data-hot]';
    const TEXT = 'input, textarea, [contenteditable="true"]';

    const follow = (now) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000) || 0.016;
      last = now;
      const k = 1 - Math.pow(0.0008, dt); // frame-rate independent easing
      rx += (x - rx) * k;
      ry += (y - ry) * k;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      loop = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(follow) : 0;
      if (!loop) last = 0;
    };

    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") { html.classList.remove("cursor-visible"); return; }
      x = e.clientX;
      y = e.clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (!html.classList.contains("cursor-visible")) { rx = x; ry = y; html.classList.add("cursor-visible"); }
      if (!loop) loop = requestAnimationFrame(follow);
      const t = e.target;
      const overText = Boolean(t.closest?.(TEXT));
      html.classList.toggle("cursor-text", overText);
      html.classList.toggle("cursor-hover", !overText && Boolean(t.closest?.(CLICKABLE)));
    }, { passive: true });
    document.addEventListener("pointerdown", () => html.classList.add("cursor-down"));
    document.addEventListener("pointerup", () => html.classList.remove("cursor-down"));
    html.addEventListener("pointerleave", () => html.classList.remove("cursor-visible"));
    window.addEventListener("blur", () => html.classList.remove("cursor-visible"));

    // A modal <dialog> sits in the browser's top layer, above any z-index,
    // so use the normal cursor while one is open.
    new MutationObserver(() => {
      html.classList.toggle("cursor-native", Boolean(document.querySelector("dialog[open]")));
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });

    // If Reduce Motion is switched on while the page is open, fall back to the system cursor
    mqReduce.addEventListener?.("change", () => html.classList.toggle("has-cursor", !reduce()));
  }

  /* =================================================================
     Confetti
     ================================================================= */
  function confetti(x, y) {
    if (reduce()) return;
    const c = document.createElement("canvas");
    c.className = "confetti";
    c.setAttribute("aria-hidden", "true");
    const W = window.innerWidth, H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = W * dpr;
    c.height = H * dpr;
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    if (!ctx) { c.remove(); return; }
    ctx.scale(dpr, dpr);

    const colors = ["#a78bfa", "#8b5cf6", "#22d3ee", "#34d399", "#f472b6", "#fbbf24", "#ffffff"];
    const pieces = Array.from({ length: 150 }, () => {
      const a = (-90 + (Math.random() - 0.5) * 140) * (Math.PI / 180);
      const v = 380 + Math.random() * 720;
      return {
        x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        w: 5 + Math.random() * 6, h: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 14,
        flip: Math.random() * Math.PI, vf: 6 + Math.random() * 8,
        color: colors[(Math.random() * colors.length) | 0],
        round: Math.random() < 0.3,
      };
    });

    const DURATION = 1.8;
    let start = 0, last = 0;
    const frame = (now) => {
      if (!start) start = last = now;
      const t = (now - start) / 1000;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, W, H);
      const alpha = t < DURATION * 0.65 ? 1 : Math.max(0, 1 - (t - DURATION * 0.65) / (DURATION * 0.35));
      for (const p of pieces) {
        p.vy += 1500 * dt;          // gravity
        p.vx *= 1 - 1.2 * dt;       // air drag
        p.vy *= 1 - 0.6 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.flip += p.vf * dt;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.flip)); // paper-like flutter
        ctx.fillStyle = p.color;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (t < DURATION) requestAnimationFrame(frame);
      else c.remove();
    };
    requestAnimationFrame(frame);
  }

  /* =================================================================
     Slot machine: cards shuffle rapidly, then land on the pick
     ================================================================= */
  function slot({ items, pick, onLand }) {
    if (reduce() || !canAnimate) { onLand(null); return; }
    const esc = LV.esc;
    const shuffled = items.slice().sort(() => Math.random() - 0.5);
    const reel = [];
    while (reel.length < 26) reel.push(...shuffled);
    reel.length = 26;
    reel.push(pick);

    const overlay = document.createElement("div");
    overlay.className = "slot";
    overlay.setAttribute("role", "status");
    overlay.setAttribute("aria-live", "polite");
    overlay.innerHTML = `
      <div class="slot-backdrop"></div>
      <div class="slot-machine">
        <div class="slot-label">🎲 Shuffling topics…</div>
        <div class="slot-window">
          <div class="slot-reel">
            ${reel.map(({ c, t }) => `
              <div class="card slot-item" data-key="topic:${esc(c.id)}/${esc(t.id)}" style="--accent:${esc(c.accent)}">
                <span class="slot-icon">${esc(c.icon)}</span>
                <span class="slot-text"><strong>${esc(t.title)}</strong><span class="muted small">${esc(c.short)} · ${esc(t.level)}</span></span>
              </div>`).join("")}
          </div>
        </div>
        <div class="slot-hint muted small">Click anywhere to skip</div>
      </div>`;
    document.body.appendChild(overlay);

    const reelEl = overlay.querySelector(".slot-reel");
    const itemsEl = [...reelEl.children];
    const step = itemsEl[1].offsetTop - itemsEl[0].offsetTop;
    const distance = step * (itemsEl.length - 1);

    overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: "both" });
    overlay.querySelector(".slot-machine").animate(
      [{ opacity: 0, transform: "translateY(16px) scale(0.96)" }, { opacity: 1, transform: "none" }],
      { duration: 320, easing: EASE, fill: "both" });
    const spin = reelEl.animate(
      [{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(0, ${-distance}px, 0)` }],
      { duration: 1800, easing: "cubic-bezier(0.1, 0.75, 0.15, 1)", fill: "forwards" });

    const skip = () => spin.finish();
    overlay.addEventListener("pointerdown", skip);
    const onKey = (e) => { if (e.key === "Escape" || e.key === "Enter") skip(); };
    window.addEventListener("keydown", onKey);

    spin.finished.then(() => {
      overlay.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", onKey);
      const landed = itemsEl[itemsEl.length - 1];
      landed.classList.add("is-landed");
      overlay.querySelector(".slot-window").classList.add("is-landed");
      overlay.querySelector(".slot-label").textContent = `🎯 ${pick.t.title}`;
      setTimeout(() => {
        onLand(landed); // the landed card expands into the topic page
        overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: "forwards" })
          .finished.then(() => overlay.remove(), () => overlay.remove());
      }, 480);
    }, () => overlay.remove());
  }

  /* =================================================================
     Animated list / grid updates (keyed by data-key)
       - items that stay glide to their new spot (FLIP)
       - new items fade/scale in, removed items fade/scale out
     ================================================================= */
  function morph(container, markup) {
    if (reduce() || !canAnimate || !container.children.length) {
      container.innerHTML = markup;
      return;
    }
    const box = container.getBoundingClientRect();
    const current = [...container.children].filter((el) => !el.classList.contains("is-leaving"));
    const stillLeaving = [...container.children].filter((el) => el.classList.contains("is-leaving"));
    const before = new Map();
    current.forEach((el) => { if (el.dataset.key) before.set(el.dataset.key, { el, r: el.getBoundingClientRect() }); });

    const tmp = document.createElement("div");
    tmp.innerHTML = markup;
    const incoming = [...tmp.children];
    const keep = new Set(incoming.map((el) => el.dataset.key).filter(Boolean));

    // Reuse matching elements (so they can glide), refreshed with the new content
    const next = incoming.map((el) => {
      const prev = el.dataset.key && before.get(el.dataset.key);
      if (!prev) return el;
      const old = prev.el;
      [...old.attributes].forEach((a) => { if (!el.hasAttribute(a.name)) old.removeAttribute(a.name); });
      [...el.attributes].forEach((a) => old.setAttribute(a.name, a.value));
      if (old.innerHTML !== el.innerHTML) old.innerHTML = el.innerHTML;
      return old;
    });

    // Removed items are lifted out of the layout and faded out where they were
    const leaving = current.filter((el) => !el.dataset.key || !keep.has(el.dataset.key));
    leaving.forEach((el) => {
      const r = before.get(el.dataset.key)?.r || el.getBoundingClientRect();
      Object.assign(el.style, {
        position: "absolute", margin: "0", pointerEvents: "none",
        left: `${r.left - box.left}px`, top: `${r.top - box.top}px`,
        width: `${r.width}px`, height: `${r.height}px`,
      });
      el.classList.add("is-leaving");
      el.removeAttribute("id");
    });

    container.replaceChildren(...next, ...stillLeaving, ...leaving);

    let n = 0;
    next.forEach((el) => {
      if (el.classList.contains("reveal")) el.classList.add("is-visible", "no-anim");
      const prev = el.dataset.key && before.get(el.dataset.key);
      if (prev && prev.el === el) {
        const r = el.getBoundingClientRect();
        const dx = prev.r.left - r.left, dy = prev.r.top - r.top;
        if (Math.abs(dx) + Math.abs(dy) > 1) {
          el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 480, easing: EASE });
        }
      } else {
        el.animate(
          [{ opacity: 0, transform: "translateY(14px) scale(0.94)" }, { opacity: 1, transform: "none" }],
          { duration: 420, delay: Math.min(n++, 8) * 35, easing: EASE, fill: "backwards" });
      }
    });
    leaving.forEach((el) => {
      el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.9)" }], { duration: 240, easing: "ease-in", fill: "forwards" })
        .finished.then(() => el.remove(), () => el.remove());
    });
  }

  /* =================================================================
     Count-up numbers & progress bars that fill when seen
     ================================================================= */
  function countUp(el) {
    const target = Number(el.dataset.count) || 0;
    if (reduce() || target === 0) { el.textContent = target; return; }
    const duration = 1400;
    let start = 0;
    const tick = (now) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / duration);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t); // ease-out expo
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(tick);
      else el.classList.add("is-counted");
    };
    requestAnimationFrame(tick);
  }

  const seen = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          seen.unobserve(e.target);
          if (e.target.matches("[data-count]")) LV.introDone.then(() => countUp(e.target));
          else e.target.classList.add("is-filled");
        }
      }, { threshold: 0.3 })
    : null;

  function enhance(root = document) {
    root.querySelectorAll("[data-count]:not([data-counted])").forEach((el) => {
      el.dataset.counted = "";
      if (!reduce() && seen) { el.textContent = "0"; seen.observe(el); }
    });
    root.querySelectorAll(".meter:not(.is-filled)").forEach((el) => {
      if (reduce() || !seen) el.classList.add("is-filled");
      else seen.observe(el);
    });
  }

  // Update a progress bar and play its glow sweep
  function bumpMeter(meter, done, total) {
    if (!meter) return;
    meter.style.setProperty("--p", total ? (done / total).toFixed(4) : 0);
    meter.setAttribute("aria-valuenow", String(done));
    meter.classList.add("is-filled");
    meter.classList.remove("is-boost");
    void meter.offsetWidth;
    meter.classList.add("is-boost");
  }

  LV.fx = { confetti, slot, morph, enhance, bumpMeter, reduce };

  if (document.body) initCursor();
  else document.addEventListener("DOMContentLoaded", initCursor);
})();
