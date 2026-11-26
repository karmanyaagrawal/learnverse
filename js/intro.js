/* =====================================================================
   Intro loader (first visit only, ~1.5 s)
     0.00–0.70 s  particles fly in and form the glowing LearnVerse logo
     0.70–1.00 s  the logo holds and pulses
     1.00–1.55 s  the particles explode outward and the page is revealed

   The <head> script adds .intro-active on first visit (not with reduced
   motion). Click, tap or any key skips it.
   LV.introDone is a Promise that resolves when the page is revealed.
   ===================================================================== */
(function () {
  const LV = (window.LV = window.LV || {});
  const KEY = "learnverse-intro-v1";
  const root = document.documentElement;
  let resolveDone;
  LV.introDone = new Promise((r) => (resolveDone = r));

  const overlay = document.getElementById("intro");
  if (!root.classList.contains("intro-active") || !overlay) {
    overlay?.remove();
    resolveDone();
    return;
  }
  try { localStorage.setItem(KEY, "1"); } catch {}

  const canvas = overlay.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const light = root.dataset.theme === "light";
  const W = window.innerWidth, H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const T_FORM = 0.7, T_HOLD = 1.0, T_END = 1.55;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const VIOLET = [167, 139, 250], CYAN = [34, 211, 238], INDIGO = [99, 102, 241];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  /* ---------- sample the logo shape into target points ---------- */
  function sampleLogo() {
    const size = Math.round(Math.min(W * 0.12, 112));
    const off = document.createElement("canvas");
    off.width = W; off.height = H;
    const o = off.getContext("2d");
    o.font = `800 ${size}px Inter, system-ui, -apple-system, "Segoe UI", sans-serif`;
    const text = "LearnVerse";
    const tw = o.measureText(text).width;
    const orbR = size * 0.34, gap = size * 0.28;
    const total = orbR * 2 + gap + tw;
    const x0 = (W - total) / 2, cy = H / 2;
    o.fillStyle = "#fff";
    o.beginPath(); o.arc(x0 + orbR, cy, orbR, 0, Math.PI * 2); o.fill();
    o.textBaseline = "middle";
    o.fillText(text, x0 + orbR * 2 + gap, cy + size * 0.04);

    const step = Math.max(3, Math.round(size / 24));
    const data = o.getImageData(0, 0, W, H).data;
    const pts = [];
    for (let y = 0; y < H; y += step)
      for (let x = 0; x < W; x += step)
        if (data[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);

    // Cap the count for smoothness on small devices
    const max = W < 700 ? 650 : 1500;
    while (pts.length > max) pts.splice(Math.floor(Math.random() * pts.length), 1);
    return { pts, cx: W / 2, cy, left: x0, width: total, step };
  }

  const logo = sampleLogo();
  const particles = logo.pts.map(([tx, ty]) => {
    const a = Math.random() * Math.PI * 2;
    const dist = Math.max(W, H) * (0.45 + Math.random() * 0.5);
    const t = (tx - logo.left) / logo.width;
    const color = t < 0.5 ? mix(VIOLET, INDIGO, t * 2) : mix(INDIGO, CYAN, (t - 0.5) * 2);
    const out = Math.atan2(ty - logo.cy, tx - logo.cx) + (Math.random() - 0.5) * 0.9;
    const speed = 500 + Math.random() * 1300;
    return {
      sx: logo.cx + Math.cos(a) * dist, sy: logo.cy + Math.sin(a) * dist,
      tx, ty, x: 0, y: 0,
      delay: Math.random() * 0.2, dur: 0.45 + Math.random() * 0.25,
      vx: Math.cos(out) * speed, vy: Math.sin(out) * speed,
      size: logo.step * (0.55 + Math.random() * 0.5),
      color: `rgb(${color.join(",")})`,
    };
  });

  /* ---------- animate ---------- */
  let start = 0, last = 0, done = false, raf = 0;
  const bg = light ? [246, 247, 253] : [4, 5, 13];

  function frame(now) {
    if (done) return;
    if (!start) start = last = now;
    const t = (now - start) / 1000;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    ctx.clearRect(0, 0, W, H);

    // Page reveal: the background fades during the explosion
    const reveal = t < T_HOLD ? 0 : Math.min(1, (t - T_HOLD) / (T_END - T_HOLD));
    overlay.style.backgroundColor = `rgba(${bg.join(",")},${1 - easeOut(reveal)})`;

    // Soft glow behind the logo while it holds
    const glowA = t < T_FORM ? (t / T_FORM) * 0.5 : t < T_HOLD ? 0.5 + 0.2 * Math.sin((t - T_FORM) * 18) : 0.7 * (1 - reveal);
    if (glowA > 0) {
      const g = ctx.createRadialGradient(logo.cx, logo.cy, 0, logo.cx, logo.cy, logo.width * 0.75);
      g.addColorStop(0, `rgba(139,92,246,${0.35 * glowA})`);
      g.addColorStop(0.5, `rgba(34,211,238,${0.12 * glowA})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // Shockwave ring at the moment of the explosion
    if (t > T_HOLD) {
      const k = Math.min(1, (t - T_HOLD) / 0.5);
      ctx.strokeStyle = `rgba(167,139,250,${0.6 * (1 - k)})`;
      ctx.lineWidth = 2 + 10 * (1 - k);
      ctx.beginPath();
      ctx.arc(logo.cx, logo.cy, logo.width * 0.2 + easeOut(k) * Math.max(W, H), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    for (const p of particles) {
      if (t < T_HOLD) {
        const k = easeOut(Math.min(1, Math.max(0, (t - p.delay) / p.dur)));
        p.x = p.sx + (p.tx - p.sx) * k;
        p.y = p.sy + (p.ty - p.sy) * k;
        ctx.globalAlpha = 0.15 + 0.85 * k;
      } else {
        p.vx *= 1 - dt * 1.6; // drag
        p.vy *= 1 - dt * 1.6;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, 1 - reveal * 1.1);
      }
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    if (t >= T_END) finish();
    else raf = requestAnimationFrame(frame);
  }

  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    root.classList.remove("intro-active");
    overlay.remove();
    resolveDone();
  }

  // Skip on click, tap or any key
  overlay.addEventListener("pointerdown", finish);
  window.addEventListener("keydown", finish, { once: true });

  // Give the Inter font a brief chance to load so the logo shape is right
  const fontReady = document.fonts?.load ? document.fonts.load('800 100px "Inter"').catch(() => {}) : Promise.resolve();
  Promise.race([fontReady, new Promise((r) => setTimeout(r, 250))]).then(() => {
    if (document.fonts?.check?.('800 100px "Inter"')) {
      const fresh = sampleLogo();
      // re-target with the real font if it arrived (keeps existing particle count simple)
      fresh.pts.forEach((pt, i) => { if (particles[i]) { particles[i].tx = pt[0]; particles[i].ty = pt[1]; } });
      particles.length = Math.min(particles.length, fresh.pts.length);
    }
    raf = requestAnimationFrame(frame);
  });

  // Safety net: never block the page for more than 3 seconds
  setTimeout(finish, 3000);
})();
