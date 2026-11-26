/* =====================================================================
   Scroll storytelling (GSAP + ScrollTrigger + Lenis, from CDNs)

   Six sections, each with a different kind of motion:
     01 Journey   pinned: a path draws itself from Beginner → Placed,
                  a comet rides it, milestones light up, the side card morphs
     02 Code      pinned: a 3D terminal types code as you scroll, straightens
                  out, then shatters into particles (reversible)
     03 Gallery   pinned: vertical scroll moves category cards sideways;
                  cards tilt in 3D with a holographic shine
     04 Words     pinned: "Stop watching. Start building." zooms in, reveals
                  word by word, then splits apart
     05 Stats     big glowing numbers count up as they enter
     06 Launch    call to action with a particle burst behind the button

   API
     LV.renderStory()      -> HTML string (used by the home view)
     LV.story.mount(root)  -> sets up scroll animations (returns cleanup)
     LV.lenis              -> the Lenis smooth-scroll instance (or null)

   Without GSAP (offline), the sections render as normal static content.
   ===================================================================== */
(function () {
  const LV = (window.LV = window.LV || {});
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const HAS_GSAP = Boolean(gsap && ScrollTrigger);
  if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger);

  /* ---------------- smooth momentum scrolling (Lenis) ---------------- */
  LV.lenis = null;
  if (window.Lenis) {
    const lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    LV.lenis = lenis;
    if (HAS_GSAP) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }

  const esc = (s) => LV.esc(s);

  /* =================================================================
     Markup
     ================================================================= */
  const MILESTONES = [
    { title: "Beginner", icon: "🌱", text: "Pick one language and learn it properly: variables, loops, functions, and a lot of small programs." },
    { title: "Fundamentals", icon: "💻", text: "Build the base every interviewer checks: OOP, operating systems, DBMS and computer networks." },
    { title: "Problem solver", icon: "🧩", text: "Learn DSA by patterns, not by memorising. Arrays to graphs to dynamic programming." },
    { title: "Builder", icon: "🛠️", text: "Ship real projects, join hackathons, and put everything on GitHub with a good README." },
    { title: "Intern", icon: "🚀", text: "Turn projects into a sharp resume, get referrals, and learn how real teams work." },
    { title: "Placed", icon: "🎉", text: "Walk into interviews prepared, explain your thinking, and land the offer." },
  ];

  const CODE = [
    [["kw", "import"], ["", " { LearnVerse } "], ["kw", "from"], ["str", " \"./universe\""], ["", ";"]],
    [],
    [["kw", "const"], ["", " you = "], ["kw", "new"], ["fn", " Learner"], ["", "({ curiosity: "], ["num", "Infinity"], ["", " });"]],
    [],
    [["kw", "for"], ["", " ("], ["kw", "const"], ["", " topic "], ["kw", "of"], ["", " LearnVerse."], ["fn", "roadmap"], ["", "()) {"]],
    [["", "  you."], ["fn", "learn"], ["", "(topic.keyPoints);"]],
    [["", "  you."], ["fn", "practice"], ["", "(topic, { daily: "], ["kw", "true"], ["", " });"]],
    [["kw", "  if"], ["", " (you."], ["fn", "isStuck"], ["", "()) you."], ["fn", "watch"], ["", "(topic.videos);"]],
    [["", "}"]],
    [],
    [["kw", "await"], ["", " you."], ["fn", "build"], ["", "("], ["str", "\"something real\""], ["", ");"]],
    [["kw", "await"], ["", " you."], ["fn", "ship"], ["", "();"]],
    [],
    [["cm", "// ✓ 51 topics · 8 worlds · 1 you"]],
    [["fn", "console"], ["", "."], ["fn", "log"], ["", "("], ["str", "\"Hello, future engineer.\""], ["", ");"]],
  ];

  LV.renderStory = function () {
    const cats = LV.data.categories;
    const topics = cats.reduce((n, c) => n + c.topics.length, 0);
    const steps = cats.reduce((n, c) => n + c.topics.reduce((m, t) => m + t.roadmap.length, 0), 0);
    const channels = new Set(cats.flatMap((c) => c.topics.flatMap((t) => t.resources.map((r) => r.url)))).size;
    const ideas = cats.reduce((n, c) => n + c.topics.reduce((m, t) => m + (t.projects?.length || 0), 0), 0);

    return `
      <div class="story ${HAS_GSAP ? "is-animated" : "is-static"}">

        <!-- 01 Journey -->
        <section class="story-sec sj" aria-labelledby="sj-title">
          <div class="sj-pin">
            <header class="story-head">
              <span class="story-kicker">01 · Your journey</span>
              <h2 id="sj-title">From <em>Beginner</em> to <em>Placed</em>.</h2>
            </header>
            <div class="sj-stage">
              <svg class="sj-svg" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                <defs>
                  <linearGradient id="sjGrad" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stop-color="#a78bfa"/><stop offset="0.5" stop-color="#6366f1"/><stop offset="1" stop-color="#22d3ee"/>
                  </linearGradient>
                  <radialGradient id="sjComet"><stop offset="0" stop-color="#fff"/><stop offset="0.35" stop-color="#a5f3fc"/><stop offset="1" stop-color="rgba(34,211,238,0)"/></radialGradient>
                </defs>
                <path class="sj-track" d="M70 440 C 220 440, 230 250, 380 270 S 560 470, 700 330 S 880 90, 1010 150 S 1130 120, 1150 70" />
                <path class="sj-glow" d="M70 440 C 220 440, 230 250, 380 270 S 560 470, 700 330 S 880 90, 1010 150 S 1130 120, 1150 70" />
                <path class="sj-path" d="M70 440 C 220 440, 230 250, 380 270 S 560 470, 700 330 S 880 90, 1010 150 S 1130 120, 1150 70" />
                <g class="sj-nodes"></g>
                <circle class="sj-comet" r="22" fill="url(#sjComet)" cx="70" cy="440" />
              </svg>
              <ol class="sj-labels">
                ${MILESTONES.map((m, i) => `<li class="sj-label" data-i="${i}"><span class="sj-label-icon">${m.icon}</span><span>${esc(m.title)}</span></li>`).join("")}
              </ol>
            </div>
            <div class="sj-card" aria-live="polite">
              <span class="sj-step">01</span>
              <div>
                <h3 class="sj-card-title">${esc(MILESTONES[0].title)}</h3>
                <p class="sj-card-text">${esc(MILESTONES[0].text)}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 02 Code -->
        <section class="story-sec sc" aria-labelledby="sc-title">
          <div class="sc-pin">
            <header class="story-head sc-head">
              <span class="story-kicker">02 · Learn by building</span>
              <h2 id="sc-title">Code that writes itself.<br /><span class="sc-sub">Until you do.</span></h2>
            </header>
            <div class="sc-scene">
              <div class="terminal">
                <div class="term-bar"><i></i><i></i><i></i><span>learnverse — main.js</span></div>
                <pre class="term-body"><code class="term-code">${HAS_GSAP ? "" : codeHTML(Infinity)}</code><span class="term-caret"></span></pre>
              </div>
              <canvas class="sc-particles" aria-hidden="true"></canvas>
            </div>
          </div>
        </section>

        <!-- 03 Gallery -->
        <section class="story-sec sg" aria-labelledby="sg-title">
          <div class="sg-pin">
            <header class="story-head sg-head">
              <span class="story-kicker">03 · Eight worlds</span>
              <h2 id="sg-title">Pick your universe.</h2>
            </header>
            <div class="sg-track">
              ${cats.map((c, i) => `
                <div class="sg-slot">
                  <a class="card sg-card" href="${LV.router.href(c.id)}" data-key="cat:${esc(c.id)}" style="--accent:${esc(c.accent)}">
                    <span class="sg-holo" aria-hidden="true"></span>
                    <span class="sg-num">${String(i + 1).padStart(2, "0")}</span>
                    <span class="sg-icon" aria-hidden="true">${esc(c.icon)}</span>
                    <h3>${esc(c.name)}</h3>
                    <p>${esc(c.tagline)}</p>
                    <span class="sg-meta">${c.topics.length} topics <span aria-hidden="true">→</span></span>
                  </a>
                </div>`).join("")}
            </div>
            <div class="sg-progress" aria-hidden="true"><span></span></div>
          </div>
        </section>

        <!-- 04 Words -->
        <section class="story-sec sw" aria-label="Stop watching. Start building.">
          <div class="sw-pin">
            <div class="sw-text" aria-hidden="true">
              <p class="sw-line sw-a"><span class="sw-word">Stop</span> <span class="sw-word">watching.</span></p>
              <span class="sw-beam"></span>
              <p class="sw-line sw-b"><span class="sw-word">Start</span> <span class="sw-word sw-grad">building.</span></p>
            </div>
          </div>
        </section>

        <!-- 05 Stats -->
        <section class="story-sec ss" aria-labelledby="ss-title">
          <header class="story-head">
            <span class="story-kicker">05 · By the numbers</span>
            <h2 id="ss-title">Everything in one place.</h2>
          </header>
          <div class="ss-grid">
            ${[[topics, "Topics", "explained simply"], [steps, "Roadmap steps", "in the right order"], [channels, "YouTube channels", "hand-picked"], [ideas, "Project ideas", "ready for hackathons"]]
              .map(([n, label, sub], i) => `
                <div class="ss-stat" style="--i:${i}">
                  <span class="ss-num" data-to="${n}">${n}</span>
                  <span class="ss-label">${label}</span>
                  <span class="ss-sub">${sub}</span>
                </div>`).join("")}
          </div>
        </section>

        <!-- 06 Launch -->
        <section class="story-sec cta" aria-labelledby="cta-title">
          <canvas class="cta-canvas" aria-hidden="true"></canvas>
          <div class="cta-inner">
            <span class="story-kicker">06 · Launch</span>
            <h2 id="cta-title">Your universe of learning is ready.</h2>
            <p>Eight worlds, ${topics} topics and a roadmap for every one of them. Start anywhere.</p>
            <div class="btn-row cta-buttons">
              <button class="btn btn-primary cta-btn" type="button" data-scroll="categories">Start exploring <span aria-hidden="true">→</span></button>
              <button class="btn btn-ghost" type="button" data-action="surprise">Surprise me</button>
            </div>
          </div>
        </section>
      </div>`;
  };

  function codeHTML(limit) {
    let left = limit, out = "";
    for (const line of CODE) {
      if (left <= 0) break;
      for (const [cls, txt] of line) {
        if (left <= 0) break;
        const part = txt.slice(0, left);
        left -= part.length;
        out += cls ? `<span class="tk-${cls}">${esc(part)}</span>` : esc(part);
      }
      if (left > 0) { out += "\n"; left--; }
    }
    return out;
  }
  const CODE_LEN = CODE.reduce((n, line) => n + line.reduce((m, [, t]) => m + t.length, 0) + 1, 0);

  /* =================================================================
     Behaviour
     ================================================================= */
  function mount(root) {
    const story = root.querySelector(".story");
    if (!story || !HAS_GSAP) return () => {};
    const cleanups = [];
    const ctx = gsap.context(() => {
      journey(story.querySelector(".sj"), cleanups);
      code(story.querySelector(".sc"), cleanups);
      gallery(story.querySelector(".sg"));
      words(story.querySelector(".sw"));
      stats(story.querySelector(".ss"));
      launch(story.querySelector(".cta"), cleanups);
    }, story);
    // Layout can shift once fonts arrive
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { cleanups.forEach((fn) => fn()); ctx.revert(); };
  }

  /* ---------- 01 Journey ---------- */
  function journey(sec, cleanups) {
    const path = sec.querySelector(".sj-path");
    const glow = sec.querySelector(".sj-glow");
    const comet = sec.querySelector(".sj-comet");
    const nodesG = sec.querySelector(".sj-nodes");
    const labels = [...sec.querySelectorAll(".sj-label")];
    const svg = sec.querySelector(".sj-svg");
    const card = sec.querySelector(".sj-card");
    const stepEl = card.querySelector(".sj-step");
    const titleEl = card.querySelector(".sj-card-title");
    const textEl = card.querySelector(".sj-card-text");
    const len = path.getTotalLength();
    const stops = MILESTONES.map((_, i) => i / (MILESTONES.length - 1));

    // Milestone nodes + label positions along the path
    const NS = "http://www.w3.org/2000/svg";
    const nodes = stops.map((s, i) => {
      const p = path.getPointAtLength(len * s);
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "sj-node");
      g.setAttribute("transform", `translate(${p.x} ${p.y})`);
      g.innerHTML = `<circle class="sj-node-halo" r="26"/><circle class="sj-node-ring" r="13"/><circle class="sj-node-core" r="6"/>`;
      nodesG.appendChild(g);
      labels[i].style.setProperty("--x", `${(p.x / 1200) * 100}%`);
      labels[i].style.setProperty("--y", `${(p.y / 520) * 100}%`);
      labels[i].classList.toggle("is-below", i % 2 === 0);
      return g;
    });

    [path, glow].forEach((p) => { p.style.strokeDasharray = len; p.style.strokeDashoffset = len; });
    let current = -1;
    const setStep = (i) => {
      if (i === current) return;
      current = i;
      nodes.forEach((n, k) => n.classList.toggle("is-lit", k <= i));
      labels.forEach((l, k) => l.classList.toggle("is-lit", k <= i));
      gsap.timeline()
        .to(card, { opacity: 0, y: -14, duration: 0.18, ease: "power2.in" })
        .add(() => {
          stepEl.textContent = String(i + 1).padStart(2, "0");
          titleEl.textContent = MILESTONES[i].title;
          textEl.textContent = MILESTONES[i].text;
          card.classList.toggle("is-final", i === MILESTONES.length - 1);
        })
        .fromTo(card, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.32, ease: "power3.out" });
    };
    setStep(0);

    const state = { p: 0 };
    gsap.timeline({
      scrollTrigger: {
        trigger: sec, start: "top top", end: "+=260%", pin: sec.querySelector(".sj-pin"), scrub: 1,
      },
    })
      .fromTo(svg, { scale: 0.92, rotateX: 18, opacity: 0.6 }, { scale: 1, rotateX: 0, opacity: 1, duration: 0.15, ease: "none" }, 0)
      // the path finishes at 85% of the section, then holds on "Placed"
      .to(state, {
        p: 1, duration: 0.8, ease: "none",
        onUpdate: () => {
          const off = len * (1 - state.p);
          path.style.strokeDashoffset = off;
          glow.style.strokeDashoffset = off;
          const pt = path.getPointAtLength(len * state.p);
          comet.setAttribute("cx", pt.x);
          comet.setAttribute("cy", pt.y);
          let i = 0;
          stops.forEach((s, k) => { if (state.p >= s - 0.015) i = k; });
          setStep(i);
        },
      }, 0.05)
      .to({}, { duration: 0.15 }); // hold
  }

  /* ---------- 02 Code: typewriter terminal → particles ---------- */
  function code(sec, cleanups) {
    const term = sec.querySelector(".terminal");
    const codeEl = sec.querySelector(".term-code");
    const canvas = sec.querySelector(".sc-particles");
    const head = sec.querySelector(".sc-head");
    const ctx = canvas.getContext("2d");
    const colors = ["#c4b5fd", "#22d3ee", "#f472b6", "#fbbf24", "#a5f3fc", "#ffffff", "#818cf8"];
    let particles = [], W = 0, H = 0, dpr = 1, shown = -1;

    function setup() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // particles start on the terminal's surface (its un-rotated box)
      const tr = term.getBoundingClientRect();
      const ox = tr.left - r.left, oy = tr.top - r.top;
      const N = W < 700 ? 900 : 2200;
      particles = Array.from({ length: N }, () => {
        const x = ox + Math.random() * tr.width, y = oy + Math.random() * tr.height;
        const cx = ox + tr.width / 2, cy = oy + tr.height / 2;
        const a = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 1.2;
        const sp = 0.4 + Math.random() * 1.2;
        return { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.15, s: 1 + Math.random() * 2.4, c: colors[(Math.random() * colors.length) | 0], spin: Math.random() * 6.28 };
      });
    }
    let measured = false;
    function draw(k) {
      if (k <= 0) { measured = false; ctx.clearRect(0, 0, W, H); return; }
      // measure the terminal when it starts breaking apart (it's flat by then)
      if (!measured) { setup(); measured = true; }
      ctx.clearRect(0, 0, W, H);
      // the terminal shatters outward, then settles into a drifting cloud of code-coloured stardust
      const dist = Math.min(W, H) * 0.5;
      const e = 1 - Math.pow(1 - k, 3);
      ctx.globalCompositeOperation = "lighter";
      for (const p of particles) {
        const x = p.x + p.vx * dist * e + Math.sin(p.spin + k * 6) * 14 * k;
        const y = p.y + p.vy * dist * e + 90 * k * k;
        ctx.globalAlpha = (1 - 0.65 * Math.pow(k, 1.6)) * (k < 0.08 ? k / 0.08 : 1);
        ctx.fillStyle = p.c;
        ctx.fillRect(x, y, p.s, p.s);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    setup();
    const onResize = () => setup();
    window.addEventListener("resize", onResize);
    cleanups.push(() => window.removeEventListener("resize", onResize));

    const state = { typed: 0, burst: 0 };
    gsap.timeline({
      scrollTrigger: { trigger: sec, start: "top top", end: "+=320%", pin: sec.querySelector(".sc-pin"), scrub: 0.8, onRefresh: setup },
    })
      .fromTo(term, { rotateX: 32, rotateY: -24, rotateZ: 4, scale: 0.82, y: 60 }, { rotateX: 6, rotateY: -6, rotateZ: 0, scale: 1, y: 0, duration: 0.6, ease: "none" }, 0)
      .to(state, {
        typed: CODE_LEN, duration: 0.62, ease: "none",
        onUpdate: () => {
          const n = Math.round(state.typed);
          if (n !== shown) { shown = n; codeEl.innerHTML = codeHTML(n); }
        },
      }, 0.04)
      .to(term, { rotateX: 0, rotateY: 0, duration: 0.1, ease: "none" }, 0.62)
      .to(head, { opacity: 0, y: -40, duration: 0.15 }, 0.72)
      .to(term, { scale: 1.12, opacity: 0, duration: 0.14, ease: "power1.in" }, 0.74)
      .to(state, { burst: 1, duration: 0.26, ease: "none", onUpdate: () => draw(state.burst) }, 0.74);
  }

  /* ---------- 03 Horizontal gallery ---------- */
  function gallery(sec) {
    const track = sec.querySelector(".sg-track");
    const bar = sec.querySelector(".sg-progress span");
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
    gsap.timeline({
      scrollTrigger: {
        trigger: sec, start: "top top", end: () => `+=${distance() + window.innerHeight * 0.5}`,
        pin: sec.querySelector(".sg-pin"), scrub: 0.9, invalidateOnRefresh: true,
      },
    })
      .to(track, { x: () => -distance(), ease: "none", duration: 1 }, 0)
      .fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 }, 0)
      // animate the wrappers, so the card's own 3D tilt (fx.js) isn't overridden
      .fromTo(sec.querySelectorAll(".sg-slot"), { rotateY: -18, z: -120 }, { rotateY: 0, z: 0, stagger: 0.06, duration: 0.35, ease: "power2.out" }, 0);
  }

  /* ---------- 04 Giant words ---------- */
  function words(sec) {
    const text = sec.querySelector(".sw-text");
    const wordsEls = sec.querySelectorAll(".sw-word");
    const a = sec.querySelector(".sw-a"), b = sec.querySelector(".sw-b");
    const beam = sec.querySelector(".sw-beam");
    gsap.timeline({
      scrollTrigger: { trigger: sec, start: "top top", end: "+=240%", pin: sec.querySelector(".sw-pin"), scrub: 1 },
    })
      .fromTo(text, { scale: 3.2, opacity: 0.15 }, { scale: 1, opacity: 1, duration: 0.35, ease: "power2.out" }, 0)
      .fromTo(wordsEls, { opacity: 0, yPercent: 70, rotateX: -85 }, { opacity: 1, yPercent: 0, rotateX: 0, stagger: 0.09, duration: 0.2, ease: "power3.out" }, 0.08)
      .fromTo(beam, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.2, ease: "power2.inOut" }, 0.55)
      .to(a, { yPercent: -60, xPercent: -6, duration: 0.25, ease: "power2.inOut" }, 0.55)
      .to(b, { yPercent: 60, xPercent: 6, duration: 0.25, ease: "power2.inOut" }, 0.55)
      .to(sec.querySelector(".sw-grad"), { scale: 1.08, duration: 0.2 }, 0.62)
      .to(text, { opacity: 0, scale: 0.92, duration: 0.15 }, 0.88);
  }

  /* ---------- 05 Stats ---------- */
  function stats(sec) {
    const items = sec.querySelectorAll(".ss-stat");
    const nums = sec.querySelectorAll(".ss-num");
    nums.forEach((n) => (n.textContent = "0"));
    gsap.fromTo(items, { y: 80, opacity: 0, scale: 0.9 }, {
      y: 0, opacity: 1, scale: 1, stagger: 0.12, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: sec, start: "top 70%", once: true },
    });
    ScrollTrigger.create({
      trigger: sec, start: "top 65%", once: true,
      onEnter: () => nums.forEach((n, i) => {
        const o = { v: 0 };
        gsap.to(o, {
          v: Number(n.dataset.to), duration: 2.2, delay: i * 0.12, ease: "expo.out",
          onUpdate: () => (n.textContent = Math.round(o.v)),
          onComplete: () => n.classList.add("is-done"),
        });
      }),
    });
    // Background grid drifts at its own speed
    gsap.fromTo(sec, { "--grid-y": "0px" }, { "--grid-y": "160px", ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
  }

  /* ---------- 06 Launch: particle burst behind the button ---------- */
  function launch(sec, cleanups) {
    const canvas = sec.querySelector(".cta-canvas");
    const btn = sec.querySelector(".cta-btn");
    const ctx = canvas.getContext("2d");
    const colors = ["#a78bfa", "#22d3ee", "#f472b6", "#ffffff", "#818cf8", "#fbbf24"];
    let W = 0, H = 0, dpr = 1, parts = [], running = false, raf = 0, last = 0, cx = 0, cy = 0, emitAcc = 0;

    function size() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const b = btn.getBoundingClientRect();
      cx = b.left + b.width / 2 - r.left;
      cy = b.top + b.height / 2 - r.top;
    }
    function burst(n, power) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = (0.3 + Math.random()) * power;
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 1.2 + Math.random() * 1.4, s: 1 + Math.random() * 2.6, c: colors[(Math.random() * colors.length) | 0] });
      }
    }
    function frame(now) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      // gentle constant emission: orbiting sparks
      emitAcc += dt * 40;
      while (emitAcc > 1) { emitAcc--; burst(1, 90); }
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      parts = parts.filter((p) => (p.life += dt) < p.max);
      for (const p of parts) {
        p.vx *= 1 - dt * 0.9;
        p.vy *= 1 - dt * 0.9;
        p.vy += 12 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const t = p.life / p.max;
        ctx.globalAlpha = (1 - t) * (t < 0.1 ? t * 10 : 1);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s * (1 - t * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    const start = () => { if (running) return; size(); running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    ScrollTrigger.create({
      trigger: sec, start: "top 85%", end: "bottom top",
      onToggle: (self) => (self.isActive ? start() : stop()),
      onEnter: () => { start(); burst(260, 620); },
      onEnterBack: () => { start(); burst(140, 480); },
    });
    gsap.fromTo(sec.querySelectorAll(".cta-inner > *"), { y: 50, opacity: 0 }, {
      y: 0, opacity: 1, stagger: 0.1, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: sec, start: "top 70%", once: true },
    });
    const onHover = () => burst(50, 360);
    const onDown = () => burst(220, 760);
    btn.addEventListener("pointerenter", onHover);
    btn.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", size);
    cleanups.push(() => { stop(); btn.removeEventListener("pointerenter", onHover); btn.removeEventListener("pointerdown", onDown); window.removeEventListener("resize", size); });
  }

  LV.story = { mount, hasGsap: HAS_GSAP };
})();
