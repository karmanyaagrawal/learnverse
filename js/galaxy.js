/* =====================================================================
   LearnVerse 3D galaxy (Three.js r147, classic scripts from a CDN)

   Scene
     - spiral galaxy: ~240k GPU-animated particles (differential rotation,
       cursor force-field swirl, depth fog), nebula clouds, glowing core,
       12k background stars
     - one planet per category: procedural surface, fresnel rim, atmosphere
       glow, optional rings, orbit line, floating HTML label + holo card
     - headline "Learn anything. Build everything." built from ~20k particles
       that assemble on load, placed exactly over the (invisible) HTML <h1>
     - post-processing: Unreal bloom + a final pass with zoom-blur warp,
       chromatic aberration, soft tone mapping, vignette and film grain
   Camera
     - very slow auto-orbit, heavily damped mouse drift, rises on scroll
     - clicking a planet: cinematic flight (FOV narrows, warp blur, bloom
       surge, flash) then the category page opens; coming back flies out
   Performance
     - everything moves in shaders (no per-particle JS work per frame)
     - pauses when the hero is off-screen or the tab is hidden
     - adaptive quality: drops pixel ratio / particle count if < 50 fps

   API
     LV.galaxy.available()                         -> boolean
     LV.galaxy.mount({ stage, layer, headline, onPlanet })
     LV.galaxy.unmount()
     LV.galaxy.stats                               -> { fps, level, particles }
   ===================================================================== */
