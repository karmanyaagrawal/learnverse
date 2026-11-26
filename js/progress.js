/* =====================================================================
   Learning progress, saved in localStorage.
     LV.progress.isLearned(catId, topicId) -> boolean
     LV.progress.toggle(catId, topicId)    -> new state (boolean)
     LV.progress.count(category)           -> number of learned topics
   Stored as { "dsa/trees": <timestamp>, ... } under "learnverse-progress".
   ===================================================================== */
(function () {
  const LV = (window.LV = window.LV || {});
  const KEY = "learnverse-progress";
  const key = (c, t) => `${c}/${t}`;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  }
  let state = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
  }

  LV.progress = {
    isLearned: (c, t) => Boolean(state[key(c, t)]),
    toggle(c, t) {
      if (state[key(c, t)]) delete state[key(c, t)];
      else state[key(c, t)] = Date.now();
      LV.progress.saved = save();
      return Boolean(state[key(c, t)]);
    },
    count: (category) => category.topics.filter((t) => state[key(category.id, t.id)]).length,
    saved: true,
  };

  /* ---------- Roadmap step ticks: { "dsa-90-days:3-1": <timestamp>, ... } ---------- */
  const RKEY = "learnverse-roadmaps";
  const loadR = () => { try { return JSON.parse(localStorage.getItem(RKEY)) || {}; } catch { return {}; } };
  let rstate = loadR();
  const saveR = () => { try { localStorage.setItem(RKEY, JSON.stringify(rstate)); return true; } catch { return false; } };
  const rkey = (rid, phase, step) => `${rid}:${phase}-${step}`;

  LV.roadmapProgress = {
    isDone: (rid, phase, step) => Boolean(rstate[rkey(rid, phase, step)]),
    toggle(rid, phase, step) {
      const k = rkey(rid, phase, step);
      if (rstate[k]) delete rstate[k]; else rstate[k] = Date.now();
      LV.roadmapProgress.saved = saveR();
      return Boolean(rstate[k]);
    },
    // { done, total } for a whole roadmap, or for one phase when `phase` is given
    count(roadmap, phase) {
      const phases = phase === undefined ? roadmap.phases.map((p, i) => [p, i]) : [[roadmap.phases[phase], phase]];
      let done = 0, total = 0;
      phases.forEach(([p, i]) => p.steps.forEach((_, j) => { total++; if (rstate[rkey(roadmap.id, i, j)]) done++; }));
      return { done, total };
    },
    reset(rid) {
      Object.keys(rstate).forEach((k) => { if (k.startsWith(rid + ":")) delete rstate[k]; });
      LV.roadmapProgress.saved = saveR();
    },
    saved: true,
  };

  // Keep several open tabs in sync
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) state = load();
    if (e.key === RKEY) rstate = loadR();
  });
})();
