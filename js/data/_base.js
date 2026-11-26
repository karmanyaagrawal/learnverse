/* =====================================================================
   LearnVerse content: shared helpers. Load this before the category files.

   FILES
     js/data/_base.js         helpers, YouTube channels, link allowlist (this file)
     js/data/<category>.js    one file per category, loaded in display order
     js/data/roadmaps.js      the "Complete Roadmaps" page

   TOPIC FIELDS (inside a category's `topics` array)
     id, title, level ("Beginner" | "Intermediate" | "Advanced"), duration ("2 weeks"),
     summary, explanation (4–6 sentences), keyPoints (4–6),
     roadmap        ordered steps { step, detail }. Shown as a Week 1, Week 2…
                    timeline. Labels come from `duration` automatically; add
                    `when: "Week 3"` to a step to set one by hand.
     resources      YouTube channels: ch("key", "why it helps")
     youtubeSearch  yt("search words"): always-working fallback link
     links          best free resources: link("Title", "https://…", "note")
   OPTIONAL FIELDS (each adds a tab to the topic page)
     subtopics      [{ title, points: [] }]                       → Subtopics tab
     walkthrough    [{ title, detail, code? }]                    → Walkthrough tab
     qa             [{ q, a }]                                    → Q&A tab
     compare        { columns: [{ title, icon, points: [] }] }    → Companies tab
     code           { cpp, java, python, title }                  → Code tab
     problems       [lc("Two Sum", "two-sum", "Easy")]            → Practice tab
     projects       hackathon ideas                               → Ideas tab

   RULES FOR LINKS
     Only well-known, stable sites (see ALLOWED below). If you're not sure a
     deep link exists, link the site's main page instead.
   ===================================================================== */
window.LV = window.LV || {};

