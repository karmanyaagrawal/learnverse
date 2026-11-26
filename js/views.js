/* =====================================================================
   Views: each page renderer returns { title, html }.
   app.js mounts the html and wires up behaviour.
   Every string from data.js is escaped before it reaches innerHTML.
   ===================================================================== */
(function () {
  const LV = (window.LV = window.LV || {});
  const { href } = LV.router;

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  LV.esc = esc;

  const accent = (c) => `--accent:${esc(c.accent)}`;
  const levelClass = (lvl) => "lvl-" + String(lvl).toLowerCase();
  const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

  /* ---------------- icons ---------------- */
  const svg = (d, { fill = false, size = 18 } = {}) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${d}</svg>`;
  const icons = {
    search: svg(`<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>`, { size: 20 }),
    arrow: svg(`<path d="M5 12h14M13 6l6 6-6 6"/>`),
    back: svg(`<path d="M19 12H5M11 18l-6-6 6-6"/>`),
    play: svg(`<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/>`, { fill: true, size: 22 }),
    playSm: svg(`<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/>`, { fill: true, size: 14 }),
    external: svg(`<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>`, { size: 14 }),
    link: svg(`<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>`, { size: 16 }),
    check: svg(`<path d="M20 6 9 17l-5-5"/>`, { size: 16 }),
    circle: svg(`<circle cx="12" cy="12" r="8"/>`, { size: 16 }),
    copy: svg(`<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>`, { size: 16 }),
    close: svg(`<path d="M18 6 6 18M6 6l12 12"/>`),
    dice: svg(`<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>`),
    down: svg(`<path d="M12 5v14M6 13l6 6 6-6"/>`),
  };
  LV.icons = icons;

  /* ---------------- topic tabs ---------------- */
  // Tabs appear only when the topic has that kind of content (see js/data/_base.js)
  const has = (x) => Array.isArray(x) && x.length > 0;
  LV.topicTabs = (t) => [
    { id: "overview", label: "Overview" },
    ...(has(t.subtopics) ? [{ id: "subtopics", label: `Subtopics (${t.subtopics.length})` }] : []),
    ...(has(t.walkthrough) ? [{ id: "walkthrough", label: "Walkthrough" }] : []),
    ...(t.compare ? [{ id: "companies", label: "Companies" }] : []),
    ...(has(t.projects) ? [{ id: "ideas", label: `Ideas (${t.projects.length})` }] : []),
    ...(has(t.qa) ? [{ id: "qa", label: `Q&A (${t.qa.length})` }] : []),
    { id: "key-points", label: "Key Points" },
    { id: "roadmap", label: "Roadmap" },
    ...(t.code ? [{ id: "code", label: "Code" }] : []),
    ...(has(t.problems) ? [{ id: "practice", label: `Practice (${t.problems.length})` }] : []),
    ...(has(t.links) ? [{ id: "resources", label: "Resources" }] : []),
    { id: "videos", label: "Videos" },
  ];

  // "Week 1", "Weeks 2–3", "Day 4"… worked out from the topic's duration
  LV.stepLabels = function (t) {
    const n = t.roadmap.length;
    const m = /(\d+(?:\.\d+)?)\s*(day|week|month)/i.exec(t.duration || "");
    if (!m) return t.roadmap.map((s, i) => s.when || `Step ${i + 1}`);
    const v = parseFloat(m[1]);
    const unit = m[2].toLowerCase();
    const weeks = unit === "day" ? v / 7 : unit === "month" ? v * 4 : v;
    // 2+ weeks → week labels; shorter topics → day labels
    const useDays = weeks < 2;
    const total = useDays ? Math.max(1, Math.round(weeks * 7)) : Math.round(weeks);
    const word = useDays ? "Day" : "Week";
    // Split the time into consecutive, non-overlapping ranges (steps may share one)
    return t.roadmap.map((s, i) => {
      if (s.when) return s.when;
      const a = Math.floor((i * total) / n) + 1;
      const b = Math.max(a, Math.floor(((i + 1) * total) / n));
      return a === b ? `${word} ${a}` : `${word}s ${a}–${b}`;
    });
  };

  // Tiny syntax highlighter for the code examples (comments, strings, keywords, numbers)
  const KEYWORDS = {
    cpp: "auto|bool|break|char|class|const|continue|else|false|for|if|int|long|new|nullptr|private|public|return|struct|true|unsigned|using|namespace|void|while|include",
    java: "boolean|break|char|class|continue|else|false|final|for|if|int|long|new|null|private|public|return|static|true|void|while",
    python: "and|class|def|elif|else|False|for|from|if|import|in|is|None|not|or|raise|return|True|while|with|lambda",
  };
  LV.highlight = function (code, lang) {
    const comment = lang === "python" ? "#.*$" : "\\/\\/.*$";
    const re = new RegExp(`(${comment})|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*')|\\b(${KEYWORDS[lang] || KEYWORDS.python})\\b|\\b(\\d+)\\b`, "gm");
    let out = "", last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      const cls = m[1] ? "cm" : m[2] ? "str" : m[3] ? "kw" : "num";
      out += `<span class="tk-${cls}">${esc(m[0])}</span>`;
      last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  };

  /* ---------------- shared pieces ---------------- */
  function crumbs(items) {
    return `<nav class="crumbs reveal" aria-label="Breadcrumb">${items
      .map((it, i) =>
        i < items.length - 1
          ? `<a href="${it.href}">${esc(it.label)}</a><span aria-hidden="true">/</span>`
          : `<span aria-current="page">${esc(it.label)}</span>`)
      .join("")}</nav>`;
  }

  function meter(done, total, label) {
    const ratio = total ? (done / total).toFixed(4) : 0;
    return `<div class="meter" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" style="--p:${ratio}">
      <span></span></div>`;
  }

  function topicCard(category, topic, i, { showCategory = true } = {}) {
    const learned = LV.progress.isLearned(category.id, topic.id);
    const foot = showCategory
      ? `${esc(category.icon)} ${esc(category.short)}`
      : topic.projects ? plural(topic.projects.length, "project idea")
      : topic.problems ? `${plural(topic.problems.length, "problem")} · C++/Java/Python`
      : topic.qa ? plural(topic.qa.length, "question")
      : topic.subtopics ? plural(topic.subtopics.length, "subtopic")
      : topic.walkthrough ? `${topic.walkthrough.length}-step walkthrough`
      : `${topic.roadmap.length} steps · ${plural(topic.resources.length, "channel")}`;
    return `
      <a class="card topic-card reveal ${learned ? "is-learned" : ""}" href="${href(category.id, topic.id)}" data-key="topic:${esc(category.id)}/${esc(topic.id)}"
         style="${accent(category)};--i:${i % 6}" data-level="${esc(topic.level)}">
        <div class="card-row">
          <span class="badge ${levelClass(topic.level)}">${esc(topic.level)}</span>
          ${learned
            ? `<span class="learned-chip">${icons.check} Learned</span>`
            : `<span class="muted small">⏱ ${esc(topic.duration)}</span>`}
        </div>
        <h3 class="vt-title">${esc(topic.title)}</h3>
        <p>${esc(topic.summary)}</p>
        <div class="card-row card-foot">
          <span class="muted small">${foot}</span>
          <span class="card-arrow">${icons.arrow}</span>
        </div>
      </a>`;
  }
  LV.topicCard = topicCard;

  function categoryCard(c, i) {
    const done = LV.progress.count(c);
    const total = c.topics.length;
    return `
      <a class="card category-card reveal" href="${href(c.id)}" style="${accent(c)};--i:${i}" data-cat="${esc(c.id)}" data-key="cat:${esc(c.id)}">
        <div class="cat-icon" aria-hidden="true">${esc(c.icon)}</div>
        <h3>${esc(c.name)}</h3>
        <p>${esc(c.tagline)}</p>
        <div class="chip-row">${c.topics.slice(0, 4).map((t) => `<span class="chip">${esc(t.title)}</span>`).join("")}${
          total > 4 ? `<span class="chip chip-more">+${total - 4} more</span>` : ""}</div>
        <div class="card-foot progress-foot">
          <div class="card-row">
            <span class="muted small">${done ? `<strong class="progress-num">${done}</strong> / ${total} learned` : `${total} topics · not started`}</span>
            <span class="card-arrow">${icons.arrow}</span>
          </div>
          ${meter(done, total, `${c.name} progress`)}
        </div>
      </a>`;
  }

  function searchBox(id, { hero = false } = {}) {
    return `
      <div class="search ${hero ? "search-hero" : ""}" role="search">
        <div class="search-box">
          ${icons.search}
          <input id="${id}" class="search-input" type="text" autocomplete="off" spellcheck="false"
                 placeholder="Search all topics: try “graphs”, “RAG” or “resume”"
                 role="combobox" aria-expanded="false" aria-autocomplete="list"
                 aria-controls="${id}-results" aria-label="Search topics" />
          <kbd aria-hidden="true">/</kbd>
        </div>
        <ul id="${id}-results" class="search-results" role="listbox" data-lenis-prevent hidden></ul>
      </div>`;
  }
  LV.searchBox = searchBox;

  LV.emptyResults = (query) => `
    <div class="card empty-card">
      <span class="empty-emoji" aria-hidden="true">🔭</span>
      <h3>No topics match “${esc(query.trim())}”</h3>
      <p>Try a shorter or different word, or let LearnVerse pick something for you.</p>
      <div class="btn-row">
        <button class="btn btn-primary" type="button" data-action="surprise">${icons.dice} Surprise me</button>
        <button class="btn btn-ghost" type="button" data-action="clear-search">Clear search</button>
      </div>
    </div>`;

  /* ---------------- home ---------------- */
  function renderHome() {
    const cats = LV.data.categories;
    const topicCount = cats.reduce((n, c) => n + c.topics.length, 0);
    const learnedCount = cats.reduce((n, c) => n + LV.progress.count(c), 0);
    const channelCount = new Set(cats.flatMap((c) => c.topics.flatMap((t) => t.resources.map((r) => r.url)))).size;

    const pills = [
      `<button class="pill" type="button" role="tab" aria-selected="true" tabindex="0" data-cat="all">All</button>`,
      ...cats.map((c) =>
        `<button class="pill" type="button" role="tab" aria-selected="false" tabindex="-1" data-cat="${esc(c.id)}">${esc(c.icon)} ${esc(c.short)}</button>`),
    ].join("");

    return {
      title: "LearnVerse: learn anything, build everything",
      html: `
        <section class="hero">
          <canvas class="hero-canvas" aria-hidden="true"></canvas>
          <div class="galaxy-stage" aria-hidden="true"></div>
          <div class="planet-layer" role="group" aria-label="Category planets"></div>
          <div class="hero-fade" aria-hidden="true"></div>
          <div class="hero-inner">
            <span class="eyebrow hero-in" style="--i:0">✦ The learning hub for engineering students</span>
            <h1 class="hero-title" tabindex="-1"><span class="hl-line">Learn anything.</span><br /><span class="hl-line shimmer">Build everything.</span></h1>
            <p class="hero-sub hero-in" style="--i:2">
              Clear explanations, step-by-step roadmaps and hand-picked YouTube channels
              for the subjects that matter, from DSA to placements, all in one place.
            </p>
            <div class="hero-in" style="--i:3">${searchBox("hero-search", { hero: true })}</div>
            <div class="hero-actions hero-in" style="--i:4">
              <button class="btn btn-glass" type="button" data-action="surprise">${icons.dice} Surprise me</button>
              <button class="btn btn-glass" type="button" data-scroll="categories">${icons.down} Browse categories</button>
              <a class="btn btn-glass" href="${href("roadmaps")}">🗺️ Roadmaps</a>
            </div>
            <div class="pills hero-in" style="--i:5">
              <div class="pills-track" role="tablist" aria-label="Preview topics by category">
                <span class="pill-indicator" aria-hidden="true"></span>${pills}
              </div>
            </div>
            <dl class="stats hero-in" style="--i:6">
              <div><dt>Categories</dt><dd data-count="${cats.length}">${cats.length}</dd></div>
              <div><dt>Topics</dt><dd data-count="${topicCount}">${topicCount}</dd></div>
              <div><dt>Channels</dt><dd data-count="${channelCount}">${channelCount}</dd></div>
              <div><dt>You've learned</dt><dd data-count="${learnedCount}">${learnedCount}</dd></div>
            </dl>
          </div>
          <button class="scroll-hint" type="button" data-scroll="featured" aria-label="Scroll to featured topics">
            <span></span>
          </button>
        </section>

        <section id="featured" class="section container">
          <div class="section-head reveal">
            <div>
              <h2 id="featured-title" aria-live="polite">Featured topics</h2>
              <p class="muted" id="featured-sub">A starting point from every category.</p>
            </div>
            <a class="btn btn-ghost" id="featured-link" href="${href(cats[0].id)}" hidden>Open category ${icons.arrow}</a>
          </div>
          <div class="grid" id="featured-grid" role="tabpanel" aria-labelledby="featured-title"></div>
        </section>

        ${LV.renderStory ? LV.renderStory() : ""}

        <section id="categories" class="section container">
          <div class="section-head reveal">
            <div>
              <h2>Browse by category</h2>
              <p class="muted">Pick a subject to see every topic inside it. Your progress is saved in this browser.</p>
            </div>
          </div>
          <div class="grid">${cats.map(categoryCard).join("")}</div>
        </section>`,
    };
  }

  // Featured grid for the pill switcher ("all" = first topic of each category)
  LV.renderFeatured = function (catId) {
    const cats = LV.data.categories;
    if (catId === "all") {
      return {
        title: "Featured topics",
        sub: "A starting point from every category.",
        link: null,
        html: cats.map((c, i) => topicCard(c, c.topics[0], i)).join(""),
      };
    }
    const c = cats.find((x) => x.id === catId);
    const MAX = 6;
    return {
      title: c.name,
      sub: c.topics.length > MAX ? `${c.tagline} Showing ${MAX} of ${c.topics.length} topics.` : c.tagline,
      link: href(c.id),
      html: c.topics.slice(0, MAX).map((t, i) => topicCard(c, t, i)).join(""),
    };
  };

  /* ---------------- category ---------------- */
  function renderCategory({ category: c }) {
    const levels = ["All", ...new Set(c.topics.map((t) => t.level))];
    const done = LV.progress.count(c);
    const channels = new Set(c.topics.flatMap((t) => t.resources.map((r) => r.url))).size;
    return {
      title: `${c.name} · LearnVerse`,
      html: `
        <section class="page container" style="${accent(c)}">
          ${crumbs([{ label: "Home", href: href() }, { label: c.name }])}
          <header class="page-head">
            <div class="page-icon" aria-hidden="true">${esc(c.icon)}</div>
            <div class="page-head-body">
              <h1 tabindex="-1">${esc(c.name)}</h1>
              <p class="lead">${esc(c.tagline)}</p>
              <span class="muted small">${plural(c.topics.length, "topic")} · ${plural(channels, "curated YouTube channel")}</span>
              <div class="head-progress">
                <div class="card-row"><span class="small"><strong>${done}</strong> of ${c.topics.length} learned</span>
                  <span class="muted small">${Math.round((done / c.topics.length) * 100)}%</span></div>
                ${meter(done, c.topics.length, `${c.name} progress`)}
              </div>
            </div>
          </header>

          <div class="filter-row reveal" role="group" aria-label="Filter by level">
            ${levels.map((l, i) => `<button class="filter ${i === 0 ? "is-active" : ""}" type="button" data-level="${esc(l)}" aria-pressed="${i === 0}">${esc(l)}</button>`).join("")}
            <button class="filter filter-surprise" type="button" data-action="surprise" data-scope="${esc(c.id)}">${icons.dice} Surprise me</button>
          </div>

          <div class="grid" id="topic-grid">${c.topics.map((t, i) => topicCard(c, t, i, { showCategory: false })).join("")}</div>
          <p class="muted empty-msg" id="filter-empty" hidden>No topics at this level yet.</p>
        </section>`,
    };
  }

  /* ---------------- topic pieces ---------------- */
  // Only allow real YouTube links from data.js to become hrefs.
  const safeYouTube = (url) => (/^https:\/\/(www\.)?youtube\.com\//.test(url) ? url : "https://www.youtube.com/");

  function resourceCard(r, c, i) {
    const initials = r.channel.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    return `
      <article class="card resource-card reveal" style="${accent(c)};--i:${i}">
        <div class="thumb">
          <span class="thumb-initials" aria-hidden="true">${esc(initials)}</span>
          <span class="play">${icons.play}</span>
        </div>
        <div class="rc-body">
          <span class="muted small">YouTube channel</span>
          <h3>${esc(r.channel)}</h3>
          ${r.note ? `<p>${esc(r.note)}</p>` : ""}
        </div>
        <a class="btn btn-yt" href="${esc(safeYouTube(r.url))}" target="_blank" rel="noopener noreferrer"
           aria-label="Watch ${esc(r.channel)} on YouTube (opens in a new tab)">
          ${icons.playSm} Watch on YouTube ${icons.external}
        </a>
      </article>`;
  }

  function searchCard(t, c, i) {
    const url = safeYouTube(t.youtubeSearch || LV.yt(t.title));
    return `
      <article class="card resource-card search-card reveal" style="${accent(c)};--i:${i}">
        <div class="thumb thumb-search"><span class="play">${icons.search}</span></div>
        <div class="rc-body">
          <span class="muted small">YouTube search</span>
          <h3>More on “${esc(t.title)}”</h3>
          <p>Tutorials, lectures and walkthroughs from across YouTube.</p>
        </div>
        <a class="btn btn-yt" href="${esc(url)}" target="_blank" rel="noopener noreferrer"
           aria-label="Search YouTube for ${esc(t.title)} (opens in a new tab)">
          ${icons.search} Search on YouTube ${icons.external}
        </a>
      </article>`;
  }

  const DOMAINS = {
    Health: { icon: "🩺", color: "#f43f5e" },
    Education: { icon: "📚", color: "#8b5cf6" },
    Agriculture: { icon: "🌾", color: "#84cc16" },
    Sustainability: { icon: "♻️", color: "#10b981" },
    Finance: { icon: "💰", color: "#eab308" },
    Accessibility: { icon: "♿", color: "#0ea5e9" },
  };
  const domainOf = (p) => DOMAINS[p.domain] || { icon: "💡", color: "#f97316" };

  function projectCard(p, i) {
    const d = domainOf(p);
    const stack = p.techStack.slice(0, 3).map((s) => `<span class="chip">${esc(s)}</span>`).join("") +
      (p.techStack.length > 3 ? `<span class="chip chip-more">+${p.techStack.length - 3}</span>` : "");
    return `
      <article class="card project-card reveal" data-domain="${esc(p.domain)}" style="--accent:${d.color};--i:${i % 3}">
        <div class="card-row">
          <span class="badge" style="color:${d.color}">${d.icon} ${esc(p.domain)}</span>
          <span class="badge ${levelClass(p.difficulty)}">${esc(p.difficulty)}</span>
        </div>
        <h3>${esc(p.title)}</h3>
        <div class="pj-block"><span class="pj-label">Problem</span><p class="clamp-3">${esc(p.problem)}</p></div>
        <div class="chip-row">${stack}</div>
        <div class="card-row card-foot">
          <span class="muted small">View full idea</span>
          <span class="card-arrow">${icons.arrow}</span>
        </div>
        <button class="card-cover" type="button" data-idea="${i}" aria-label="View full idea: ${esc(p.title)}"></button>
      </article>`;
  }

  // Full idea, shown in the modal
  LV.renderIdea = function (p, index, total) {
    const d = domainOf(p);
    return `
      <div class="dialog-panel" style="--accent:${d.color}">
        <button class="icon-btn dialog-close" type="button" data-action="close-dialog" aria-label="Close">${icons.close}</button>
        <div class="badge-row">
          <span class="badge" style="color:${d.color}">${d.icon} ${esc(p.domain)}</span>
          <span class="badge ${levelClass(p.difficulty)}">${esc(p.difficulty)}</span>
          <span class="badge">Idea ${index + 1} of ${total}</span>
        </div>
        <h2 id="idea-title">${esc(p.title)}</h2>
        <div class="idea-section"><span class="pj-label">Problem</span><p>${esc(p.problem)}</p></div>
        <div class="idea-section"><span class="pj-label">Solution</span><p>${esc(p.solution)}</p></div>
        <div class="idea-section"><span class="pj-label">Suggested tech stack</span>
          <div class="chip-row">${p.techStack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
        </div>
        <div class="dialog-actions">
          <button class="btn btn-primary" type="button" data-action="copy-idea">${icons.copy} Copy idea</button>
          <div class="btn-row">
            <button class="btn btn-ghost btn-sm" type="button" data-action="idea-prev" aria-label="Previous idea">${icons.back} Prev</button>
            <button class="btn btn-ghost btn-sm" type="button" data-action="idea-next" aria-label="Next idea">Next ${icons.arrow}</button>
          </div>
        </div>
      </div>`;
  };

  LV.ideaText = (p) =>
    [
      `💡 ${p.title} (${p.domain} · ${p.difficulty})`,
      ``,
      `Problem: ${p.problem}`,
      `Solution: ${p.solution}`,
      `Tech stack: ${p.techStack.join(", ")}`,
      ``,
      `From LearnVerse: Hackathon Project Ideas`,
    ].join("\n");

  /* ---------------- topic ---------------- */
  /* ---------------- code, practice and resource pieces ---------------- */
  const LANGS = [["cpp", "C++"], ["java", "Java"], ["python", "Python"]];
  LV.preferredLang = () => { try { return localStorage.getItem("learnverse-lang") || "cpp"; } catch { return "cpp"; } };

  function codeBlock(code, lang) {
    return `
      <div class="code-wrap">
        <button class="btn btn-ghost btn-sm code-copy" type="button" data-action="copy-code">${icons.copy} Copy</button>
        <pre class="code-block" data-lang="${lang}"><code>${LV.highlight(code, lang)}</code></pre>
      </div>`;
  }

  function codePanel(code) {
    const pref = LV.preferredLang();
    return `
      <section class="card code-card reveal" aria-labelledby="code-h">
        <div class="code-head">
          <h2 id="code-h">${esc(code.title || "Worked example")}</h2>
          <div class="lang-tabs" role="tablist" aria-label="Language">
            ${LANGS.map(([id, name]) => `<button class="lang-tab" type="button" role="tab" data-lang="${id}" aria-selected="${id === pref}">${name}</button>`).join("")}
          </div>
        </div>
        ${LANGS.map(([id]) => `<div class="lang-panel" data-lang="${id}" ${id === pref ? "" : "hidden"}>${codeBlock(code[id], id)}</div>`).join("")}
        <p class="muted small">Read it, then close it and write it yourself from memory. Your language choice is remembered.</p>
      </section>`;
  }

  const LEVEL_CLASS = { Easy: "lvl-easy", Medium: "lvl-medium", Hard: "lvl-hard" };
  function practicePanel(problems) {
    const counts = ["Easy", "Medium", "Hard"].map((l) => [l, problems.filter((p) => p.level === l).length]).filter(([, n]) => n);
    return `
      <p class="muted panel-intro">${problems.length} problems from easy to hard · ${counts.map(([l, n]) => `${n} ${l}`).join(" · ")}. Each opens on LeetCode in a new tab.</p>
      <ol class="practice-list">
        ${problems.map((p, i) => `
          <li class="practice-item reveal" style="--i:${i % 8}">
            <span class="pi-num">${String(i + 1).padStart(2, "0")}</span>
            <span class="pi-title">${esc(p.title)}</span>
            <span class="badge ${LEVEL_CLASS[p.level] || ""}">${esc(p.level)}</span>
            <a class="btn btn-ghost btn-sm" href="${esc(safeLeetCode(p.url))}" target="_blank" rel="noopener noreferrer" aria-label="Solve ${esc(p.title)} on LeetCode (opens in a new tab)">Solve ${icons.external}</a>
          </li>`).join("")}
      </ol>`;
  }
  const safeLeetCode = (url) => (/^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/.test(url) ? url : "https://leetcode.com/");

  // Only allow-listed https sites become links (see js/data/_base.js)
  const safeLink = (url) => {
    try {
      const u = new URL(url);
      return u.protocol === "https:" && (LV.dataHelpers?.ALLOWED || []).includes(u.hostname) ? url : null;
    } catch { return null; }
  };
  function linkCard(l, c, i) {
    const url = safeLink(l.url);
    if (!url) return "";
    return `
      <a class="card link-card reveal" href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="${accent(c)};--i:${i % 6}">
        <span class="lc-host">${esc(l.host || new URL(url).hostname)}</span>
        <h3>${esc(l.title)}</h3>
        ${l.note ? `<p>${esc(l.note)}</p>` : ""}
        <span class="lc-go">Open ${icons.external}</span>
      </a>`;
  }

  /* ---------------- complete roadmaps ---------------- */
  function roadmapCard(r, i) {
    const { done, total } = LV.roadmapProgress.count(r);
    return `
      <a class="card roadmap-card reveal" href="${href("roadmaps", r.id)}" data-key="roadmap:${esc(r.id)}" style="--accent:${esc(r.accent)};--i:${i}">
        <div class="rmc-top"><span class="rmc-icon" aria-hidden="true">${esc(r.icon)}</span><span class="badge">${esc(r.duration)}</span></div>
        <h3>${esc(r.title)}</h3>
        <p>${esc(r.summary)}</p>
        <div class="card-foot progress-foot">
          <div class="card-row">
            <span class="muted small">${plural(r.phases.length, "phase")} · <strong class="progress-num">${done}</strong> / ${total} steps done</span>
            <span class="card-arrow">${icons.arrow}</span>
          </div>
          ${meter(done, total, `${r.title} progress`)}
        </div>
      </a>`;
  }

  function renderRoadmaps() {
    const list = LV.roadmaps || [];
    return {
      title: "Complete Roadmaps · LearnVerse",
      html: `
        <section class="page container">
          ${crumbs([{ label: "Home", href: href() }, { label: "Roadmaps" }])}
          <header class="page-head roadmaps-head" style="--accent:#22d3ee">
            <div class="page-icon" aria-hidden="true">🗺️</div>
            <div class="page-head-body">
              <h1 tabindex="-1">Complete Roadmaps</h1>
              <p class="lead">Full learning paths with a timeline you can tick off. Your progress is saved in this browser.</p>
            </div>
          </header>
          <div class="grid roadmap-grid">${list.map(roadmapCard).join("")}</div>
        </section>`,
    };
  }

  function renderRoadmap({ roadmap: r }) {
    const { done, total } = LV.roadmapProgress.count(r);
    return {
      title: `${r.title} · Roadmaps · LearnVerse`,
      html: `
        <section class="page container rm-page" style="--accent:${esc(r.accent)}">
          ${crumbs([{ label: "Home", href: href() }, { label: "Roadmaps", href: href("roadmaps") }, { label: r.title }])}
          <header class="page-head">
            <div class="page-icon" aria-hidden="true">${esc(r.icon)}</div>
            <div class="page-head-body">
              <h1 tabindex="-1">${esc(r.title)}</h1>
              <p class="lead">${esc(r.summary)}</p>
              <span class="muted small">${esc(r.duration)} · ${plural(r.phases.length, "phase")} · ${plural(total, "step")}</span>
              <div class="head-progress">
                <div class="card-row"><span class="small" data-role="rm-progress-text"><strong>${done}</strong> of ${total} steps done</span>
                  <button class="btn btn-ghost btn-sm" type="button" data-action="rm-reset">Reset</button></div>
                ${meter(done, total, `${r.title} progress`)}
              </div>
            </div>
          </header>

          <div class="rm-wrap">
          <span class="rm-line" aria-hidden="true"><span class="rm-line-fill" style="--p:${total ? (done / total).toFixed(4) : 0}"></span></span>
          <ol class="rm-timeline" aria-label="${esc(r.title)} timeline">
            ${r.phases.map((ph, i) => {
              const pc = LV.roadmapProgress.count(r, i);
              const complete = pc.done === pc.total;
              return `
              <li class="rm-phase reveal ${complete ? "is-complete" : ""}" data-phase="${i}">
                <span class="rm-node" aria-hidden="true"><span class="rm-node-num">${i + 1}</span><span class="rm-node-check">${icons.check}</span></span>
                <div class="card rm-card">
                  <div class="card-row">
                    <span class="rm-label">${esc(ph.label)}</span>
                    <span class="rm-count small"><strong>${pc.done}</strong>/${pc.total}</span>
                  </div>
                  <h3>${esc(ph.title)}</h3>
                  <ul class="rm-steps">
                    ${ph.steps.map((s, j) => `
                      <li>
                        <label class="rm-step">
                          <input type="checkbox" data-phase="${i}" data-step="${j}" ${LV.roadmapProgress.isDone(r.id, i, j) ? "checked" : ""} />
                          <span class="rm-box" aria-hidden="true">${icons.check}</span>
                          <span class="rm-text">${esc(s.t)}</span>
                        </label>
                        ${s.href ? `<a class="rm-link" href="${esc(s.href)}">Open topic ${icons.arrow}</a>` : ""}
                      </li>`).join("")}
                  </ul>
                </div>
              </li>`;
            }).join("")}
          </ol>
          </div>
        </section>`,
    };
  }

  function renderTopic({ category: c, topic: t, tab }) {
    const idx = c.topics.indexOf(t);
    const prev = c.topics[idx - 1];
    const next = c.topics[idx + 1];
    const tabs = LV.topicTabs(t);
    const learned = LV.progress.isLearned(c.id, t.id);
    const activeTab = tabs.find((x) => x.id === tab) || tabs[0];

    const nextTabBtn = (i) => {
      const n = tabs[i + 1];
      if (n) return `<div class="panel-next"><button class="btn btn-ghost" type="button" data-goto-tab="${n.id}">Next: ${esc(n.label)} ${icons.arrow}</button></div>`;
      return `<div class="panel-next">${
        learned ? "" : `<button class="btn btn-ghost" type="button" data-action="toggle-learned">${icons.check} Mark as learned</button>`}
        ${next
          ? `<a class="btn btn-primary" href="${href(c.id, next.id)}">Next topic: ${esc(next.title)} ${icons.arrow}</a>`
          : `<a class="btn btn-primary" href="${href(c.id)}">Back to ${esc(c.short)} ${icons.arrow}</a>`}
      </div>`;
    };

    const panels = {
      overview: `
        <div class="topic-layout">
          <section class="card panel reveal" aria-labelledby="overview-h">
            <h2 id="overview-h">Overview</h2>
            ${[].concat(t.explanation).map((p) => `<p>${esc(p)}</p>`).join("")}
          </section>
          <aside class="card panel glance reveal" style="--i:1" aria-label="At a glance">
            <h2>At a glance</h2>
            <dl>
              <div><dt>Level</dt><dd class="${levelClass(t.level)}">${esc(t.level)}</dd></div>
              <div><dt>Time</dt><dd>${esc(t.duration)}</dd></div>
              <div><dt>Key points</dt><dd data-count="${t.keyPoints.length}">${t.keyPoints.length}</dd></div>
              <div><dt>Roadmap</dt><dd>${plural(t.roadmap.length, "step")}</dd></div>
              <div><dt>Channels</dt><dd>${t.resources.length}</dd></div>
              ${t.projects ? `<div><dt>Ideas</dt><dd>${t.projects.length}</dd></div>` : ""}
            </dl>
          </aside>
        </div>`,
      ideas: t.projects ? `
        <div class="filter-row" role="group" aria-label="Filter project ideas by domain">
          ${["All", ...new Set(t.projects.map((p) => p.domain))].map((dm, i) =>
            `<button class="filter ${i === 0 ? "is-active" : ""}" type="button" data-domain="${esc(dm)}" aria-pressed="${i === 0}">${dm === "All" ? "All" : `${domainOf({ domain: dm }).icon} ${esc(dm)}`}</button>`).join("")}
        </div>
        <div class="grid" id="project-grid">${t.projects.map(projectCard).join("")}</div>` : "",
      "key-points": `
        <ol class="kp-grid">
          ${t.keyPoints.map((k, i) => `
            <li class="card kp reveal" style="--i:${i}">
              <span class="kp-num">${i + 1}</span><p>${esc(k)}</p>
            </li>`).join("")}
        </ol>`,
      roadmap: `
        <ol class="timeline">
          ${t.roadmap.map((s, i) => `
            <li class="tl-item reveal">
              <span class="tl-node">${i + 1}</span>
              <div class="card tl-body">
                <span class="tl-when">${esc(LV.stepLabels(t)[i])}</span>
                <h3>${esc(s.step)}</h3>
                <p>${esc(s.detail)}</p>
              </div>
            </li>`).join("")}
        </ol>`,
      subtopics: has(t.subtopics) ? `
        <div class="grid subtopic-grid">
          ${t.subtopics.map((s, i) => `
            <article class="card subtopic reveal" style="--i:${i % 6}">
              <span class="st-num">${String(i + 1).padStart(2, "0")}</span>
              <h3>${esc(s.title)}</h3>
              <ul class="checks">${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
            </article>`).join("")}
        </div>` : "",
      walkthrough: has(t.walkthrough) ? `
        <ol class="walk">
          ${t.walkthrough.map((s, i) => `
            <li class="card walk-step reveal">
              <span class="ws-num">Step ${i + 1}</span>
              <h3>${esc(s.title)}</h3>
              <p>${esc(s.detail)}</p>
              ${s.code ? codeBlock(s.code, "python") : ""}
            </li>`).join("")}
        </ol>` : "",
      companies: t.compare ? `
        <div class="compare">
          ${t.compare.columns.map((col, i) => `
            <section class="card compare-col reveal" style="--i:${i}">
              <h3><span aria-hidden="true">${esc(col.icon || "")}</span> ${esc(col.title)}</h3>
              <ul class="checks">${col.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
            </section>`).join("")}
        </div>` : "",
      qa: has(t.qa) ? `
        <div class="qa-tools">
          <p class="muted">Short answers you can say in under 30 seconds. Click a question to reveal its answer.</p>
          <button class="btn btn-ghost btn-sm" type="button" data-action="qa-toggle-all">Expand all</button>
        </div>
        <div class="qa-list">
          ${t.qa.map((x, i) => `
            <details class="qa-item">
              <summary><span class="qa-num">Q${i + 1}</span><span class="qa-q">${esc(x.q)}</span><span class="qa-chev" aria-hidden="true">+</span></summary>
              <p>${esc(x.a)}</p>
            </details>`).join("")}
        </div>` : "",
      code: t.code ? codePanel(t.code) : "",
      practice: has(t.problems) ? practicePanel(t.problems) : "",
      resources: has(t.links) ? `
        <p class="muted panel-intro">The best free resources for this topic. Every link opens in a new tab.</p>
        <div class="grid">${t.links.map((l, i) => linkCard(l, c, i)).join("")}</div>` : "",
      videos: `
        <p class="muted panel-intro">Hand-picked channels for this topic, plus a search that always works. Every button opens YouTube in a new tab.</p>
        <div class="grid">${t.resources.map((r, i) => resourceCard(r, c, i)).join("")}${searchCard(t, c, t.resources.length)}</div>`,
    };

    return {
      title: `${t.title}${activeTab.id !== "overview" ? ` (${activeTab.label.replace(/ \(\d+\)$/, "")})` : ""} · ${c.short} · LearnVerse`,
      html: `
        <article class="page container topic" style="${accent(c)}">
          ${crumbs([{ label: "Home", href: href() }, { label: c.short, href: href(c.id) }, { label: t.title }])}

          <header class="topic-head">
            <div class="badge-row">
              <span class="badge ${levelClass(t.level)}">${esc(t.level)}</span>
              <span class="badge">⏱ ${esc(t.duration)}</span>
              <a class="badge badge-link" href="${href(c.id)}">${esc(c.icon)} ${esc(c.short)}</a>
            </div>
            <h1 tabindex="-1">${esc(t.title)}</h1>
            <p class="lead">${esc(t.summary)}</p>
            <div class="btn-row">
              <button class="btn learn-btn ${learned ? "is-learned" : ""}" type="button" data-action="toggle-learned" aria-pressed="${learned}">
                <span class="learn-icon">${learned ? icons.check : icons.circle}</span>
                <span class="learn-label">${learned ? "Learned" : "Mark as learned"}</span>
              </button>
              <button class="btn btn-ghost" type="button" data-action="copy-link">${icons.link} Copy link</button>
            </div>
            <div class="topic-progress">
              <div class="card-row">
                <span class="muted small">Your ${esc(c.short)} progress</span>
                <span class="small" data-role="progress-text"><strong>${LV.progress.count(c)}</strong> / ${c.topics.length} learned</span>
              </div>
              ${meter(LV.progress.count(c), c.topics.length, `${c.name} progress`)}
            </div>
          </header>

          <div class="pills tabs-bar">
            <div class="pills-track" role="tablist" aria-label="${esc(t.title)} sections">
              <span class="pill-indicator" aria-hidden="true"></span>
              ${tabs.map((x) => `
                <button class="pill tab" type="button" role="tab" id="tab-${x.id}" data-tab="${x.id}"
                  aria-controls="panel-${x.id}" aria-selected="${x.id === activeTab.id}" tabindex="${x.id === activeTab.id ? 0 : -1}">${esc(x.label)}</button>`).join("")}
            </div>
          </div>

          <div class="tab-panels">
            ${tabs.map((x, i) => `
              <section class="tab-panel" role="tabpanel" id="panel-${x.id}" aria-labelledby="tab-${x.id}" tabindex="0" ${x.id === activeTab.id ? "" : "hidden"}>
                ${panels[x.id]}
                ${nextTabBtn(i)}
              </section>`).join("")}
          </div>

          <nav class="prev-next" aria-label="More topics in ${esc(c.short)}">
            ${prev
              ? `<a class="card pn" href="${href(c.id, prev.id)}"><span class="muted small">${icons.back} Previous</span><strong>${esc(prev.title)}</strong></a>`
              : `<a class="card pn" href="${href(c.id)}"><span class="muted small">${icons.back} Back to</span><strong>${esc(c.short)} topics</strong></a>`}
            ${next
              ? `<a class="card pn pn-next" href="${href(c.id, next.id)}"><span class="muted small">Next ${icons.arrow}</span><strong>${esc(next.title)}</strong></a>`
              : `<a class="card pn pn-next" href="${href()}"><span class="muted small">Explore ${icons.arrow}</span><strong>All categories</strong></a>`}
          </nav>
        </article>`,
    };
  }

  /* ---------------- 404 ---------------- */
  function renderNotFound() {
    return {
      title: "Page not found · LearnVerse",
      html: `
        <section class="page container not-found">
          <div class="card panel reveal">
            <span class="nf-code">404</span>
            <h1 tabindex="-1">This page drifted into deep space.</h1>
            <p class="muted">The link may be mistyped, or the topic may have moved.</p>
            <div class="btn-row">
              <a class="btn btn-primary" href="${href()}">Back to home</a>
              <button class="btn btn-ghost" type="button" data-action="open-search">${icons.search} Search topics</button>
              <button class="btn btn-ghost" type="button" data-action="surprise">${icons.dice} Surprise me</button>
            </div>
          </div>
        </section>`,
    };
  }

  LV.views = { home: renderHome, category: renderCategory, topic: renderTopic, roadmaps: renderRoadmaps, roadmap: renderRoadmap, notFound: renderNotFound };
})();
