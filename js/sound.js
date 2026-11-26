/* =====================================================================
   Ambient soundtrack + sound effects, synthesised with the Web Audio API
   (no audio files). Off by default; the navbar button turns it on.

     LV.sound.toggle()   on/off (needs a click, browsers block autoplay)
     LV.sound.hover(i)   soft chime, pitch per planet
     LV.sound.whoosh()   flight whoosh + low boom
     LV.sound.tick()     tiny click for buttons
   ===================================================================== */
(function () {
  const LV = (window.LV = window.LV || {});
  const AC = window.AudioContext || window.webkitAudioContext;

  let ctx = null, master = null, sfx = null, reverb = null, ambientOn = false;
  let enabled = false, suspendTimer = 0;

  function noiseBuffer(seconds = 2) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function impulse(seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }

  function init() {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    reverb = ctx.createConvolver();
    reverb.buffer = impulse(3.6, 2.4);
    const wet = ctx.createGain();
    wet.gain.value = 0.6;
    reverb.connect(wet).connect(master);

    sfx = ctx.createGain();
    sfx.gain.value = 0.9;
    sfx.connect(master);
    sfx.connect(reverb);
  }

  // Soft space hum: detuned low drones through a slowly sweeping filter, plus airy noise
  function startAmbient() {
    if (ambientOn) return;
    ambientOn = true;
    const bus = ctx.createGain();
    bus.gain.value = 1;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    lp.Q.value = 0.8;
    lp.connect(bus);
    bus.connect(master);
    bus.connect(reverb);

    [[55, "sine", 0.22], [55.4, "sine", 0.12], [82.41, "sine", 0.1], [110.2, "triangle", 0.04], [164.8, "sine", 0.025]].forEach(([f, type, g]) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      const og = ctx.createGain();
      og.gain.value = g;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.04 + Math.random() * 0.07;
      const lg = ctx.createGain();
      lg.gain.value = g * 0.45;
      lfo.connect(lg).connect(og.gain);
      o.connect(og).connect(lp);
      o.start();
      lfo.start();
    });
    const sweep = ctx.createOscillator();
    sweep.frequency.value = 0.025;
    const sg = ctx.createGain();
    sg.gain.value = 220;
    sweep.connect(sg).connect(lp.frequency);
    sweep.start();

    const air = ctx.createBufferSource();
    air.buffer = noiseBuffer(3);
    air.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900;
    bp.Q.value = 0.35;
    const ag = ctx.createGain();
    ag.gain.value = 0.016;
    air.connect(bp).connect(ag).connect(bus);
    air.start();
  }

  function tone(freq, vol, dur, type = "sine") {
    if (!enabled || !ctx) return;
    const t = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(sfx);
    [1, 2.005].forEach((m, i) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = freq * m;
      const og = ctx.createGain();
      og.gain.value = i ? 0.25 : 1;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  const NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25]; // C major pentatonic-ish

  function setButton() {
    const btn = document.getElementById("sound-toggle");
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(enabled));
    btn.setAttribute("aria-label", enabled ? "Turn sound off" : "Turn ambient sound on");
    btn.title = enabled ? "Sound on" : "Sound off";
    btn.classList.toggle("is-on", enabled);
    btn.innerHTML = enabled
      ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>`
      : `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>`;
  }

  const api = {
    get enabled() { return enabled; },
    toggle() {
      if (!AC) return false;
      if (!ctx) init();
      enabled = !enabled;
      clearTimeout(suspendTimer);
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      if (enabled) {
        ctx.resume();
        startAmbient();
        master.gain.linearRampToValueAtTime(0.34, t + 2.5);
        tone(523.25, 0.05, 1.2);
      } else {
        master.gain.linearRampToValueAtTime(0, t + 0.8);
        suspendTimer = setTimeout(() => { if (!enabled) ctx.suspend(); }, 1000);
      }
      setButton();
      return enabled;
    },
    hover(i) { tone(NOTES[i % NOTES.length], 0.06, 1.1); },
    tick() { tone(1318.5, 0.018, 0.12); },
    whoosh() {
      if (!enabled || !ctx) return;
      const t = ctx.currentTime;
      const n = ctx.createBufferSource();
      n.buffer = noiseBuffer(2.5);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(180, t);
      bp.frequency.exponentialRampToValueAtTime(2600, t + 1.9);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.32, t + 1.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      n.connect(bp).connect(g).connect(sfx);
      n.start(t);
      n.stop(t + 2.7);
      // low boom on arrival
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(90, t + 2.2);
      o.frequency.exponentialRampToValueAtTime(38, t + 3.6);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, t);
      og.gain.setValueAtTime(0.0001, t + 2.2);
      og.gain.exponentialRampToValueAtTime(0.28, t + 2.3);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 3.8);
      o.connect(og).connect(sfx);
      o.start(t);
      o.stop(t + 3.9);
    },
  };
  LV.sound = api;

  document.addEventListener("DOMContentLoaded", setButton);
  if (document.readyState !== "loading") setButton();
  document.addEventListener("click", (e) => {
    if (e.target.closest("#sound-toggle")) api.toggle();
  });
  // Subtle tick on button presses when sound is on
  document.addEventListener("pointerdown", (e) => {
    if (enabled && e.target.closest?.(".btn, .pill, .filter, .icon-btn:not(#sound-toggle), .planet-label")) api.tick();
  });
})();
