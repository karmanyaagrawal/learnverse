/* =====================================================================
   LearnVerse content: Complete Roadmaps (#/roadmaps)

   Each roadmap has phases; each phase has steps you can tick off
   (progress is saved in this browser). A step can link to a topic in
   LearnVerse with `href: "#/category/topic"`.
   ===================================================================== */
(function () {
  const S = (t, href) => (href ? { t, href } : { t });

  LV.roadmaps = [
    {
      id: "dsa-90-days",
      title: "DSA in 90 Days",
      icon: "🌳",
      accent: "#6366f1",
      duration: "90 days · ~2 hours a day",
      summary: "From your first array problem to interview-ready, one pattern at a time.",
      phases: [
        { label: "Days 1–7", title: "Language & Big-O", steps: [S("Pick one language (C++, Java or Python) and revise its syntax"), S("Learn Big-O and analyse 10 small loops"), S("Read the Arrays topic", "#/dsa/arrays"), S("Solve 5 easy array problems")] },
        { label: "Days 8–14", title: "Arrays & Strings", steps: [S("Study prefix sums and Kadane's algorithm", "#/dsa/arrays"), S("Read the Strings topic", "#/dsa/strings"), S("Solve 10 array and string problems")] },
        { label: "Days 15–21", title: "Hashing & Two Pointers", steps: [S("Hash maps and sets", "#/dsa/hashing"), S("Two pointers pattern", "#/dsa/two-pointers"), S("Solve Two Sum, 3Sum and Container With Most Water")] },
        { label: "Days 22–28", title: "Sliding Window", steps: [S("Fixed and variable windows", "#/dsa/sliding-window"), S("Solve 6 sliding window problems"), S("Revise everything from week 1–3")] },
        { label: "Days 29–35", title: "Linked Lists", steps: [S("Linked list operations", "#/dsa/linked-lists"), S("Fast & slow pointers, reversal, merging"), S("Solve 8 linked list problems")] },
        { label: "Days 36–42", title: "Stacks & Queues", steps: [S("Stacks, queues and deques", "#/dsa/stacks-queues"), S("Monotonic stack problems"), S("Solve 6 stack/queue problems")] },
        { label: "Days 43–49", title: "Recursion & Backtracking", steps: [S("Recursion fundamentals", "#/dsa/recursion-backtracking"), S("Subsets, permutations, combinations"), S("Solve N-Queens or Word Search")] },
        { label: "Days 50–56", title: "Sorting & Binary Search", steps: [S("Merge sort and quick sort", "#/dsa/sorting-searching"), S("Binary search template and search on answer", "#/dsa/binary-search-patterns"), S("Bit manipulation basics", "#/dsa/bit-manipulation")] },
        { label: "Days 57–63", title: "Trees & BST", steps: [S("Traversals and recursion on trees", "#/dsa/trees"), S("BST operations", "#/dsa/bst"), S("Solve 10 tree problems")] },
        { label: "Days 64–70", title: "Heaps & Tries", steps: [S("Heaps and top-K problems", "#/dsa/heaps"), S("Build a trie", "#/dsa/tries"), S("Solve 6 heap/trie problems")] },
        { label: "Days 71–77", title: "Graphs", steps: [S("BFS, DFS, topological sort", "#/dsa/graphs"), S("Dijkstra and Union-Find"), S("Solve 8 graph problems")] },
        { label: "Days 78–84", title: "Greedy & DP", steps: [S("Greedy patterns", "#/dsa/greedy"), S("1-D and 2-D DP", "#/dsa/dynamic-programming"), S("Solve 10 DP problems")] },
        { label: "Days 85–90", title: "Revision & Mocks", steps: [S("Re-solve 20 problems you found hard"), S("Do 3 timed mock interviews", "#/interview/coding-interviews"), S("Revise conceptual DSA questions", "#/interview/dsa-questions")] },
      ],
    },
    {
      id: "ai-engineer",
      title: "AI Engineer Roadmap",
      icon: "🧠",
      accent: "#8b5cf6",
      duration: "6 months · ~10 hours a week",
      summary: "Python and maths, classic ML, deep learning, LLMs, RAG and agents, then shipping to production.",
      phases: [
        { label: "Month 1", title: "Python & Maths", steps: [S("Python for AI: NumPy, pandas, plotting", "#/ai/python-for-ai"), S("Math for ML: linear algebra, calculus, probability", "#/ai/math-for-ml"), S("Analyse a real dataset in a notebook")] },
        { label: "Month 2", title: "Classic Machine Learning", steps: [S("Understand what AI/ML is", "#/ai/what-is-ai-ml"), S("Regression, trees, k-means and evaluation", "#/ai/ml-algorithms"), S("Complete a Kaggle Getting Started competition")] },
        { label: "Month 3", title: "Deep Learning", steps: [S("Neural networks from scratch", "#/ai/neural-networks"), S("Deep learning with PyTorch", "#/ai/deep-learning"), S("Build a CV or NLP project", "#/ai/computer-vision")] },
        { label: "Month 4", title: "Transformers & LLMs", steps: [S("Transformers and attention", "#/ai/transformers"), S("How LLMs work", "#/ai/llms"), S("Prompt engineering", "#/ai/prompt-engineering")] },
        { label: "Month 5", title: "RAG & Agents", steps: [S("RAG and vector databases", "#/ai/rag"), S("Build the RAG project", "#/ai/rag-project"), S("Build an AI agent step by step", "#/ai/build-ai-agent")] },
        { label: "Month 6", title: "Ship It", steps: [S("Fine-tuning basics", "#/ai/fine-tuning"), S("MLOps: serve, monitor, automate", "#/ai/mlops"), S("Deploy one project and write it up on GitHub", "#/careers/github-portfolio")] },
      ],
    },
    {
      id: "placement-6-months",
      title: "Placement Prep in 6 Months",
      icon: "🎯",
      accent: "#eab308",
      duration: "6 months · alongside college",
      summary: "DSA, core subjects, projects, resume and interviews, in a realistic order.",
      phases: [
        { label: "Month 1", title: "Foundations", steps: [S("Choose one language and master it"), S("DSA basics: arrays, strings, hashing", "#/dsa/arrays"), S("Start a daily problem-solving habit")] },
        { label: "Month 2", title: "Core DSA", steps: [S("Two pointers & sliding window", "#/dsa/two-pointers"), S("Linked lists, stacks, recursion", "#/dsa/linked-lists"), S("Binary search patterns", "#/dsa/binary-search-patterns")] },
        { label: "Month 3", title: "Advanced DSA + OS & DBMS", steps: [S("Trees, graphs and DP", "#/dsa/trees"), S("Operating Systems", "#/core-cs/operating-systems"), S("DBMS & SQL", "#/core-cs/dbms")] },
        { label: "Month 4", title: "Networks, OOP & Projects", steps: [S("Computer Networks", "#/core-cs/computer-networks"), S("OOP", "#/core-cs/oop"), S("Build and deploy one solid project", "#/web/deployment")] },
        { label: "Month 5", title: "Profile & Practice", steps: [S("Resume", "#/careers/resume-building"), S("LinkedIn and GitHub profile", "#/careers/linkedin"), S("Aptitude and online assessment practice", "#/interview/online-assessments")] },
        { label: "Month 6", title: "Interviews", steps: [S("Revise OS/DBMS/CN/OOP interview questions", "#/interview/os-questions"), S("Prepare HR answers", "#/interview/behavioral-interviews"), S("Company-wise preparation and applications", "#/interview/company-prep")] },
      ],
    },
    {
      id: "first-hackathon",
      title: "First Hackathon in 2 Weeks",
      icon: "🏆",
      accent: "#f97316",
      duration: "14 days",
      summary: "Go from zero to demo day: team, skills, idea, practice build and pitch.",
      phases: [
        { label: "Days 1–2", title: "Pick an event & team", steps: [S("Find a beginner-friendly hackathon on MLH or Devpost"), S("Form a team of 3–4", "#/hackathons/team-roles"), S("Read how to win hackathons", "#/hackathons/how-to-win-hackathons")] },
        { label: "Days 3–5", title: "Skills sprint", steps: [S("Set up Git and a shared repo", "#/careers/github-portfolio"), S("Practise deploying a tiny app", "#/web/deployment"), S("Learn to call one public API")] },
        { label: "Days 6–8", title: "Ideas & scope", steps: [S("Shortlist ideas", "#/hackathons/project-ideas"), S("Pick one core feature you can demo"), S("Sketch the screens and data flow")] },
        { label: "Days 9–11", title: "Practice build", steps: [S("Build a mini version in one evening"), S("Split work by role and merge often"), S("Deploy it")] },
        { label: "Days 12–13", title: "Pitch & demo", steps: [S("Write a 2-minute pitch", "#/hackathons/pitching"), S("Make 5 simple slides"), S("Rehearse and record a backup demo video")] },
        { label: "Day 14", title: "Event day", steps: [S("Charge everything; pack chargers and snacks"), S("Build the core feature first, then polish"), S("Stop coding early and rehearse the pitch")] },
      ],
    },
  ];
})();
