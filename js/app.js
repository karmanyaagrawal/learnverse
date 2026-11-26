/* =====================================================================
   LearnVerse app: boots the router and wires up page behaviour.
   Sections: helpers · theme · nav · links & transitions · reveal ·
             search · surprise · segmented control · home · category ·
             topic (tabs, learned, ideas modal) · routing
   ===================================================================== */
(function () {
  const LV = window.LV;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = LV.esc;
  const app = $("#app");
  const THEME_KEY = "learnverse-theme";
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches && !window.LV_FORCE_MOTION; // FORCE_MOTION override
  const smooth = () => (reduceMotion() ? "auto" : "smooth");

  try { history.scrollRestoration = "manual"; } catch {}

  let revealObserver = null;
  let pendingScroll = null;
  let cleanups = [];
  let currentHash = null;
  const scrollMemory = {};
  let navByClick = false;
  let transitionSource = null;
  const homeState = { cat: "all", query: "" }; // restored when you come back home
  const expandLog = {};                         // page -> { from, key } for reversing card expansions

  /* ---------------- helpers ---------------- */
  function toast(message) {
    let el = $(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove("show"), 2400);
  }
  LV.toast = toast; // shared with play.js

  // Clipboard with a fallback for browsers that block the async API (e.g. some file:// pages)
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch {}
      ta.remove();
      return ok;
    }
  }

  // Brief "pressed" feedback on a button (used for copy / learned / surprise)
  function pulse(el, cls = "is-pulsing") {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /* ---------------- theme toggle ---------------- */
  const themeBtn = $("#theme-toggle");
  const currentTheme = () => document.documentElement.dataset.theme || "dark";
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const dark = theme === "dark";
    themeBtn.innerHTML = dark
      ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`
      : `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>`;
    themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    LV.background.setTheme(theme);
  }
  themeBtn.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    applyTheme(next);
  });
  applyTheme(currentTheme());

  /* ---------------- navbar ---------------- */
  const nav = $(".nav");
  const onNavScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 12);
  window.addEventListener("scroll", onNavScroll, { passive: true });
  onNavScroll();

  function setActiveNav(view) {
    const section = view === "roadmap" ? "roadmaps" : view;
    $$(".nav-link[data-nav]").forEach((a) => a.classList.toggle("is-active", a.dataset.nav === section));
  }

  /* ---------------- links, scroll targets & transitions ---------------- */
  // All scrolling goes through Lenis when it's loaded, so its momentum target stays in sync
  function scrollToY(y, animate = true) {
    if (LV.lenis) LV.lenis.scrollTo(y, { immediate: !animate || reduceMotion(), force: true, duration: 1.4 });
    else window.scrollTo({ top: y, behavior: animate ? smooth() : "auto" });
  }
  // Pop-ups freeze the page behind them (Lenis has to be paused too)
  function lockScroll(on) {
    document.body.classList.toggle("modal-open", on);
    if (on) LV.lenis?.stop(); else LV.lenis?.start();
  }
  function jumpTo(y) {
    window.scrollTo(0, y);
    LV.lenis?.scrollTo(y, { immediate: true, force: true });
  }
  function scrollToId(id) {
    const el = document.getElementById(id);
    if (!el) return;
    scrollToY(el.getBoundingClientRect().top + window.scrollY - 84);
  }

  const normHash = (h) => (h || "").replace(/^#\/?/, "").replace(/\/$/, "");

  document.addEventListener("click", (e) => {
    // In-page scroll buttons (data-scroll="id")
    const scrollBtn = e.target.closest("[data-scroll]");
    if (scrollBtn) {
      e.preventDefault();
      const id = scrollBtn.dataset.scroll;
      if (document.getElementById(id)) scrollToId(id);
      else { pendingScroll = id; navByClick = true; LV.router.go(); }
      return;
    }

    // Internal route links
    const a = e.target.closest('a[href^="#/"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (normHash(a.getAttribute("href")) === normHash(location.hash)) {
      // Same page: no dead click, scroll to top instead
      e.preventDefault();
      scrollToY(0);
      return;
    }
    navByClick = true;
    transitionSource = a;
  });

  /* ---------------- reveal on scroll ---------------- */
  function resetReveal() {
    revealObserver?.disconnect();
    revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
  }
  function setupReveal(root) {
    $$(".reveal:not(.is-visible)", root).forEach((el) => revealObserver.observe(el));
  }

  /* ---------------- search ---------------- */
  const index = LV.data.categories.flatMap((c) =>
    c.topics.map((t) => ({
      c, t,
      title: t.title.toLowerCase(),
      text: [
        t.title, t.summary, c.name, c.short, t.level, ...t.keyPoints,
        ...(t.projects || []).flatMap((p) => [p.title, p.domain, ...p.techStack]),
        // new content is searchable too: subtopics, interview questions, practice problems
        ...(t.subtopics || []).map((s) => s.title),
        ...(t.qa || []).map((x) => x.q),
        ...(t.problems || []).map((p) => p.title),
      ].join(" ").toLowerCase(),
    })));

  function searchTopics(query, limit = 8) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const words = q.split(/\s+/);
    return index
      .filter((e) => words.every((w) => e.text.includes(w)))
      .map((e) => ({ ...e, score: e.title.startsWith(q) ? 0 : e.title.includes(q) ? 1 : e.title.split(/\W+/).some((w) => w.startsWith(words[0])) ? 2 : 3 }))
      .sort((a, b) => a.score - b.score)
      .slice(0, limit);
  }

  function highlight(text, query) {
    const q = query.trim();
    const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + `<mark>${esc(text.slice(i, i + q.length))}</mark>` + esc(text.slice(i + q.length));
  }

  /* attachSearch: live dropdown for any search input.
     opts.onQuery(q)   called on every keystroke (home uses it to filter the grid)
     opts.onShowAll()  adds a "See all results" row (home)
     opts.onPick()     called after a topic is chosen (modal closes itself) */
  function attachSearch(input, opts = {}) {
    const list = document.getElementById(input.getAttribute("aria-controls"));
    const MAX = opts.onShowAll ? 5 : 8;
    let results = [], total = 0, active = -1;
    const options = () => $$(".search-option:not(.is-leaving)", list);

    const close = () => {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      active = -1;
    };
    const setActive = (i) => {
      active = i;
      options().forEach((li, n) => li.setAttribute("aria-selected", String(n === i)));
      const el = options()[i];
      if (el) { input.setAttribute("aria-activedescendant", el.id); el.scrollIntoView({ block: "nearest" }); }
    };

    const render = () => {
      const q = input.value;
      const all = searchTopics(q, Infinity);
      total = all.length;
      results = all.slice(0, MAX);
      opts.onQuery?.(q);
      if (!q.trim()) return close();
      const wasHidden = list.hidden;
      if (wasHidden) list.innerHTML = ""; // opening fresh: let every row animate in
      LV.fx.morph(list, results.length
        ? results.map((r, i) => `
            <li class="search-option" role="option" id="${list.id}-${i}" aria-selected="false" data-i="${i}" data-key="opt:${esc(r.c.id)}/${esc(r.t.id)}" style="--accent:${esc(r.c.accent)}">
              <span class="so-icon" aria-hidden="true">${esc(r.c.icon)}</span>
              <span class="so-text"><span class="so-title">${highlight(r.t.title, q)}</span>
                <span class="so-meta">${esc(r.c.short)} · ${esc(r.t.level)}${LV.progress.isLearned(r.c.id, r.t.id) ? " · ✓ Learned" : ""}</span></span>
              <span class="so-arrow" aria-hidden="true">↵</span>
            </li>`).join("") +
          (opts.onShowAll && total > 0
            ? `<li class="search-option search-all" role="option" id="${list.id}-all" aria-selected="false" data-i="all" data-key="opt:all">
                 <span class="so-text"><span class="so-title">See all ${total} result${total === 1 ? "" : "s"} below</span></span>
                 <span class="so-arrow" aria-hidden="true">↓</span></li>`
            : "")
        : `<li class="search-empty" role="presentation" data-key="opt:empty">No topics match “${esc(q.trim())}”. Try another word.</li>`);
      list.hidden = false;
      if (wasHidden && !LV.fx.reduce() && list.animate) {
        $$(":scope > li", list).forEach((li, i) => li.animate(
          [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }],
          { duration: 260, delay: i * 30, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }));
      }
      input.setAttribute("aria-expanded", "true");
      if (results.length) setActive(0);
    };

    const pick = (i) => {
      if (i === "all") { close(); input.blur(); opts.onShowAll?.(); return; }
      const r = results[i];
      if (!r) return;
      close();
      input.value = "";
      opts.onQuery?.("");
      input.blur();
      opts.onPick?.();
      navByClick = true;
      LV.router.go(r.c.id, r.t.id);
    };

    input.addEventListener("input", render);
    input.addEventListener("focus", () => input.value.trim() && render());
    input.addEventListener("blur", () => setTimeout(close, 150));
    input.addEventListener("keydown", (e) => {
      const n = options().length;
      if (e.key === "ArrowDown" && n) { e.preventDefault(); setActive((active + 1) % n); }
      else if (e.key === "ArrowUp" && n) { e.preventDefault(); setActive((active - 1 + n) % n); }
      else if (e.key === "Enter") {
        e.preventDefault();
        const el = options()[active < 0 ? 0 : active];
        if (el) pick(el.dataset.i === "all" ? "all" : Number(el.dataset.i));
      } else if (e.key === "Escape") {
        if (!list.hidden) { e.stopPropagation(); close(); }
        else if (input.value) { input.value = ""; opts.onQuery?.(""); }
        else { input.blur(); opts.onPick?.(); }
      }
    });
    list.addEventListener("mousedown", (e) => e.preventDefault()); // keep focus so the click lands
    list.addEventListener("click", (e) => {
      const li = e.target.closest(".search-option");
      if (li) pick(li.dataset.i === "all" ? "all" : Number(li.dataset.i));
    });
    return { clear() { input.value = ""; close(); opts.onQuery?.(""); } };
  }

  // Search modal (used when the hero search isn't on screen)
  const modal = $("#search-modal");
  $(".modal-panel", modal).innerHTML = LV.searchBox("modal-search");
  const modalInput = $("#modal-search");
  let lastFocus = null;
  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    lockScroll(true);
    requestAnimationFrame(() => modalInput.focus());
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    modalInput.value = "";
    lockScroll(false);
    lastFocus?.focus?.({ preventScroll: true });
  }
  attachSearch(modalInput, { onPick: closeModal });
  modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  function openSearch() {
    const hero = $("#hero-search");
    if (hero && hero.getBoundingClientRect().bottom > 80) hero.focus();
    else openModal();
  }
  $("#nav-search").addEventListener("click", openSearch);

  // "/" focuses search from anywhere (unless already typing)
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    const el = document.activeElement;
    if (el?.tagName === "INPUT" || el?.tagName === "TEXTAREA" || el?.isContentEditable || $("dialog[open]")) return;
    e.preventDefault();
    openSearch();
  });

  /* ---------------- surprise me ---------------- */
  function surprise(scopeId, btn) {
    const cats = scopeId ? LV.data.categories.filter((c) => c.id === scopeId) : LV.data.categories;
    const all = cats.flatMap((c) => c.topics.map((t) => ({ c, t })));
    const here = normHash(location.hash).split("/").slice(0, 2).join("/");
    const notHere = all.filter((x) => `${x.c.id}/${x.t.id}` !== here);
    const fresh = notHere.filter((x) => !LV.progress.isLearned(x.c.id, x.t.id));
    const pool = fresh.length ? fresh : notHere.length ? notHere : all;
    const pickOne = pool[Math.floor(Math.random() * pool.length)];
    if ($(".slot")) return; // already spinning
    pulse(btn, "is-rolling");
    if (!fresh.length) toast("You've learned everything here! Picking a topic to revisit.");
    // Slot machine: topic cards shuffle, then the landed card expands into the topic page
    LV.fx.slot({
      items: all,
      pick: pickOne,
      onLand: (landedCard) => {
        navByClick = true;
        transitionSource = landedCard;
        LV.router.go(pickOne.c.id, pickOne.t.id);
      },
    });
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === "surprise") surprise(btn.dataset.scope, btn);
    else if (action === "open-search") openSearch();
  });

  /* ---------------- segmented control (pills & tabs) ---------------- */
  function segmented(track, { onSelect, attr }) {
    const indicator = $(".pill-indicator", track);
    const items = $$(".pill", track);
    const selected = () => items.find((p) => p.getAttribute("aria-selected") === "true") || items[0];
    // The highlight slides with transforms only: jump to the final size, then
    // animate from the old position/size back to identity (FLIP), with a slight
    // stretch in the middle so it feels liquid.
    let fromX = null, fromW = null;
    const move = (pill, animate = true) => {
      if (!pill || !pill.offsetWidth) return;
      const x = pill.offsetLeft, w = pill.offsetWidth;
      indicator.style.width = `${w}px`;
      indicator.style.transform = `translateX(${x}px)`;
      if (animate && fromW && (fromX !== x || fromW !== w) && indicator.animate && !reduceMotion()) {
        const midX = (fromX + x) / 2;
        const stretch = (Math.abs(x - fromX) * 0.35 + (fromW + w) / 2) / w;
        indicator.animate([
          { transform: `translateX(${fromX}px) scaleX(${fromW / w})` },
          { transform: `translateX(${midX}px) scaleX(${stretch})`, offset: 0.45 },
          { transform: `translateX(${x}px) scaleX(1)` },
        ], { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      }
      fromX = x;
      fromW = w;
    };
    const select = (pill, { focus = false, silent = false } = {}) => {
      items.forEach((p) => {
        const on = p === pill;
        p.setAttribute("aria-selected", String(on));
        p.tabIndex = on ? 0 : -1;
      });
      move(pill);
      if (focus) pill.focus();
      // keep the chosen pill visible inside a scrolling bar (without scrolling the page)
      const bar = track.parentElement;
      const left = pill.offsetLeft - (bar.clientWidth - pill.offsetWidth) / 2;
      bar.scrollTo({ left, behavior: smooth() });
      if (!silent) onSelect(pill.dataset[attr], pill);
    };
    track.addEventListener("click", (e) => {
      const pill = e.target.closest(".pill");
      if (pill) select(pill);
    });
    track.addEventListener("keydown", (e) => {
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      const n = { ArrowRight: (i + 1) % items.length, ArrowLeft: (i - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[e.key];
      if (n !== undefined) { e.preventDefault(); select(items[n], { focus: true }); }
    });
    const onResize = () => move(selected(), false);
    window.addEventListener("resize", onResize);
    cleanups.push(() => window.removeEventListener("resize", onResize));
    document.fonts?.ready.then(onResize);
    requestAnimationFrame(onResize);
    return { select, items, refresh: onResize };
  }

  /* ---------------- home: headline letters ---------------- */
  // Letters rise in one by one (blur → sharp), then a light sweeps across the headline.
  function animateHeadline(h1) {
    if (!h1 || reduceMotion()) return;
    const original = h1.innerHTML;
    h1.setAttribute("aria-label", $$(".hl-line", h1).map((l) => l.textContent.trim()).join(" "));
    let ci = 0;
    $$(".hl-line", h1).forEach((line) => {
      line.innerHTML = line.textContent.split(" ").map((word) =>
        `<span class="hl-word" aria-hidden="true">${[...word].map((ch) => `<span class="ch" style="--ci:${ci++}">${esc(ch)}</span>`).join("")}</span>`
      ).join(" ");
    });
    // The gradient line: give every letter its own slice of the same gradient,
    // so it matches the real gradient exactly when the letters are swapped back.
    const g = $(".hl-line.shimmer", h1);
    if (g) {
      g.classList.add("is-split");
      const box = g.getBoundingClientRect();
      $$(".ch", g).forEach((c) => {
        c.classList.add("ch-grad");
        c.style.backgroundSize = `${box.width * 3}px 100%`;
        c.style.backgroundPosition = `${box.left - c.getBoundingClientRect().left}px 0`;
      });
    }
    h1.classList.add("is-animating");
    setTimeout(() => {
      if (!h1.isConnected) return;
      h1.classList.remove("is-animating");
      h1.innerHTML = original;
      h1.removeAttribute("aria-label");
      const sweep = document.createElement("span");
      sweep.className = "title-sweep";
      sweep.setAttribute("aria-hidden", "true");
      sweep.innerHTML = original;
      h1.appendChild(sweep);
      sweep.addEventListener("animationend", () => sweep.remove());
    }, 150 + ci * 38 + 900);
  }

  /* ---------------- home ---------------- */
  function initHome(root, { restoreY }) {
    const h1 = $(".hero-title", root);

    if (LV.galaxy?.available?.()) {
      // 3D galaxy: the headline is drawn by particles over the (invisible) <h1>
      $(".hero", root).classList.add("hero-3d");
      LV.galaxy.mount({
        stage: $(".galaxy-stage", root),
        layer: $(".planet-layer", root),
        headline: h1,
        onPlanet: (catId) => { navByClick = true; LV.router.go(catId); },
      });
      cleanups.push(() => LV.galaxy.unmount());
    } else {
      // Fallback (no WebGL / CDN offline): 2D canvas + letter-by-letter headline
      LV.background.mount($(".hero-canvas", root));
      if (restoreY < 200) LV.introDone.then(() => animateHeadline(h1));
    }

    // Scroll storytelling sections below the hero (GSAP + ScrollTrigger)
    if (LV.story) cleanups.push(LV.story.mount(root));

    // Pause the hero's looping CSS animations (shimmer, search ring…) when it's off-screen
    const hero = $(".hero", root);
    if ("IntersectionObserver" in window) {
      const heroIO = new IntersectionObserver(([e]) => hero.classList.toggle("is-offscreen", !e.isIntersecting));
      heroIO.observe(hero);
      cleanups.push(() => heroIO.disconnect());
    }

    // Hero content drifts down and fades as you scroll (parallax against the canvas)
    const heroInner = $(".hero-inner", root);
    const hint = $(".scroll-hint", root);
    if (!reduceMotion()) {
      let queued = false;
      const paintHero = () => {
        queued = false;
        const y = window.scrollY, vh = window.innerHeight;
        if (y > vh * 1.4) return;
        heroInner.style.transform = `translate3d(0, ${(y * 0.38).toFixed(1)}px, 0)`;
        heroInner.style.opacity = String(Math.max(0, 1 - y / (vh * 0.75)).toFixed(3));
        hint.style.opacity = String(Math.max(0, 1 - y / 160).toFixed(3));
      };
      const onHeroScroll = () => { if (!queued) { queued = true; requestAnimationFrame(paintHero); } };
      window.addEventListener("scroll", onHeroScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onHeroScroll));
      paintHero();
    }

    const grid = $("#featured-grid", root);
    const title = $("#featured-title", root);
    const sub = $("#featured-sub", root);
    const link = $("#featured-link", root);
    const track = $(".pills-track", root);
    let cat = homeState.cat;
    let query = homeState.query;
    let lastKey = "";

    function paint() {
      let f;
      const q = query.trim();
      if (q) {
        const results = searchTopics(q, Infinity);
        const nCats = new Set(results.map((r) => r.c.id)).size;
        f = {
          key: "q:" + results.map((r) => r.c.id + "/" + r.t.id).join(","),
          title: `Results for “${q}”`,
          sub: results.length
            ? `${results.length} topic${results.length === 1 ? "" : "s"} across ${nCats} categor${nCats === 1 ? "y" : "ies"}. Keep typing to narrow it down.`
            : "Nothing found yet.",
          link: null,
          html: results.length ? results.map((r, i) => LV.topicCard(r.c, r.t, i)).join("") : LV.emptyResults(q),
        };
      } else {
        f = { key: "c:" + cat, ...LV.renderFeatured(cat) };
      }
      track.classList.toggle("is-searching", Boolean(q));
      title.textContent = f.title;
      sub.textContent = f.sub;
      link.hidden = !f.link;
      if (f.link) link.href = f.link;
      if (f.key !== lastKey) {   // only re-render when the result set actually changes
        const first = lastKey === "";
        lastKey = f.key;
        if (first) grid.innerHTML = f.html;   // first paint: cards reveal on scroll
        else LV.fx.morph(grid, f.html);      // later: cards glide, fade in and out
        setupReveal(grid);
      }
    }

    const heroInput = $("#hero-search", root);
    heroInput.value = query;
    const search = attachSearch(heroInput, {
      onQuery: (q) => { query = homeState.query = q; paint(); },
      onShowAll: () => scrollToId("featured"),
    });

    const pills = segmented(track, {
      attr: "cat",
      onSelect: (id) => {
        cat = homeState.cat = id;
        if (query) search.clear();
        paint();
      },
    });
    pills.select(pills.items.find((p) => p.dataset.cat === cat) || pills.items[0], { silent: true });
    paint();

    root.addEventListener("click", (e) => {
      if (e.target.closest('[data-action="clear-search"]')) {
        search.clear();
        heroInput.focus({ preventScroll: true });
        scrollToId("featured");
      }
    });
  }

  /* ---------------- category ---------------- */
  function initCategory(root) {
    const buttons = $$(".filter[data-level]", root);
    const cards = $$(".topic-card", root);
    const empty = $("#filter-empty", root);
    root.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter[data-level]");
      if (!btn) return;
      const level = btn.dataset.level;
      buttons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      let shown = 0;
      cards.forEach((c) => {
        const show = level === "All" || c.dataset.level === level;
        c.hidden = !show;
        if (show) shown++;
      });
      empty.hidden = shown > 0;
    });
  }

  /* ---------------- topic: tabs, learned, copy, ideas ---------------- */
  const ideaDialog = $("#idea-modal");
  let ideaState = null;

  function showIdea(i) {
    const { projects } = ideaState;
    ideaState.index = (i + projects.length) % projects.length;
    ideaDialog.innerHTML = LV.renderIdea(projects[ideaState.index], ideaState.index, projects.length);
  }
  function openIdea(projects, i) {
    ideaState = { projects, index: i };
    showIdea(i);
    if (typeof ideaDialog.showModal === "function") ideaDialog.showModal();
    else ideaDialog.setAttribute("open", "");
    lockScroll(true);
    $("[data-action='copy-idea']", ideaDialog)?.focus();
  }
  function closeIdea() {
    if (!ideaDialog.open) return;
    ideaDialog.close?.();
    ideaDialog.removeAttribute("open");
  }
  ideaDialog.addEventListener("close", () => lockScroll(false));
  ideaDialog.addEventListener("click", async (e) => {
    if (e.target === ideaDialog) return closeIdea(); // click on the backdrop
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === "close-dialog") closeIdea();
    else if (action === "idea-prev") { showIdea(ideaState.index - 1); $("[data-action='idea-prev']", ideaDialog).focus(); }
    else if (action === "idea-next") { showIdea(ideaState.index + 1); $("[data-action='idea-next']", ideaDialog).focus(); }
    else if (action === "copy-idea") {
      const ok = await copyText(LV.ideaText(ideaState.projects[ideaState.index]));
      pulse(btn);
      if (ok) {
        btn.innerHTML = `${LV.icons.check} Copied!`;
        btn.classList.add("is-done");
        setTimeout(() => { if (btn.isConnected) { btn.innerHTML = `${LV.icons.copy} Copy idea`; btn.classList.remove("is-done"); } }, 1800);
      }
      toast(ok ? "Idea copied to clipboard" : "Couldn't copy: your browser blocked clipboard access");
    }
  });
  ideaDialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" && e.target.tagName !== "INPUT") showIdea(ideaState.index + 1);
    if (e.key === "ArrowLeft" && e.target.tagName !== "INPUT") showIdea(ideaState.index - 1);
  });

  function initTopic(root, { category: c, topic: t, tab }) {
    const tabsBar = $(".tabs-bar", root);
    const track = $(".pills-track", tabsBar);
    const panels = $$(".tab-panel", root);
    const timeline = $(".timeline", root);

    // Roadmap line fills as you scroll
    const onScroll = () => {
      if (!timeline || !timeline.offsetParent) return;
      const r = timeline.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      timeline.style.setProperty("--progress", p.toFixed(3));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener("scroll", onScroll));

    function showPanel(id, { scroll = false, updateUrl = true } = {}) {
      panels.forEach((p) => {
        const on = p.id === `panel-${id}`;
        if (on && p.hidden) { p.hidden = false; pulse(p, "is-entering"); }
        else if (!on) p.hidden = true;
      });
      if (updateUrl) {
        // replaceState: each tab has its own link without filling up the back history
        const url = LV.router.href(c.id, t.id, id === "overview" ? null : id);
        history.replaceState(history.state, "", url);
        currentHash = url;
      }
      // If the tabs bar is stuck to the top, bring the start of the panel into view
      if (scroll) {
        const top = tabsBar.getBoundingClientRect().top + window.scrollY - 76;
        if (window.scrollY > top) scrollToY(top);
      }
      requestAnimationFrame(onScroll);
      queueProgress();
    }

    const tabs = segmented(track, { attr: "tab", onSelect: (id) => showPanel(id, { scroll: true }) });
    const startTab = tabs.items.find((x) => x.dataset.tab === tab) || tabs.items[0];
    tabs.select(startTab, { silent: true });
    showPanel(startTab.dataset.tab, { updateUrl: false });

    // Learned state, shared by the header button and the "mark as learned" shortcut at the end of the tabs
    function paintLearned(learned) {
      $$('[data-action="toggle-learned"]', root).forEach((btn) => {
        if (!btn.classList.contains("learn-btn")) { btn.hidden = learned; return; }
        btn.classList.toggle("is-learned", learned);
        btn.setAttribute("aria-pressed", String(learned));
        $(".learn-icon", btn).innerHTML = learned ? LV.icons.check : LV.icons.circle;
        $(".learn-label", btn).textContent = learned ? "Learned" : "Mark as learned";
      });
    }

    root.addEventListener("click", async (e) => {
      const goto = e.target.closest("[data-goto-tab]");
      if (goto) {
        const pill = tabs.items.find((x) => x.dataset.tab === goto.dataset.gotoTab);
        if (pill) tabs.select(pill);
        return;
      }

      const learnBtn = e.target.closest('[data-action="toggle-learned"]');
      if (learnBtn) {
        const learned = LV.progress.toggle(c.id, t.id);
        paintLearned(learned);
        pulse($(".learn-btn", root));
        const done = LV.progress.count(c);
        // Progress bar fills with a glow sweep; confetti bursts from the button
        LV.fx.bumpMeter($(".topic-progress .meter", root), done, c.topics.length);
        const text = $('[data-role="progress-text"]', root);
        if (text) text.innerHTML = `<strong>${done}</strong> / ${c.topics.length} learned`;
        if (learned) {
          const b = learnBtn.getBoundingClientRect();
          LV.fx.confetti(b.left + b.width / 2, b.top + b.height / 2);
        }
        toast(!LV.progress.saved
          ? "Couldn't save progress: browser storage is unavailable"
          : learned ? `✓ Marked as learned · ${done}/${c.topics.length} in ${c.short}` : "Removed from learned");
        return;
      }

      // Code tab: switch language (remembered, applies to every code card on the page)
      const langTab = e.target.closest(".lang-tab");
      if (langTab) {
        const lang = langTab.dataset.lang;
        try { localStorage.setItem("learnverse-lang", lang); } catch {}
        $$(".lang-tab", root).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.lang === lang)));
        $$(".lang-panel", root).forEach((p) => {
          const on = p.dataset.lang === lang;
          if (on && p.hidden) { p.hidden = false; pulse(p, "is-entering"); }
          else if (!on) p.hidden = true;
        });
        return;
      }

      // Copy a code block
      const copyCode = e.target.closest('[data-action="copy-code"]');
      if (copyCode) {
        const code = copyCode.parentElement.querySelector("code")?.innerText || "";
        pulse(copyCode);
        toast((await copyText(code)) ? "Code copied" : "Couldn't copy: your browser blocked clipboard access");
        return;
      }

      // Q&A: expand or collapse every answer
      const qaAll = e.target.closest('[data-action="qa-toggle-all"]');
      if (qaAll) {
        const items = $$(".qa-item", root);
        const open = items.some((d) => !d.open);
        items.forEach((d) => (d.open = open));
        qaAll.textContent = open ? "Collapse all" : "Expand all";
        return;
      }

      const copyBtn = e.target.closest('[data-action="copy-link"]');
      if (copyBtn) {
        pulse(copyBtn);
        toast((await copyText(location.href)) ? "Link copied" : "Couldn't copy: your browser blocked clipboard access");
        return;
      }

      const domainBtn = e.target.closest(".filter[data-domain]");
      if (domainBtn) {
        const domain = domainBtn.dataset.domain;
        $$(".filter[data-domain]", root).forEach((b) => {
          const on = b === domainBtn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        $$(".project-card", root).forEach((card) => {
          card.hidden = domain !== "All" && card.dataset.domain !== domain;
        });
        return;
      }

      const cover = e.target.closest(".card-cover[data-idea]");
      if (cover && t.projects) openIdea(t.projects, Number(cover.dataset.idea));
    });

    cleanups.push(closeIdea);
  }

  /* ---------------- complete roadmaps: tick off steps ---------------- */
  function initRoadmap(root, r) {
    const P = LV.roadmapProgress;
    const fill = $(".rm-line-fill", root);
    const meterEl = $(".head-progress .meter", root);
    const text = $('[data-role="rm-progress-text"]', root);

    function paint({ celebratePhase = null } = {}) {
      const { done, total } = P.count(r);
      if (text) text.innerHTML = `<strong>${done}</strong> of ${total} steps done`;
      LV.fx.bumpMeter(meterEl, done, total);
      fill.style.setProperty("--p", total ? (done / total).toFixed(4) : 0);
      $$(".rm-phase", root).forEach((ph) => {
        const i = Number(ph.dataset.phase);
        const pc = P.count(r, i);
        const complete = pc.done === pc.total;
        const was = ph.classList.contains("is-complete");
        ph.classList.toggle("is-complete", complete);
        $(".rm-count", ph).innerHTML = `<strong>${pc.done}</strong>/${pc.total}`;
        if (complete && !was && celebratePhase === i) {
          const n = $(".rm-node", ph).getBoundingClientRect();
          LV.fx.confetti(n.left + n.width / 2, n.top + n.height / 2);
          toast(`✓ ${r.phases[i].title} complete!`);
        }
      });
      return { done, total };
    }

    root.addEventListener("change", (e) => {
      const box = e.target.closest('input[type="checkbox"][data-phase]');
      if (!box) return;
      const i = Number(box.dataset.phase), j = Number(box.dataset.step);
      const on = P.toggle(r.id, i, j);
      box.checked = on;
      if (!P.saved) toast("Couldn't save progress: browser storage is unavailable");
      const { done, total } = paint({ celebratePhase: on ? i : null });
      if (on && done === total) {
        toast(`🎉 You finished "${r.title}"!`);
        LV.play?.fireworks();
      }
    });

    root.addEventListener("click", (e) => {
      if (!e.target.closest('[data-action="rm-reset"]')) return;
      if (!confirm(`Reset all progress on "${r.title}"?`)) return;
      P.reset(r.id);
      $$('input[type="checkbox"][data-phase]', root).forEach((b) => (b.checked = false));
      paint();
      toast("Progress reset");
    });
  }

  /* ---------------- scroll progress line ---------------- */
  const progressEl = $(".scroll-progress");
  const progressBar = $("span", progressEl);
  let progressQueued = false;
  function paintProgress() {
    progressQueued = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
    progressEl.classList.toggle("is-active", max > 40 && p > 0.002);
  }
  const queueProgress = () => { if (!progressQueued) { progressQueued = true; requestAnimationFrame(paintProgress); } };
  window.addEventListener("scroll", queueProgress, { passive: true });
  window.addEventListener("resize", queueProgress);

  /* ---------------- card ⇄ page transition ----------------
     Opening: the clicked card's overlay grows to fill the screen, the new page
     renders underneath, then the overlay fades away.
     Back: an overlay covers the screen, the old page renders underneath, and the
     overlay shrinks into the card you originally clicked. */
  // Transform-only: a full-screen layer is scaled down onto the card's box
  // and animated to identity (and back), so no frame triggers layout or a
  // full-screen repaint.
  const FX_EASE = "cubic-bezier(0.76, 0, 0.24, 1)";
  const vw = () => document.documentElement.clientWidth;
  const vh = () => document.documentElement.clientHeight;
  const toBox = (r) => `translate3d(${r.left}px, ${r.top}px, 0) scale(${r.width / vw()}, ${r.height / vh()})`;
  // Elliptical radius that looks like the card's 18px corners once scaled down
  const cornerFor = (r) => `${(18 * vw()) / r.width}px / ${(18 * vh()) / r.height}px`;
  const accentOf = (el) => getComputedStyle(el).getPropertyValue("--accent").trim();
  let fxToken = 0;
  let fxEls = [];

  function cancelFx() {
    fxToken++;
    fxEls.forEach((el) => { el.getAnimations?.({ subtree: true }).forEach((a) => a.cancel()); el.remove(); });
    fxEls = [];
    app.getAnimations?.().forEach((a) => a.cancel());
    $$(".fx-hidden").forEach((el) => el.classList.remove("fx-hidden"));
  }
  function clearFx() { fxEls.forEach((el) => el.remove()); fxEls = []; }
  function makeOverlay(accentValue) {
    const ex = document.createElement("div");
    ex.className = "expander";
    ex.setAttribute("aria-hidden", "true");
    if (accentValue) ex.style.setProperty("--accent", accentValue);
    document.body.appendChild(ex);
    fxEls.push(ex);
    return ex;
  }
  // A fixed-position copy of the card sitting exactly where the card is
  function cloneAt(card, r) {
    const c = card.cloneNode(true);
    c.classList.remove("reveal", "is-visible", "is-hot", "is-tilting", "fx-hidden");
    c.querySelector(":scope > .card-fx")?.remove();
    c.classList.add("expander-clone");
    c.removeAttribute("href");
    c.setAttribute("aria-hidden", "true");
    c.style.removeProperty("--rx");
    c.style.removeProperty("--ry");
    Object.assign(c.style, { top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px`, margin: "0" });
    document.body.appendChild(c);
    fxEls.push(c);
    return c;
  }

  async function expandInto(card, doRender) {
    const token = ++fxToken;
    card.classList.remove("is-tilting", "is-hot"); // measure the card flat, not tilted
    const r = card.getBoundingClientRect();
    const ex = makeOverlay(accentOf(card));
    ex.style.borderRadius = cornerFor(r);
    const clone = cloneAt(card, r);
    card.classList.add("fx-hidden");

    const grow = ex.animate([{ transform: toBox(r) }, { transform: "none" }], { duration: 700, easing: FX_EASE, fill: "forwards" });
    clone.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.05)" }], { duration: 300, easing: "ease-in", fill: "forwards" });
    app.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.965)" }], { duration: 520, easing: FX_EASE, fill: "forwards" });
    try { await grow.finished; } catch { return; }
    if (token !== fxToken) return;

    ex.style.borderRadius = "0";
    clone.remove();
    doRender();
    app.getAnimations().forEach((a) => a.cancel());
    playEnter();
    try { await ex.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: "ease-out", fill: "forwards" }).finished; } catch {}
    if (token === fxToken) clearFx();
  }

  async function collapseInto(key, doRender) {
    const token = ++fxToken;
    const ex = makeOverlay(null);
    app.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: "forwards" });
    try { await ex.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out", fill: "forwards" }).finished; } catch { return; }
    if (token !== fxToken) return;

    doRender();
    app.getAnimations().forEach((a) => a.cancel());
    const card = $$(`[data-key="${key}"]`, app).find((el) => {
      const b = el.getBoundingClientRect();
      return b.width > 0 && b.bottom > 0 && b.top < window.innerHeight;
    });
    if (!card) {
      playEnter();
      try { await ex.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: "forwards" }).finished; } catch {}
      if (token === fxToken) clearFx();
      return;
    }

    card.classList.add("is-visible", "no-anim", "fx-hidden");
    const r = card.getBoundingClientRect();
    ex.style.setProperty("--accent", accentOf(card));
    ex.style.borderRadius = cornerFor(r);
    const clone = cloneAt(card, r);
    clone.style.opacity = "0";
    const shrink = ex.animate([{ transform: "none" }, { transform: toBox(r) }], { duration: 660, easing: FX_EASE, fill: "forwards" });
    clone.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 420, fill: "forwards" });
    try { await shrink.finished; } catch { return; }
    if (token !== fxToken) return;
    card.classList.remove("fx-hidden");
    clearFx();
  }

  function playEnter() {
    app.classList.remove("page-enter");
    void app.offsetWidth;
    app.classList.add("page-enter");
  }

  /* ---------------- routing ---------------- */
  function render(route, { restoreY }) {
    cleanups.forEach((fn) => fn());
    cleanups = [];
    closeModal();

    const view = LV.views[route.view](route);
    document.title = view.title;
    app.innerHTML = view.html;
    jumpTo(restoreY || 0);
    setActiveNav(route.view);
    resetReveal();
    setupReveal(app);

    if (route.view === "home") initHome(app, { restoreY: restoreY || 0 });
    else LV.background.unmount();
    if (route.view === "category") initCategory(app);
    if (route.view === "roadmap") initRoadmap(app, route.roadmap);
    if (route.view === "topic") {
      initTopic(app, route);
      // fresh visits fly together from scattered pieces (not when Back restores a scroll position)
      if (!restoreY) requestAnimationFrame(() => LV.play?.assemble(app));
    }

    // Pinned story sections add scroll length, so restore the position again once they exist
    if (route.view === "home" && restoreY) {
      window.ScrollTrigger?.refresh();
      jumpTo(restoreY);
    }

    LV.fx.enhance(app);
    $("h1", app)?.focus({ preventScroll: true });
    queueProgress();

    if (pendingScroll) {
      const id = pendingScroll;
      pendingScroll = null;
      requestAnimationFrame(() => scrollToId(id));
    }
  }

  const baseOf = (h) => normHash(h).split("/").slice(0, 2).join("/"); // ignores the tab segment

  function onRoute(route) {
    cancelFx(); // a new navigation interrupts any running card animation
    const newHash = location.hash || "#/";
    const prevHash = currentHash;
    if (prevHash !== null) scrollMemory[normHash(prevHash)] = window.scrollY;
    const firstLoad = prevHash === null;
    const fromClick = navByClick;
    const source = transitionSource;
    navByClick = false;
    transitionSource = null;
    currentHash = newHash;

    // Back/forward restores where you were; clicks start at the top
    const restoreY = fromClick ? 0 : scrollMemory[normHash(newHash)] || 0;
    const doRender = () => render(route, { restoreY });
    const motion = !firstLoad && !reduceMotion() && typeof app.animate === "function";

    // Opening a category or topic from its card: expand the card into the page
    const card = source?.closest?.("[data-key]");
    if (motion && fromClick && card && (route.view === "category" || route.view === "topic")) {
      expandLog[baseOf(newHash)] = { from: normHash(prevHash), key: card.dataset.key };
      expandInto(card, doRender);
      return;
    }

    // Going back to the page we expanded from: shrink back into that card
    const back = motion && !fromClick ? expandLog[baseOf(prevHash)] : null;
    if (back && back.from === normHash(newHash)) {
      delete expandLog[baseOf(prevHash)];
      collapseInto(back.key, doRender);
      return;
    }

    doRender();
    if (!firstLoad) playEnter();
  }

  $("#year").textContent = new Date().getFullYear();
  LV.router.start(onRoute);
})();