(function () {
  /* ---------- YouTube channels (https://www.youtube.com/@handle) ---------- */
  const CH = {
    // AI / ML
    "3blue1brown":    { channel: "3Blue1Brown",          handle: "3blue1brown" },
    karpathy:         { channel: "Andrej Karpathy",      handle: "AndrejKarpathy" },
    statquest:        { channel: "StatQuest",            handle: "statquest" },
    krishnaik:        { channel: "Krish Naik",           handle: "krishnaik06" },
    deeplearningai:   { channel: "DeepLearning.AI",      handle: "DeepLearningAI" },
    ibm:              { channel: "IBM Technology",       handle: "IBMTechnology" },
    // DSA
    takeuforward:     { channel: "take U forward",       handle: "takeUforward" },
    neetcode:         { channel: "NeetCode",             handle: "NeetCode" },
    abdulbari:        { channel: "Abdul Bari",           handle: "abdul_bari" },
    fiset:            { channel: "WilliamFiset",         handle: "WilliamFiset-videos" },
    apnacollege:      { channel: "Apna College",         handle: "ApnaCollegeOfficial" },
    kunal:            { channel: "Kunal Kushwaha",       handle: "KunalKushwaha" },
    jenny:            { channel: "Jenny's Lectures CS IT", handle: "JennyslecturesCSIT" },
    // Core CS & system design
    gatesmashers:     { channel: "Gate Smashers",        handle: "GateSmashers" },
    bytebytego:       { channel: "ByteByteGo",           handle: "ByteByteGo" },
    // Web development
    freecodecamp:     { channel: "freeCodeCamp.org",     handle: "freecodecamp" },
    fireship:         { channel: "Fireship",             handle: "Fireship" },
    codewithharry:    { channel: "CodeWithHarry",        handle: "CodeWithHarry" },
    // Personality & communication
    ted:              { channel: "TED",                  handle: "TED" },
    charisma:         { channel: "Charisma on Command",  handle: "CharismaonCommand" },
    aliabdaal:        { channel: "Ali Abdaal",           handle: "aliabdaal" },
    // Hackathons & startups
    yc:               { channel: "Y Combinator",         handle: "YCombinator" },
    mlh:              { channel: "Major League Hacking", handle: "MLHacks" },
  };

  /* ---------- Sites allowed for "Best free resources" ---------- */
  const ALLOWED = [
    "roadmap.sh", "takeuforward.org", "neetcode.io", "leetcode.com", "www.geeksforgeeks.org",
    "cs50.harvard.edu", "huggingface.co", "developers.google.com", "www.kaggle.com",
    "developer.mozilla.org", "www.freecodecamp.org", "course.fast.ai", "pytorch.org",
    "www.khanacademy.org", "ocw.mit.edu", "pages.cs.wisc.edu", "sqlbolt.com", "beej.us",
    "github.com", "hacktoberfest.com", "summerofcode.withgoogle.com", "mlh.io", "devpost.com",
    "git-scm.com", "skills.github.com", "www.deeplearning.ai", "madewithml.com", "arxiv.org",
    "jalammar.github.io", "cs231n.stanford.edu", "web.stanford.edu", "www.indiabix.com",
    "react.dev", "docs.python.org", "numpy.org", "pandas.pydata.org", "scikit-learn.org",
    "javascript.info", "web.dev", "www.postgresql.org", "docs.docker.com",
    "www.ted.com", "www.toastmasters.org", "www.ycombinator.com", "www.techinterviewhandbook.org",
    "www.linkedin.com", "docs.github.com",
  ];

  const ch = (key, note) => {
    const c = CH[key];
    if (!c) throw new Error(`data: unknown channel "${key}"`);
    return { channel: c.channel, url: `https://www.youtube.com/@${c.handle}`, note };
  };
  const yt = (q) => "https://www.youtube.com/results?search_query=" + q.trim().split(/\s+/).map(encodeURIComponent).join("+");
  const link = (title, url, note = "") => {
    const host = new URL(url).hostname;
    if (!url.startsWith("https://") || !ALLOWED.includes(host)) throw new Error(`data: link not on the allowlist: ${url}`);
    return { title, url, note, host: host.replace(/^www\./, "") };
  };
  // LeetCode problem by its URL slug
  const lc = (title, slug, level) => ({ title, url: `https://leetcode.com/problems/${slug}/`, level });

  /* ---------- Frequently used free resources ---------- */
  const R = {
    roadmapCS: link("roadmap.sh: Computer Science", "https://roadmap.sh/computer-science", "A complete, free CS learning path."),
    roadmapDSA: link("roadmap.sh: Data Structures & Algorithms", "https://roadmap.sh/datastructures-and-algorithms", "What to learn and in what order."),
    roadmapAI: link("roadmap.sh: AI Engineer", "https://roadmap.sh/ai-engineer", "The full AI engineer path."),
    roadmapBackend: link("roadmap.sh: Backend", "https://roadmap.sh/backend", "The backend developer path."),
    roadmapFrontend: link("roadmap.sh: Frontend", "https://roadmap.sh/frontend", "The frontend developer path."),
    roadmapSD: link("roadmap.sh: System Design", "https://roadmap.sh/system-design", "Every system design concept, in order."),
    roadmapSQL: link("roadmap.sh: SQL", "https://roadmap.sh/sql", "SQL from basics to advanced."),
    roadmapPython: link("roadmap.sh: Python", "https://roadmap.sh/python", "A structured Python path."),
    roadmapPrompt: link("roadmap.sh: Prompt Engineering", "https://roadmap.sh/prompt-engineering", "Prompting concepts and techniques."),
    roadmapMLOps: link("roadmap.sh: MLOps", "https://roadmap.sh/mlops", "Deploying and running ML in production."),
    roadmapGit: link("roadmap.sh: Git & GitHub", "https://roadmap.sh/git-github", "Version control from zero."),
    roadmapJS: link("roadmap.sh: JavaScript", "https://roadmap.sh/javascript", "The JavaScript path."),
    roadmapReact: link("roadmap.sh: React", "https://roadmap.sh/react", "The React path."),
    striver: link("Striver's A2Z DSA Sheet (takeuforward.org)", "https://takeuforward.org/", "Step-by-step DSA sheet with video solutions."),
    neetcode: link("NeetCode Practice", "https://neetcode.io/practice", "Curated problems grouped by pattern."),
    leetcode: link("LeetCode", "https://leetcode.com/", "Practise problems and contests."),
    gfg: link("GeeksforGeeks", "https://www.geeksforgeeks.org/", "Articles and practice for every CS topic."),
    cs50: link("Harvard CS50", "https://cs50.harvard.edu/x/", "The famous free intro to computer science."),
    cs50ai: link("CS50's Intro to AI with Python", "https://cs50.harvard.edu/ai/", "Search, ML and neural networks, with projects."),
    cs50py: link("CS50's Intro to Programming with Python", "https://cs50.harvard.edu/python/", "Python from scratch."),
    cs50sql: link("CS50's Intro to Databases with SQL", "https://cs50.harvard.edu/sql/", "Databases and SQL, free."),
    cs50web: link("CS50's Web Programming", "https://cs50.harvard.edu/web/", "Full-stack web development."),
    hf: link("Hugging Face Learn", "https://huggingface.co/learn", "Free courses on LLMs, agents, diffusion and more."),
    mlcc: link("Google Machine Learning Crash Course", "https://developers.google.com/machine-learning/crash-course", "Google's fast-paced, practical intro to ML."),
    kaggle: link("Kaggle Learn", "https://www.kaggle.com/learn", "Short, hands-on courses with notebooks."),
    mdn: link("MDN Web Docs", "https://developer.mozilla.org/", "The reference for HTML, CSS and JavaScript."),
    fcc: link("freeCodeCamp", "https://www.freecodecamp.org/learn", "Free interactive certifications."),
    ocw: link("MIT OpenCourseWare", "https://ocw.mit.edu/", "Free MIT course materials."),
  };

  /* ---------- finish(): merge extras, order topics, register the category ---------- */
  // extras: { order: [ids], links: { id: [link] }, channels: { id: [ch] }, code: { id: {…} }, problems: { id: [lc] } }
  function finish(category, extras = {}) {
    const { order, links = {}, channels = {}, code = {}, problems = {} } = extras;
    category.topics.forEach((t) => {
      if (links[t.id]) t.links = [...(t.links || []), ...links[t.id]];
      if (channels[t.id]) t.resources = [...t.resources, ...channels[t.id].filter((c) => !t.resources.some((r) => r.url === c.url))];
      if (code[t.id]) t.code = code[t.id];
      if (problems[t.id]) t.problems = problems[t.id];
      t.links = t.links || [];
    });
    if (order) {
      const missing = category.topics.filter((t) => !order.includes(t.id)).map((t) => t.id);
      if (missing.length) throw new Error(`data: ${category.id} order is missing ${missing.join(", ")}`);
      category.topics.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    }
    LV.data.categories.push(category);
  }

  LV.channels = CH;
  LV.yt = yt;
  LV.data = { categories: [] };
  LV.dataHelpers = { ch, yt, link, lc, R, finish, ALLOWED };
})();