(function () {
  const LV = (window.LV = window.LV || {});
  const THREE = window.THREE;

  function webglOK() {
    try {
      const c = document.createElement("canvas");
      return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch { return false; }
  }
  const AVAILABLE = Boolean(THREE && THREE.EffectComposer && THREE.RenderPass && THREE.ShaderPass && THREE.UnrealBloomPass && webglOK());
  if (!AVAILABLE) {
    LV.galaxy = { available: () => false };
    return;
  }

  /* ---------------- settings ("cinematic") ---------------- */
  const CFG = {
    galaxyCount: 240000,
    coreCount: 40000,
    nebulaCount: 900,
    starCount: 12000,
    radius: 24,
    arms: 5,
    spin: 0.95,
    randomness: 0.45,
    randomPow: 2.6,
    rotSpeed: 0.035,            // galaxy rotation (slow)
    bloom: { strength: 1.3, radius: 0.75, threshold: 0.16 },
    exposure: 1.05,
    camDistance: 32,
    camHeight: 14,
    lookHeight: 4.5,            // aim above the core so the galaxy sits low and the headline floats over dark space
    autoOrbit: 0.008,           // rad/s
    driftLag: 1.8,              // seconds: higher = slower, smoother camera
    flight: 2.8,                // seconds to fly to a planet
    flightBack: 2.4,
    textDistance: 14,
  };

  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const damp = (lag, dt) => 1 - Math.exp(-dt / lag);

  /* ---------------- shared GLSL ---------------- */
  const NOISE_GLSL = `
    float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float noise(vec3 x){
      vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1.0,0.0,0.0)), f.x), mix(hash(i + vec3(0.0,1.0,0.0)), hash(i + vec3(1.0,1.0,0.0)), f.x), f.y),
                 mix(mix(hash(i + vec3(0.0,0.0,1.0)), hash(i + vec3(1.0,0.0,1.0)), f.x), mix(hash(i + vec3(0.0,1.0,1.0)), hash(i + vec3(1.0,1.0,1.0)), f.x), f.y), f.z);
    }
    float fbm(vec3 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
  `;

  const POINTS_VERT = `
    uniform float uTime, uSize, uPixelRatio, uRotSpeed, uMouseStrength, uFogNear, uFogFar, uTwinkle;
    uniform vec3 uMouse;
    attribute float aSize;
    attribute float aSeed;
    attribute vec3 aColor;
    varying vec3 vColor;
    varying float vAlpha;
    void main(){
      vec3 p = position;
      // differential rotation: the inner galaxy turns faster
      float r = length(p.xz);
      float ang = atan(p.z, p.x) - uTime * uRotSpeed * (1.8 / (1.0 + r * 0.12));
      p.x = cos(ang) * r; p.z = sin(ang) * r;
      // cursor force field: particles swirl around and away from the cursor
      vec2 d = p.xz - uMouse.xz;
      float dist = length(d);
      float f = (1.0 - smoothstep(0.0, 6.0, dist)) * uMouseStrength;
      if (f > 0.0) {
        float a = f * 1.7;
        float c = cos(a), s = sin(a);
        d = vec2(c * d.x - s * d.y, s * d.x + c * d.y) * (1.0 + f * 0.85);
        p.xz = uMouse.xz + d;
        p.y += f * 1.1 * sin(aSeed * 6.2831 + uTime * 1.6);
      }
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float tw = 1.0 - uTwinkle + uTwinkle * (0.5 + 0.5 * sin(uTime * (0.6 + aSeed * 2.4) + aSeed * 40.0));
      float ps = uSize * aSize * uPixelRatio / -mv.z * tw;
      float fog = smoothstep(uFogNear, uFogFar, -mv.z);
      vColor = aColor;
      vAlpha = (1.0 - fog * 0.92) * clamp(ps, 0.0, 1.0);
      gl_PointSize = max(ps, 1.0);
    }
  `;
  const POINTS_FRAG = `
    uniform float uIntensity, uSoftness;
    varying vec3 vColor;
    varying float vAlpha;
    void main(){
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float a = pow(1.0 - d * 2.0, uSoftness);
      gl_FragColor = vec4(vColor * uIntensity, a * vAlpha);
    }
  `;

  /* ---------------- state ---------------- */
  let renderer, composer, bloomPass, gradePass, scene, camera;
  let galaxy, nebula, stars, coreSprites = [];
  let planets = [];
  let text = null;
  let built = false;
  let stage = null, layer = null, headlineEl = null, holo = null, onPlanet = null;
  let running = false, raf = 0, last = 0, time = 0;
  let visible = true, io = null, ro = null, resizeTimer = 0;
  let hovered = -1, uiHover = -1;
  let flight = null;
  let lastVisited = null;   // category we flew into (fly back out on return)
  let quality = { level: 0, pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5) };
  const perf = { frames: 0, acc: 0, fps: 60 };
  const pointer = { x: 0, y: 0, nx: 0, ny: 0, overScene: false, active: false, strength: 0 };
  const drift = { x: 0, y: 0 };
  const camState = { pos: new THREE.Vector3(), look: new THREE.Vector3(0, -1, 0), fov: 50 };
  const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const galaxyPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  /* ---------------- textures ---------------- */
  function glowTexture(stops) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, col]) => grad.addColorStop(o, col));
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  /* ---------------- galaxy ---------------- */
  function pointsMaterial(u) {
    return new THREE.ShaderMaterial({
      vertexShader: POINTS_VERT,
      fragmentShader: POINTS_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }, uSize: { value: u.size }, uPixelRatio: { value: quality.pixelRatio },
        uRotSpeed: { value: u.rot ?? CFG.rotSpeed }, uMouse: { value: new THREE.Vector3(999, 0, 999) },
        uMouseStrength: { value: 0 }, uFogNear: { value: u.fogNear ?? 26 }, uFogFar: { value: u.fogFar ?? 62 },
        uTwinkle: { value: u.twinkle ?? 0.35 }, uIntensity: { value: u.intensity }, uSoftness: { value: u.softness ?? 2.2 },
      },
    });
  }

  function buildGalaxy() {
    const N = CFG.galaxyCount + CFG.coreCount;
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N), seed = new Float32Array(N);
    const inner = new THREE.Color("#ffe8c7"), mid = new THREE.Color("#a78bfa"), outer = new THREE.Color("#38bdf8"), pink = new THREE.Color("#f472b6");
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      let x, y, z, t;
      if (i < CFG.galaxyCount) {
        const r = Math.pow(Math.random(), 1.2) * CFG.radius + 0.6;
        const branch = ((i % CFG.arms) / CFG.arms) * TAU;
        const spin = r * CFG.spin * 0.25;
        const spread = CFG.randomness * r;
        const rx = Math.pow(Math.random(), CFG.randomPow) * (Math.random() < 0.5 ? 1 : -1) * spread;
        const ry = Math.pow(Math.random(), CFG.randomPow) * (Math.random() < 0.5 ? 1 : -1) * spread * 0.32 * (1.2 - r / CFG.radius);
        const rz = Math.pow(Math.random(), CFG.randomPow) * (Math.random() < 0.5 ? 1 : -1) * spread;
        x = Math.cos(branch + spin) * r + rx;
        y = ry;
        z = Math.sin(branch + spin) * r + rz;
        t = r / CFG.radius;
        if (t < 0.45) c.copy(inner).lerp(mid, t / 0.45); else c.copy(mid).lerp(outer, (t - 0.45) / 0.55);
        if (Math.random() < 0.06) c.lerp(pink, 0.6);
        const fall = 1.15 - t * 0.55;
        c.multiplyScalar(fall);
        size[i] = Math.random() < 0.012 ? rand(2.6, 4.2) : rand(0.5, 1.5);
      } else {
        // bright central bulge
        const r = Math.pow(Math.random(), 2.2) * 4.2;
        const th = Math.random() * TAU, ph = Math.acos(2 * Math.random() - 1);
        x = r * Math.sin(ph) * Math.cos(th);
        y = r * Math.cos(ph) * 0.45;
        z = r * Math.sin(ph) * Math.sin(th);
        c.copy(inner).lerp(mid, Math.random() * 0.25).multiplyScalar(0.8);
        size[i] = rand(0.5, 1.4);
      }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      seed[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), CFG.radius * 1.4);
    galaxy = new THREE.Points(geo, pointsMaterial({ size: 34, intensity: 0.62 }));
    scene.add(galaxy);

    // Nebula clouds: few large, very soft points along the arms
    const M = CFG.nebulaCount;
    const np = new Float32Array(M * 3), nc = new Float32Array(M * 3), ns = new Float32Array(M), nseed = new Float32Array(M);
    const neb = [new THREE.Color("#7c3aed"), new THREE.Color("#2563eb"), new THREE.Color("#db2777"), new THREE.Color("#0891b2")];
    for (let i = 0; i < M; i++) {
      const r = Math.pow(Math.random(), 0.9) * CFG.radius * 0.95 + 1.5;
      const branch = ((i % CFG.arms) / CFG.arms) * TAU + r * CFG.spin * 0.25;
      np[i * 3] = Math.cos(branch) * r + rand(-2, 2);
      np[i * 3 + 1] = rand(-0.6, 0.6);
      np[i * 3 + 2] = Math.sin(branch) * r + rand(-2, 2);
      c.copy(neb[i % neb.length]);
      nc[i * 3] = c.r; nc[i * 3 + 1] = c.g; nc[i * 3 + 2] = c.b;
      ns[i] = rand(60, 150);
      nseed[i] = Math.random();
    }
    const ngeo = new THREE.BufferGeometry();
    ngeo.setAttribute("position", new THREE.BufferAttribute(np, 3));
    ngeo.setAttribute("aColor", new THREE.BufferAttribute(nc, 3));
    ngeo.setAttribute("aSize", new THREE.BufferAttribute(ns, 1));
    ngeo.setAttribute("aSeed", new THREE.BufferAttribute(nseed, 1));
    ngeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), CFG.radius * 1.4);
    nebula = new THREE.Points(ngeo, pointsMaterial({ size: 34, intensity: 0.03, softness: 1.4, twinkle: 0 }));
    scene.add(nebula);

    // Background stars on a distant shell
    const S = CFG.starCount;
    const sp = new Float32Array(S * 3), sc = new Float32Array(S * 3), ss = new Float32Array(S), sseed = new Float32Array(S);
    for (let i = 0; i < S; i++) {
      const r = rand(120, 260), th = Math.random() * TAU, ph = Math.acos(2 * Math.random() - 1);
      sp[i * 3] = r * Math.sin(ph) * Math.cos(th);
      sp[i * 3 + 1] = r * Math.cos(ph);
      sp[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      c.set(Math.random() < 0.7 ? "#ffffff" : Math.random() < 0.5 ? "#bfdbfe" : "#e9d5ff");
      sc[i * 3] = c.r; sc[i * 3 + 1] = c.g; sc[i * 3 + 2] = c.b;
      ss[i] = Math.random() < 0.02 ? rand(3, 5) : rand(0.8, 2);
      sseed[i] = Math.random();
    }
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    sgeo.setAttribute("aColor", new THREE.BufferAttribute(sc, 3));
    sgeo.setAttribute("aSize", new THREE.BufferAttribute(ss, 1));
    sgeo.setAttribute("aSeed", new THREE.BufferAttribute(sseed, 1));
    sgeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 300);
    stars = new THREE.Points(sgeo, pointsMaterial({ size: 260, intensity: 0.85, rot: 0.002, fogNear: 1000, fogFar: 2000, twinkle: 0.6 }));
    scene.add(stars);

    // Glowing core
    const warm = glowTexture([[0, "rgba(255,244,224,1)"], [0.15, "rgba(255,214,170,0.75)"], [0.45, "rgba(167,139,250,0.18)"], [1, "rgba(0,0,0,0)"]]);
    const halo = glowTexture([[0, "rgba(139,92,246,0.55)"], [0.4, "rgba(56,189,248,0.12)"], [1, "rgba(0,0,0,0)"]]);
    [[warm, 10, 0.7], [halo, 34, 0.3]].forEach(([map, s, o]) => {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o }));
      sprite.scale.setScalar(s);
      coreSprites.push(sprite);
      scene.add(sprite);
    });
  }

  /* ---------------- planets ---------------- */
  const PLANET_VERT = `
    varying vec3 vLocal; varying vec3 vWorld; varying vec3 vNormalW;
    void main(){
      vLocal = position;
      vec4 w = modelMatrix * vec4(position, 1.0);
      vWorld = w.xyz;
      vNormalW = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * w;
    }
  `;
  const PLANET_FRAG = `
    uniform vec3 uColor, uColor2, uFogColor;
    uniform float uTime, uHover, uSeed;
    varying vec3 vLocal; varying vec3 vWorld; varying vec3 vNormalW;
    ${NOISE_GLSL}
    void main(){
      vec3 N = normalize(vNormalW);
      float n = fbm(vLocal * 2.4 + vec3(uSeed * 7.0, uTime * 0.04, 0.0));
      float bands = sin(vLocal.y * (7.0 + uSeed * 6.0) + n * 5.0) * 0.5 + 0.5;
      vec3 base = mix(uColor * 0.55, mix(uColor, uColor2, n), bands * 0.6 + n * 0.4);
      vec3 L = normalize(-vWorld);                 // lit by the galaxy core
      float diff = max(dot(N, L), 0.0) * 0.75 + 0.4;  // generous ambient so the face toward the camera reads as a sphere
      vec3 V = normalize(cameraPosition - vWorld);
      float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
      float pulse = 0.6 + 0.4 * sin(uTime * 5.0);
      vec3 col = base * diff * 0.85 + uColor * fres * (0.7 + uHover * 1.2) + uColor * uHover * 0.2 * pulse;
      float fog = smoothstep(30.0, 70.0, length(vWorld - cameraPosition));
      gl_FragColor = vec4(mix(col, uFogColor, fog * 0.85), 1.0);
    }
  `;
  const ATMO_VERT = `
    varying vec3 vN;
    void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `;
  const ATMO_FRAG = `
    uniform vec3 uColor; uniform float uHover, uTime;
    varying vec3 vN;
    void main(){
      float i = pow(max(0.62 - dot(vN, vec3(0.0, 0.0, 1.0)), 0.0), 4.0);
      float pulse = 1.0 + uHover * (0.9 + 0.5 * sin(uTime * 5.0));
      gl_FragColor = vec4(uColor * i * 2.4 * pulse, 1.0);
    }
  `;
  const RING_VERT = `
    varying float vR;
    void main(){ vR = length(position.xy); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `;
  const RING_FRAG = `
    uniform vec3 uColor; uniform float uInner, uOuter, uHover;
    varying float vR;
    void main(){
      float t = (vR - uInner) / (uOuter - uInner);
      float bands = 0.55 + 0.45 * sin(t * 48.0) * sin(t * 13.0 + 1.3);
      float edge = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.82, t);
      float a = edge * bands * (0.45 + uHover * 0.35);
      gl_FragColor = vec4(mix(uColor, vec3(1.0), 0.35) * a, a);
    }
  `;

  function buildPlanets() {
    const cats = LV.data.categories;
    const ringed = new Set(["ai", "core-cs", "hackathons", "careers"]);
    planets = cats.map((cat, i) => {
      const color = new THREE.Color(cat.accent);
      const color2 = color.clone().offsetHSL(0.08, 0.1, 0.18);
      const radius = 0.62 + Math.min(1, cat.topics.length / 12) * 0.55;
      const orbit = 8.2 + i * 1.8;
      const group = new THREE.Group();

      const surfaceMat = new THREE.ShaderMaterial({
        vertexShader: PLANET_VERT, fragmentShader: PLANET_FRAG,
        uniforms: {
          uColor: { value: color }, uColor2: { value: color2 }, uFogColor: { value: new THREE.Color("#02030a") },
          uTime: { value: 0 }, uHover: { value: 0 }, uSeed: { value: Math.random() },
        },
      });
      const surface = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), surfaceMat);
      group.add(surface);

      const atmoMat = new THREE.ShaderMaterial({
        vertexShader: ATMO_VERT, fragmentShader: ATMO_FRAG,
        uniforms: { uColor: { value: color }, uHover: { value: 0 }, uTime: { value: 0 } },
        side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
      });
      const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.18, 48, 32), atmoMat);
      group.add(atmo);

      let ring = null;
      if (ringed.has(cat.id)) {
        const inner = 1.5, outer = 2.45;
        ring = new THREE.Mesh(
          new THREE.RingGeometry(inner, outer, 160, 1),
          new THREE.ShaderMaterial({
            vertexShader: RING_VERT, fragmentShader: RING_FRAG,
            uniforms: { uColor: { value: color }, uInner: { value: inner }, uOuter: { value: outer }, uHover: { value: 0 } },
            side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
          }));
        ring.rotation.x = Math.PI / 2 - 0.45 + rand(-0.15, 0.15);
        ring.rotation.y = rand(-0.4, 0.4);
        group.add(ring);
      }
      group.scale.setScalar(radius);
      scene.add(group);

      // Faint orbit path
      const incline = (i % 3 - 1) * 0.05;
      const pts = [];
      for (let k = 0; k <= 256; k++) {
        const a = (k / 256) * TAU;
        pts.push(new THREE.Vector3(Math.cos(a) * orbit, Math.sin(a) * orbit * incline, Math.sin(a) * orbit));
      }
      const orbitLine = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false }));
      scene.add(orbitLine);

      return {
        cat, index: i, group, surface, atmo, ring, orbitLine, radius, orbit, incline,
        speed: 0.05 * Math.pow(10 / orbit, 1.2),
        phase: i * 2.399,                        // golden-angle spread
        hover: 0,
        world: new THREE.Vector3(),
        label: null,
      };
    });
  }

  function placePlanet(p) {
    const a = p.phase + time * p.speed;
    p.world.set(Math.cos(a) * p.orbit, Math.sin(a) * p.orbit * p.incline + Math.sin(time * 0.4 + p.index) * 0.25, Math.sin(a) * p.orbit);
    p.group.position.copy(p.world);
    p.surface.rotation.y += 0.0025;
    const s = p.radius * (1 + 0.38 * p.hover + 0.05 * Math.sin(time * 4.5) * p.hover);
    p.group.scale.setScalar(s);
    p.surface.material.uniforms.uTime.value = time;
    p.surface.material.uniforms.uHover.value = p.hover;
    p.atmo.material.uniforms.uTime.value = time;
    p.atmo.material.uniforms.uHover.value = p.hover;
    if (p.ring) p.ring.material.uniforms.uHover.value = p.hover;
    p.orbitLine.material.opacity = 0.13 + p.hover * 0.3;
  }

  /* ---------------- headline from particles ---------------- */
  const TEXT_VERT = `
    uniform float uTime, uStart, uOpacity, uPixelRatio, uMouseStrength;
    uniform vec2 uMouse;
    attribute vec3 aStart;
    attribute float aDelay;
    attribute float aSize;
    attribute vec3 aColor;
    varying vec3 vColor;
    varying float vAlpha;
    void main(){
      float t = clamp((uTime - uStart - aDelay) / 1.7, 0.0, 1.0);
      float e = 1.0 - pow(1.0 - t, 3.0);
      vec3 p = mix(aStart, position, e);
      // swirl in around the final position
      float sw = (1.0 - e) * 2.6;
      vec2 off = p.xy - position.xy;
      p.xy = position.xy + vec2(cos(sw) * off.x - sin(sw) * off.y, sin(sw) * off.x + cos(sw) * off.y);
      // gentle idle float once assembled
      p.z += sin(uTime * 1.2 + position.x * 0.7 + aDelay * 9.0) * 0.035 * e;
      // cursor repels the letters
      vec2 d = p.xy - uMouse;
      float dist = length(d);
      float f = (1.0 - smoothstep(0.0, 1.5, dist)) * uMouseStrength * e;
      p.xy += (d / max(dist, 0.001)) * f * 0.45;
      p.z += f * 0.5;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = aSize * uPixelRatio * (${CFG.textDistance.toFixed(1)} / -mv.z);
      vColor = aColor * (1.0 + (1.0 - e) * 2.0);
      vAlpha = uOpacity * (0.15 + 0.85 * e);
    }
  `;
  const TEXT_FRAG = `
    varying vec3 vColor;
    varying float vAlpha;
    void main(){
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float a = smoothstep(0.5, 0.1, d);
      gl_FragColor = vec4(vColor, a * vAlpha);
    }
  `;

  function buildHeadline() {
    if (text) { camera.remove(text.points); text.points.geometry.dispose(); text = null; }
    if (!headlineEl || !stage) return;
    const hero = stage.getBoundingClientRect();
    const lines = [...headlineEl.querySelectorAll(".hl-line")];
    if (!lines.length || !hero.width) return;

    const box = headlineEl.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(headlineEl).fontSize) || 80;
    const W = Math.ceil(box.width), H = Math.ceil(box.height);
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 ${fs}px Inter, system-ui, -apple-system, "Segoe UI", sans-serif`;
    if ("letterSpacing" in g) g.letterSpacing = `${(-0.045 * fs).toFixed(1)}px`;
    const lineBoxes = lines.map((l) => l.getBoundingClientRect());
    lineBoxes.forEach((r, i) => g.fillText(lines[i].textContent.trim(), r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top));

    const data = g.getImageData(0, 0, W, H).data;
    const step = Math.max(1.4, fs / 52);
    const halfH = CFG.textDistance * Math.tan(THREE.MathUtils.degToRad(50 / 2));
    const halfW = halfH * (hero.width / hero.height);
    const target = [], start = [], delay = [], sizes = [], colors = [];
    const lavender = new THREE.Color("#ece8ff"), violet = new THREE.Color("#a78bfa"), cyan = new THREE.Color("#22d3ee");
    const split = lineBoxes.length > 1 ? (lineBoxes[0].bottom + lineBoxes[1].top) / 2 - box.top : H;
    const c = new THREE.Color();
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        const xi = Math.floor(x), yi = Math.floor(y);
        if (data[(yi * W + xi) * 4 + 3] < 140) continue;
        const sx = box.left - hero.left + x, sy = box.top - hero.top + y;
        const ndcX = (sx / hero.width) * 2 - 1, ndcY = -(sy / hero.height) * 2 + 1;
        target.push(ndcX * halfW, ndcY * halfH, -CFG.textDistance);
        // start somewhere deep in the galaxy behind the text
        const a = Math.random() * TAU, rr = rand(4, 22);
        start.push(Math.cos(a) * rr, Math.sin(a) * rr * 0.6, -CFG.textDistance - rand(6, 30));
        delay.push((x / W) * 0.9 + Math.random() * 0.35);
        sizes.push(step * rand(1.2, 1.55));
        if (y < split) c.copy(lavender).multiplyScalar(1.1);
        else c.copy(violet).lerp(cyan, x / W).multiplyScalar(1.3);
        colors.push(c.r, c.g, c.b);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(target, 3));
    geo.setAttribute("aStart", new THREE.Float32BufferAttribute(start, 3));
    geo.setAttribute("aDelay", new THREE.Float32BufferAttribute(delay, 1));
    geo.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
    geo.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -CFG.textDistance), 60);
    const mat = new THREE.ShaderMaterial({
      vertexShader: TEXT_VERT, fragmentShader: TEXT_FRAG,
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: time }, uStart: { value: 1e9 }, uOpacity: { value: 1 }, uPixelRatio: { value: quality.pixelRatio },
        uMouse: { value: new THREE.Vector2(999, 999) }, uMouseStrength: { value: 0 },
      },
    });
    const points = new THREE.Points(geo, mat);
    points.renderOrder = 10;
    camera.add(points);
    text = { points, mat, halfW, halfH, count: target.length / 3 };
  }

  function assembleHeadline(delaySeconds = 0) {
    if (!text) return;
    LV.introDone.then(() => { if (text) text.mat.uniforms.uStart.value = time + delaySeconds; });
  }

  /* ---------------- renderer & post ---------------- */
  const GRADE_SHADER = {
    uniforms: {
      tDiffuse: { value: null }, uWarp: { value: 0 }, uTime: { value: 0 },
      uExposure: { value: CFG.exposure }, uCenter: { value: new THREE.Vector2(0.5, 0.5) }, uTonemap: { value: 1 },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uWarp, uTime, uExposure, uTonemap; uniform vec2 uCenter;
      varying vec2 vUv;
      float rnd(vec2 c){ return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 dir = vUv - uCenter;
        vec3 col;
        if (uWarp > 0.001) {
          vec3 acc = vec3(0.0); float tot = 0.0;
          for (int i = 0; i < 16; i++) {
            float t = float(i) / 15.0;
            float w = 1.0 - t * 0.6;
            vec2 uv = uCenter + dir * (1.0 - uWarp * 0.24 * t);
            acc.r += texture2D(tDiffuse, uv + dir * uWarp * 0.014).r * w;
            acc.g += texture2D(tDiffuse, uv).g * w;
            acc.b += texture2D(tDiffuse, uv - dir * uWarp * 0.014).b * w;
            tot += w;
          }
          col = acc / tot;
        } else {
          col = texture2D(tDiffuse, vUv).rgb;
        }
        if (uTonemap > 0.5) col = vec3(1.0) - exp(-col * uExposure);   // soft filmic roll-off (HDR only)
        float vig = smoothstep(1.2, 0.35, length(dir * vec2(1.0, 0.85)));
        col *= mix(0.5, 1.0, vig);
        col += (rnd(vUv * vec2(1711.0, 977.0) + fract(uTime)) - 0.5) * 0.02; // film grain
        gl_FragColor = vec4(col, 1.0);
      }`,
  };

  function build() {
    if (built) return;
    built = true;
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(quality.pixelRatio);
    renderer.setClearColor(0x02030a, 1);
    renderer.domElement.className = "galaxy-canvas";

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 800);
    scene.add(camera); // headline particles live in camera space
    homePose(0, camState.pos, camState.look);
    camera.position.copy(camState.pos);
    camera.lookAt(camState.look);

    buildGalaxy();
    buildPlanets();

    // HDR buffers (half float) so bright cores aren't clipped before tone mapping
    const hdr = renderer.capabilities.isWebGL2 && (renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float"));
    const target = new THREE.WebGLRenderTarget(960, 540, { type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType });
    composer = new THREE.EffectComposer(renderer, target);
    GRADE_SHADER.uniforms.uTonemap.value = hdr ? 1 : 0;
    composer.addPass(new THREE.RenderPass(scene, camera));
    bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(960, 540), CFG.bloom.strength, CFG.bloom.radius, CFG.bloom.threshold);
    composer.addPass(bloomPass);
    gradePass = new THREE.ShaderPass(GRADE_SHADER);
    composer.addPass(gradePass);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", evaluate);
  }

  function resize() {
    if (!stage) return;
    const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(quality.pixelRatio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio?.(quality.pixelRatio);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    [galaxy, nebula, stars].forEach((p) => (p.material.uniforms.uPixelRatio.value = quality.pixelRatio));
    const wasAssembled = Boolean(text && text.mat.uniforms.uStart.value < time);
    const opacity = text ? text.mat.uniforms.uOpacity.value : 1;
    buildHeadline();
    if (text && wasAssembled) text.mat.uniforms.uStart.value = -100; // already assembled: stay assembled
    if (text) text.mat.uniforms.uOpacity.value = opacity;
  }

  /* ---------------- adaptive quality ---------------- */
  let adaptFrom = 0;
  function adapt(dt) {
    // ignore the first seconds (shader compilation, intro) so they don't trigger a downgrade
    if (time - adaptFrom < 3 || document.documentElement.classList.contains("intro-active")) { perf.frames = 0; perf.acc = 0; return; }
    perf.frames++;
    perf.acc += dt;
    if (perf.acc < 1.5) return;
    perf.fps = Math.round(perf.frames / perf.acc);
    perf.frames = 0;
    perf.acc = 0;
    LV.galaxy.stats = { fps: perf.fps, level: quality.level, particles: galaxy.geometry.drawRange.count === Infinity ? galaxy.geometry.attributes.position.count : galaxy.geometry.drawRange.count };
    if (perf.fps >= 50 || quality.level >= 3 || flight) return;
    quality.level++;
    if (quality.level === 1) quality.pixelRatio = 1;
    if (quality.level === 2) galaxy.geometry.setDrawRange(0, Math.floor(galaxy.geometry.attributes.position.count * 0.6));
    if (quality.level === 3) { quality.pixelRatio = 0.8; nebula.visible = false; }
    resize();
  }

  /* ---------------- camera ---------------- */
  function homePose(t, outPos, outLook) {
    const scroll = Math.min(1.5, window.scrollY / Math.max(1, window.innerHeight));
    const flat = Math.sqrt(CFG.camDistance ** 2 - CFG.camHeight ** 2);
    const az = 0.35 + t * CFG.autoOrbit + drift.x * 0.16;
    outPos.set(Math.sin(az) * flat, CFG.camHeight + drift.y * 1.8 + scroll * 6, Math.cos(az) * flat);
    outLook.set(drift.x * 0.8, CFG.lookHeight - scroll * 2.5 + drift.y * 0.4, 0);
  }

  function flyTo(index) {
    if (flight || !planets[index]) return;
    const p = planets[index];
    flight = {
      dir: "in", p, t0: time,
      fromPos: camera.position.clone(), fromLook: camState.look.clone(), fromFov: camera.fov,
      flashed: false,
    };
    lastVisited = p.cat.id;
    hideHolo();
    setFlying(true);
    LV.sound?.whoosh();
  }

  // The hero UI and labels fade away while the camera flies
  function setFlying(on) {
    stage?.closest(".hero")?.classList.toggle("is-flying", on);
  }

  function flyBack(catId) {
    const p = planets.find((x) => x.cat.id === catId);
    if (!p) return false;
    placePlanet(p);
    const endPos = new THREE.Vector3(), endLook = new THREE.Vector3();
    homePose(time, endPos, endLook);
    const closePos = closeUpPose(p, endPos);
    camera.position.copy(closePos);
    camState.look.copy(p.world);
    camera.fov = 30;
    flight = { dir: "out", p, t0: time };
    setFlying(true);
    if (text) text.mat.uniforms.uOpacity.value = 0;
    return true;
  }

  function closeUpPose(p, from) {
    const away = tmpV2.copy(from).sub(p.world).setY(0).normalize();
    const r = p.radius * 1.38;
    return new THREE.Vector3().copy(p.world).addScaledVector(away, r * 4.4).add(new THREE.Vector3(0, r * 1.1, 0));
  }

  function updateCamera(dt) {
    const k = damp(CFG.driftLag, dt);
    drift.x += ((pointer.active ? pointer.nx : 0) - drift.x) * k;
    drift.y += ((pointer.active ? pointer.ny : 0) - drift.y) * k;

    if (!flight) {
      homePose(time, tmpV, tmpV2);
      camera.position.lerp(tmpV, damp(0.9, dt));
      camState.look.lerp(tmpV2, damp(0.9, dt));
      camera.fov += (50 - camera.fov) * damp(0.6, dt);
      gradePass.uniforms.uWarp.value *= 1 - damp(0.25, dt);
      bloomPass.strength += (CFG.bloom.strength - bloomPass.strength) * damp(0.5, dt);
    } else if (flight.dir === "in") {
      const t = Math.min(1, (time - flight.t0) / CFG.flight);
      const e = easeInOutCubic(t);
      const end = closeUpPose(flight.p, flight.fromPos);
      camera.position.lerpVectors(flight.fromPos, end, e);
      camera.position.y += Math.sin(Math.PI * e) * 2.5;                 // a gentle arc
      camState.look.lerpVectors(flight.fromLook, flight.p.world, easeOutCubic(Math.min(1, t * 1.5)));
      camera.fov = flight.fromFov + (30 - flight.fromFov) * e;
      gradePass.uniforms.uWarp.value = Math.pow(Math.sin(Math.PI * Math.min(1, e * 1.1)), 1.4) * 0.9 + e * e * 0.4;
      bloomPass.strength = CFG.bloom.strength + e * 0.7;
      if (text) text.mat.uniforms.uOpacity.value = Math.max(0, 1 - e * 2.5);
      if (t > 0.8 && !flight.flashed) { flight.flashed = true; flash(flight.p.cat.accent); }
      if (t >= 1) {
        const cat = flight.p.cat.id;
        flight = null;
        onPlanet?.(cat);
      }
    } else {
      const t = Math.min(1, (time - flight.t0) / CFG.flightBack);
      const e = easeInOutCubic(t);
      homePose(time, tmpV, tmpV2);
      const start = closeUpPose(flight.p, tmpV);
      camera.position.lerpVectors(start, tmpV, e);
      camera.position.y += Math.sin(Math.PI * e) * 2.0;
      camState.look.lerpVectors(flight.p.world, tmpV2, easeInOutCubic(Math.min(1, t * 1.2)));
      camera.fov = 30 + 20 * e;
      gradePass.uniforms.uWarp.value = Math.pow(1 - e, 2) * 0.8;
      bloomPass.strength = CFG.bloom.strength + (1 - e) * 0.5;
      if (t >= 1) {
        flight = null;
        setFlying(false);
        if (text) { text.mat.uniforms.uOpacity.value = 1; assembleHeadline(0); }
      }
    }
    camera.lookAt(camState.look);
    camera.updateProjectionMatrix();
  }

  function flash(accent) {
    const el = document.createElement("div");
    el.className = "warp-flash";
    el.style.setProperty("--accent", accent);
    document.body.appendChild(el);
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: (CFG.flight * 0.2) * 1000, easing: "ease-in", fill: "forwards" });
    // fade out after the category page has rendered underneath
    const out = () => setTimeout(() => {
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 750, easing: "ease-out", fill: "forwards" })
        .finished.then(() => el.remove(), () => el.remove());
    }, 120);
    window.addEventListener("hashchange", out, { once: true });
    setTimeout(() => { if (el.isConnected) out(); }, 4000); // safety
  }

  /* ---------------- pointer, hover, labels, holo card ---------------- */
  function onPointerMove(e) {
    if (!running) return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.nx = e.clientX / window.innerWidth - 0.5;
    pointer.ny = -(e.clientY / window.innerHeight - 0.5);
    pointer.active = e.pointerType === "mouse";
    pointer.overScene = e.target === renderer.domElement;
  }

  function sceneHit() {
    if (!pointer.overScene || flight) return -1;
    const r = stage.getBoundingClientRect();
    const ndc = new THREE.Vector2(((pointer.x - r.left) / r.width) * 2 - 1, -((pointer.y - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    let best = -1, bestD = Infinity;
    planets.forEach((p, i) => {
      const s = p.group.scale.x * 1.35;
      const oc = tmpV.copy(raycaster.ray.origin).sub(p.world);
      const b = oc.dot(raycaster.ray.direction);
      const c = oc.lengthSq() - s * s;
      const disc = b * b - c;
      if (disc < 0) return;
      const d = -b - Math.sqrt(disc);
      if (d > 0 && d < bestD) { bestD = d; best = i; }
    });
    // mouse point on the galaxy plane for the force field
    if (raycaster.ray.intersectPlane(galaxyPlane, tmpV2)) {
      [galaxy, nebula].forEach((g) => g.material.uniforms.uMouse.value.copy(tmpV2));
    }
    if (text) text.mat.uniforms.uMouse.value.set(ndc.x * text.halfW, ndc.y * text.halfH);
    return best;
  }

  function buildLabels() {
    layer.innerHTML = "";
    planets.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "planet-label";
      b.style.setProperty("--accent", p.cat.accent);
      b.dataset.cat = p.cat.id;
      b.setAttribute("aria-label", `Open ${p.cat.name}: ${p.cat.topics.length} topics`);
      b.innerHTML = `<span class="pl-dot" aria-hidden="true"></span><span>${LV.esc(p.cat.short)}</span>`;
      b.addEventListener("click", () => flyTo(p.index));
      b.addEventListener("pointerenter", () => { uiHover = p.index; });
      b.addEventListener("pointerleave", () => { if (uiHover === p.index) uiHover = -1; });
      b.addEventListener("focus", () => { uiHover = p.index; });
      b.addEventListener("blur", () => { if (uiHover === p.index) uiHover = -1; });
      layer.appendChild(b);
      p.label = b;
    });
    holo = document.createElement("div");
    holo.className = "holo-card";
    holo.setAttribute("role", "status");
    holo.setAttribute("aria-live", "polite");
    holo.innerHTML = `<span class="holo-corner tl"></span><span class="holo-corner br"></span><div class="holo-body"></div>`;
    // The card lives above the hero UI (labels stay below it)
    (layer.closest(".hero") || layer).appendChild(holo);
  }

  let holoFor = -1;
  function showHolo(p) {
    if (holoFor !== p.index) {
      holoFor = p.index;
      const done = LV.progress.count(p.cat);
      const total = p.cat.topics.length;
      holo.style.setProperty("--accent", p.cat.accent);
      holo.querySelector(".holo-body").innerHTML = `
        <div class="holo-tag">◇ Category ${String(p.index + 1).padStart(2, "0")}</div>
        <div class="holo-head"><span class="holo-icon">${LV.esc(p.cat.icon)}</span><strong>${LV.esc(p.cat.name)}</strong></div>
        <div class="holo-stats"><span><b>${total}</b> topics</span><span><b>${done}</b> learned</span></div>
        <div class="holo-meter"><span style="transform:scaleX(${total ? done / total : 0})"></span></div>
        <p>${LV.esc(p.cat.tagline)}</p>
        <div class="holo-cta">Click to explore →</div>`;
      holo.classList.remove("is-on");
      void holo.offsetWidth;
    }
    holo.classList.add("is-on");
  }
  function hideHolo() { holo?.classList.remove("is-on"); holoFor = -1; }

  function updateOverlay() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const active = uiHover >= 0 ? uiHover : hovered;
    planets.forEach((p) => {
      tmpV.copy(p.world).project(camera);
      const behind = tmpV.z > 1;
      const x = (tmpV.x * 0.5 + 0.5) * w, y = (-tmpV.y * 0.5 + 0.5) * h;
      // screen-space radius
      tmpV2.copy(p.world).addScaledVector(camera.up, p.group.scale.x * 1.4).project(camera);
      const rpx = Math.abs((-tmpV2.y * 0.5 + 0.5) * h - y);
      p.screen = { x, y, r: rpx };
      if (!p.label) return;
      const dist = camera.position.distanceTo(p.world);
      const op = behind || flight ? 0 : Math.max(0.35, Math.min(1, 1.6 - dist / 40));
      const s = p.index === active ? 1.12 : 1;
      p.label.style.opacity = op.toFixed(2);
      p.label.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - rpx - 14).toFixed(1)}px, 0) translate(-50%, -100%) scale(${s})`;
      p.label.classList.toggle("is-hot", p.index === active);
    });
    if (active >= 0 && !flight) {
      const p = planets[active];
      showHolo(p);
      const cw = 270, ch = 190;
      let x = p.screen.x + p.screen.r + 28, y = p.screen.y - ch / 2;
      if (x + cw > w - 16) x = p.screen.x - p.screen.r - 28 - cw;
      y = Math.max(80, Math.min(h - ch - 16, y));
      holo.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    } else hideHolo();
  }

  function onCanvasClick() {
    if (hovered >= 0 && !flight) flyTo(hovered);
  }

  /* ---------------- frame ---------------- */
  let prevHover = -1;
  function update(dt) {
    time += dt;
    const hit = sceneHit();
    hovered = hit;
    const active = uiHover >= 0 ? uiHover : hovered;
    if (active !== prevHover) {
      if (active >= 0) LV.sound?.hover(active);
      prevHover = active;
    }
    renderer.domElement.toggleAttribute("data-hot", hovered >= 0);

    pointer.strength += ((pointer.active && pointer.overScene && !flight ? 1 : 0) - pointer.strength) * damp(0.35, dt);
    [galaxy, nebula, stars].forEach((g) => {
      g.material.uniforms.uTime.value = time;
    });
    galaxy.material.uniforms.uMouseStrength.value = pointer.strength;
    nebula.material.uniforms.uMouseStrength.value = pointer.strength * 0.6;
    if (text) {
      text.mat.uniforms.uTime.value = time;
      text.mat.uniforms.uMouseStrength.value = pointer.active && !flight ? 1 : 0;
      text.mat.uniforms.uPixelRatio.value = quality.pixelRatio;
    }
    coreSprites.forEach((s, i) => s.material.rotation = time * (i ? -0.01 : 0.02));

    planets.forEach((p, i) => {
      const target = i === active && !flight ? 1 : flight && flight.p === p ? 1 : 0;
      p.hover += (target - p.hover) * damp(0.18, dt);
      placePlanet(p);
    });

    updateCamera(dt);
    gradePass.uniforms.uTime.value = time;
    updateOverlay();
  }

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    update(dt);
    composer.render(dt);
    adapt(dt);
  }

  function evaluate() {
    const should = Boolean(stage) && visible && !document.hidden;
    if (should && !running) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (!should && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  }

  /* ---------------- public API ---------------- */
  function mount(opts) {
    build();
    unmount();
    stage = opts.stage;
    layer = opts.layer;
    headlineEl = opts.headline;
    onPlanet = opts.onPlanet;
    stage.appendChild(renderer.domElement);
    renderer.domElement.addEventListener("click", onCanvasClick);
    buildLabels();
    resize();

    const returning = lastVisited;
    lastVisited = null;
    if (!(returning && flyBack(returning))) {
      homePose(time, camState.pos, camState.look);
      camera.position.copy(camState.pos);
      camera.fov = 50;
      assembleHeadline(0.15);
    }
    adaptFrom = time;

    io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; evaluate(); });
    io.observe(stage);
    ro = new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 120); });
    ro.observe(stage);
    // If the web font wasn't ready yet, rebuild the headline shape once it is
    if (document.fonts && document.fonts.status !== "loaded") {
      const mountedStage = stage;
      document.fonts.ready.then(() => { if (stage === mountedStage) resize(); });
    }
    visible = true;
    evaluate();
  }

  function unmount() {
    running = false;
    cancelAnimationFrame(raf);
    io?.disconnect();
    ro?.disconnect();
    io = ro = null;
    if (renderer) {
      renderer.domElement.removeEventListener("click", onCanvasClick);
      renderer.domElement.remove();
    }
    if (flight && flight.dir === "out") flight = null;
    hovered = uiHover = prevHover = -1;
    planets.forEach((p) => (p.label = null));
    stage = layer = headlineEl = holo = null;
  }

  LV.galaxy = { available: () => true, mount, unmount, stats: { fps: 0, level: 0, particles: 0 }, config: CFG };
})();
