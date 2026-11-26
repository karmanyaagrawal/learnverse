/* =====================================================================
   Hero background: aurora + starfield + glowing particles + shooting
   stars, reacting to the cursor and to scroll.

   API
     LV.background.mount(canvas)  start drawing on a canvas (home hero)
     LV.background.unmount()      stop and release it (leaving home)
     LV.background.setTheme(t)    "dark" | "light", re-tints without reload

   Effects
     - stars and particles drift away from the cursor, then spring back
     - a soft light follows the cursor
     - scroll parallax: aurora, far/mid/near stars and particles move at
       different speeds
     - a shooting star every few seconds

   Performance
     - one requestAnimationFrame loop, delta-time based
     - aurora drawn on a 1/4-size canvas, upscaled = free blur
     - particle glows are pre-rendered sprites (no per-frame shadowBlur)
     - pauses when the tab is hidden or the hero is scrolled off-screen
     - prefers-reduced-motion: one static frame, no loop
   ===================================================================== */
(function () {
  const LV = (window.LV = window.LV || {});

  const PALETTES = {
    dark: {
      sky: ["#04050d", "#070b22", "#0b0f2e"],
      aurora: [[30, 58, 138], [124, 58, 237], [6, 182, 212], [67, 56, 202]],
      auroraAlpha: 0.55,
      blend: "lighter",
      star: [235, 240, 255],
      starAlpha: 1,
      starDensity: 1,
      particles: [[139, 92, 246], [34, 211, 238], [99, 102, 241]],
      particleAlpha: 0.35,
      glow: [[139, 92, 246, 0.22], [34, 211, 238, 0.12]],
      shoot: [255, 255, 255],
    },
    light: {
      sky: ["#f7f8ff", "#eef0ff", "#e9f3ff"],
      aurora: [[165, 180, 252], [196, 181, 253], [125, 211, 252], [253, 186, 160]],
      auroraAlpha: 0.5,
      blend: "source-over",
      star: [79, 70, 229],
      starAlpha: 0.35,
      starDensity: 0.35,
      particles: [[167, 139, 250], [103, 232, 249], [251, 191, 160]],
      particleAlpha: 0.45,
      glow: [[167, 139, 250, 0.28], [125, 211, 252, 0.18]],
      shoot: [99, 102, 241],
    },
  };

  // Aurora blobs drift on slow Lissajous paths (periods in seconds)
  const BLOBS = [
    { c: 0, cx: 0.25, cy: 0.30, ax: 0.18, ay: 0.10, r: 0.55, px: 61, py: 47, ph: 0.0 },
    { c: 1, cx: 0.70, cy: 0.25, ax: 0.15, ay: 0.12, r: 0.50, px: 83, py: 59, ph: 1.7 },
    { c: 2, cx: 0.55, cy: 0.70, ax: 0.20, ay: 0.08, r: 0.45, px: 71, py: 89, ph: 3.1 },
    { c: 3, cx: 0.15, cy: 0.75, ax: 0.12, ay: 0.10, r: 0.40, px: 53, py: 67, ph: 4.4 },
  ];

  // Scroll parallax: how much of the scroll distance each layer "lags".
  // 0 = scrolls with the page, 0.7 = moves at 30% of scroll speed (looks far away).
  const PARALLAX = { aurora: 0.65, stars: [0.7, 0.5, 0.3], particles: 0.4 };
  const REPEL = { radius: 150, stars: [10, 18, 30], particles: 55 };

  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mod = (n, m) => ((n % m) + m) % m;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(pointer: fine)");

  let canvas = null, ctx = null;
  const aurora = document.createElement("canvas");
  const actx = aurora.getContext("2d");

  let w = 0, h = 0, dpr = 1;
  let stars = [], particles = [], shooters = [], sprites = [];
  let palette = PALETTES.dark;
  let raf = 0, running = false, last = 0, time = 0, nextShoot = 2;
  let inView = true;
  let io = null, ro = null, resizeTimer = 0;
  let scrollY = 0;
  let pageLeft = 0, pageTop = 0; // canvas position in the page, cached on resize (no layout reads per frame)

  // Cursor: raw client position, plus eased values for the glow and the gentle tilt
  const pointer = { cx: 0, cy: 0, active: false };
  const glow = { x: 0, y: 0, a: 0 };
  const tilt = { x: 0, y: 0 };

  /* ---------------- setup ---------------- */
  function buildSprites() {
    sprites = palette.particles.map((c) => {
      const s = document.createElement("canvas");
      s.width = s.height = 128;
      const g = s.getContext("2d");
      const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, rgba(c, 1));
      grad.addColorStop(0.25, rgba(c, 0.45));
      grad.addColorStop(1, rgba(c, 0));
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      return s;
    });
  }

  function seed() {
    const area = w * h;
    const starCount = Math.round(Math.min(380, Math.max(120, area / 4200)) * palette.starDensity);
    stars = Array.from({ length: starCount }, () => {
      const z = Math.random() < 0.6 ? 0 : Math.random() < 0.75 ? 1 : 2; // far, mid, near
      return {
        x: rand(0, w), y: rand(0, h), z, ox: 0, oy: 0,
        r: [0.6, 1.0, 1.6][z] * rand(0.7, 1.2),
        a: [0.45, 0.7, 0.95][z] * rand(0.6, 1),
        tw: rand(0.3, 1.2),
        ph: rand(0, TAU),
      };
    });
    const particleCount = Math.round(Math.min(28, Math.max(10, area / 50000)));
    particles = Array.from({ length: particleCount }, () => newParticle(true));
    shooters = [];
  }

  function newParticle(anywhere) {
    return {
      x: rand(0, w),
      y: anywhere ? rand(0, h) : h + 80,
      ox: 0, oy: 0,
      size: rand(30, 120),
      vy: rand(-14, -5),
      sway: rand(6, 18),
      swayRate: rand(0.05, 0.15),
      ph: rand(0, TAU),
      life: anywhere ? rand(0, 1) : 0,
      lifeRate: rand(0.03, 0.07),
      s: Math.floor(Math.random() * sprites.length),
      x0: 0,
    };
  }

  function spawnShooter() {
    const angle = rand(200, 215) * (Math.PI / 180); // heading down-left
    const speed = rand(900, 1400);
    shooters.push({
      x: rand(w * 0.35, w * 1.05), y: rand(-h * 0.05, h * 0.35),
      vx: Math.cos(angle) * speed, vy: -Math.sin(angle) * speed,
      len: rand(140, 260), life: 0, dur: rand(0.7, 1.1),
    });
  }

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, Math.round(rect.width));
    h = Math.max(1, Math.round(rect.height));
    pageLeft = rect.left + window.scrollX;
    pageTop = rect.top + window.scrollY;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    aurora.width = Math.max(1, Math.round(w / 4));
    aurora.height = Math.max(1, Math.round(h / 4));
    seed();
    draw();
  }

  /* ---------------- update ---------------- */
  // Push a point away from the cursor; returns eased offsets
  function repel(o, px, py, mx, my, strength, k) {
    let tx = 0, ty = 0;
    if (pointer.active) {
      const dx = px - mx, dy = py - my;
      const d2 = dx * dx + dy * dy;
      const R = REPEL.radius;
      if (d2 < R * R && d2 > 0.01) {
        const d = Math.sqrt(d2);
        const f = (1 - d / R) ** 2 * strength;
        tx = (dx / d) * f;
        ty = (dy / d) * f;
      }
    }
    o.ox += (tx - o.ox) * k;
    o.oy += (ty - o.oy) * k;
  }

  function update(dt) {
    time += dt;
    scrollY = window.scrollY;

    // Cursor position in canvas space (from the cached page position)
    const mx = pointer.cx - (pageLeft - window.scrollX);
    const my = pointer.cy - (pageTop - scrollY);
    const k = Math.min(1, dt * 6);

    tilt.x += ((pointer.active ? pointer.cx / window.innerWidth - 0.5 : 0) - tilt.x) * Math.min(1, dt * 2);
    tilt.y += ((pointer.active ? pointer.cy / window.innerHeight - 0.5 : 0) - tilt.y) * Math.min(1, dt * 2);
    glow.x += (mx - glow.x) * Math.min(1, dt * 5);
    glow.y += (my - glow.y) * Math.min(1, dt * 5);
    glow.a += ((pointer.active ? 1 : 0) - glow.a) * Math.min(1, dt * 3);

    const speed = [3, 6, 11];
    for (const s of stars) {
      s.x -= speed[s.z] * dt;
      s.y += speed[s.z] * 0.25 * dt;
      if (s.x < -4) s.x += w + 8;
      if (s.y > h + 4) s.y -= h + 8;
      const { px, py } = starPos(s);
      repel(s, px, py, mx, my, REPEL.stars[s.z], k);
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y += p.vy * dt;
      p.life += p.lifeRate * dt;
      p.x0 = Math.sin(time * p.swayRate * TAU + p.ph) * p.sway;
      if (p.life >= 1 || p.y < -p.size) { particles[i] = newParticle(false); continue; }
      repel(p, p.x + p.x0, particleY(p), mx, my, REPEL.particles, Math.min(1, dt * 3));
    }

    if (time > nextShoot) { spawnShooter(); nextShoot = time + rand(2.5, 6.5); }
    for (const s of shooters) { s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; }
    shooters = shooters.filter((s) => s.life < s.dur);
  }

  // Positions including parallax (before cursor offset)
  function starPos(s) {
    return {
      px: s.x - tilt.x * (s.z + 1) * 4,
      py: mod(s.y + scrollY * PARALLAX.stars[s.z] - tilt.y * (s.z + 1) * 4, h + 8) - 4,
    };
  }
  const particleY = (p) => p.y + scrollY * PARALLAX.particles;

  /* ---------------- draw ---------------- */
  function draw() {
    if (!ctx) return;

    // 1. Sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, palette.sky[0]);
    sky.addColorStop(0.6, palette.sky[1]);
    sky.addColorStop(1, palette.sky[2]);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 2. Aurora (small canvas, upscaled = soft blur), with parallax
    const aw = aurora.width, ah = aurora.height, ar = Math.max(aw, ah);
    actx.clearRect(0, 0, aw, ah);
    actx.globalCompositeOperation = palette.blend;
    for (const b of BLOBS) {
      const x = (b.cx + Math.sin((time / b.px) * TAU + b.ph) * b.ax) * aw;
      const y = (b.cy + Math.cos((time / b.py) * TAU + b.ph) * b.ay) * ah;
      const r = b.r * ar;
      const g = actx.createRadialGradient(x, y, 0, x, y, r);
      const c = palette.aurora[b.c];
      g.addColorStop(0, rgba(c, palette.auroraAlpha));
      g.addColorStop(0.5, rgba(c, palette.auroraAlpha * 0.35));
      g.addColorStop(1, rgba(c, 0));
      actx.fillStyle = g;
      actx.fillRect(0, 0, aw, ah);
    }
    ctx.imageSmoothingEnabled = true;
    const ay = scrollY * PARALLAX.aurora;
    ctx.drawImage(aurora, -tilt.x * 10 - 12, ay - tilt.y * 10 - 12, w + 24, h + 24);

    // 3. Cursor light (under the stars)
    if (glow.a > 0.01) {
      ctx.globalCompositeOperation = palette.blend;
      for (const [r, g, b, a] of palette.glow) {
        const radius = a > 0.15 ? 300 : 140;
        const grad = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, radius);
        grad.addColorStop(0, `rgba(${r},${g},${b},${a * glow.a})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(glow.x - radius, glow.y - radius, radius * 2, radius * 2);
      }
      ctx.globalCompositeOperation = "source-over";
    }

    // 4. Stars
    const [sr, sg, sb] = palette.star;
    ctx.fillStyle = `rgb(${sr},${sg},${sb})`;
    for (const s of stars) {
      const tw = 0.65 + 0.35 * Math.sin(time * s.tw * TAU * 0.25 + s.ph);
      // stars pushed by the cursor glow a little brighter
      const boost = 1 + Math.min(1, Math.hypot(s.ox, s.oy) / 12) * 0.6;
      ctx.globalAlpha = Math.min(1, s.a * tw * palette.starAlpha * boost);
      const { px, py } = starPos(s);
      const x = px + s.ox, y = py + s.oy;
      if (s.r < 1.1) ctx.fillRect(x, y, s.r, s.r);
      else { ctx.beginPath(); ctx.arc(x, y, s.r * 0.6, 0, TAU); ctx.fill(); }
    }

    // 5. Shooting stars
    ctx.globalCompositeOperation = palette.blend;
    for (const s of shooters) {
      const fade = Math.sin(Math.PI * (s.life / s.dur));
      const v = Math.hypot(s.vx, s.vy);
      const tx = s.x - (s.vx / v) * s.len, ty = s.y - (s.vy / v) * s.len;
      const grad = ctx.createLinearGradient(s.x, s.y, tx, ty);
      grad.addColorStop(0, rgba(palette.shoot, 0.95 * fade));
      grad.addColorStop(1, rgba(palette.shoot, 0));
      ctx.globalAlpha = 1;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.globalAlpha = fade;
      ctx.drawImage(sprites[1] || sprites[0], s.x - 10, s.y - 10, 20, 20);
    }

    // 6. Glowing particles
    for (const p of particles) {
      const fade = Math.sin(p.life * Math.PI);
      ctx.globalAlpha = fade * palette.particleAlpha;
      const size = p.size;
      ctx.drawImage(sprites[p.s],
        p.x + p.x0 + p.ox - size / 2 - tilt.x * 12,
        particleY(p) + p.oy - size / 2 - tilt.y * 12,
        size, size);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------------- loop control ---------------- */
  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    update(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  const shouldRun = () => canvas && inView && !document.hidden && !(reduceMotion.matches && !window.LV_FORCE_MOTION);

  function evaluate() {
    if (shouldRun()) {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  }

  function onPointer(e) {
    if (!finePointer.matches || e.pointerType === "touch") return;
    pointer.cx = e.clientX;
    pointer.cy = e.clientY;
    if (!pointer.active && canvas) {
      // start the glow at the cursor instead of sliding in from a corner
      glow.x = e.clientX - (pageLeft - window.scrollX);
      glow.y = e.clientY - (pageTop - window.scrollY);
    }
    pointer.active = true;
  }
  function onPointerLeave() { pointer.active = false; }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      if (Math.round(r.width) === w && Math.round(r.height) === h) return;
      resize();
    }, 150);
  }

  /* ---------------- public API ---------------- */
  function mount(el) {
    unmount();
    canvas = el;
    ctx = canvas.getContext("2d");
    scrollY = window.scrollY;
    buildSprites();
    resize();
    io = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; evaluate(); });
    io.observe(canvas);
    ro = new ResizeObserver(onResize);
    ro.observe(canvas);
    evaluate();
  }

  function unmount() {
    running = false;
    cancelAnimationFrame(raf);
    io?.disconnect();
    ro?.disconnect();
    io = ro = null;
    canvas = ctx = null;
  }

  function setTheme(theme) {
    palette = PALETTES[theme] || PALETTES.dark;
    buildSprites();
    if (canvas) { seed(); draw(); }
  }

  document.addEventListener("visibilitychange", evaluate);
  reduceMotion.addEventListener?.("change", () => { evaluate(); draw(); });
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeave);
  window.addEventListener("blur", onPointerLeave);

  LV.background = { mount, unmount, setTheme };
})();
