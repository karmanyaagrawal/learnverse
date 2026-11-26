/* LearnVerse content: Career & placements (see js/data/_base.js for the field guide) */
(function () {
  const { ch, yt, link, lc, R, finish } = LV.dataHelpers;

  const category =
  {
    id: "careers",
    name: "Career & Placements",
    short: "Careers",
    icon: "🚀",
    accent: "#22c55e",
    tagline: "Turn your skills into internships and offers.",
    topics: [
      {
        id: "resume-building",
        title: "Resume Building",
        level: "Beginner",
        duration: "1 week",
        summary: "Write a one-page resume that gets past filters and impresses recruiters.",
        explanation: "Your resume is often the first and only thing a recruiter sees, usually for less than a minute. For students and freshers, keep it to one page with clear sections: education, skills, projects, experience and achievements. Write each bullet point as an achievement, starting with an action verb and including a result or number where possible. Many companies use applicant tracking systems (ATS) that scan for keywords, so use a simple layout and match the words in the job description. Tailor your resume slightly for each role you apply to.",
        keyPoints: [
          "One page, clean layout, easy to scan in 30 seconds.",
          "Start bullets with action verbs: built, designed, improved, led.",
          "Quantify impact: “reduced load time by 40%”.",
          "Use a simple, ATS-friendly format without tables or images.",
          "Put your strongest projects first and link to GitHub and live demos.",
        ],
        roadmap: [
          { step: "Gather material", detail: "List all projects, internships, skills and achievements." },
          { step: "Pick a template", detail: "Choose a simple, single-column, ATS-friendly template." },
          { step: "Write strong bullets", detail: "Action verb + what you did + measurable result." },
          { step: "Get reviews", detail: "Ask seniors, mentors or career-cell staff for feedback." },
          { step: "Tailor and update", detail: "Adjust keywords for each role and update after every project." },
        ],
        resources: [
          ch("takeuforward", "Resume advice for software engineering roles."),
          ch("apnacollege", "Resume tips and reviews for students."),
          ch("aliabdaal", "General career and personal branding advice."),
        ],
        youtubeSearch: yt("resume tips for freshers software engineer"),
      },
      {
        id: "linkedin",
        title: "LinkedIn",
        level: "Beginner",
        duration: "1 week",
        summary: "Build a profile that recruiters find, and a network that opens doors.",
        explanation: "LinkedIn is where recruiters search for candidates and where professionals share their work. A strong profile has a clear photo, a headline that says what you do and want, and an About section that tells your story in a few lines. Add your projects, skills, certifications and experience with links so people can see your work. Connect with classmates, seniors, alumni and people at companies you admire, ideally with a short personal note. Posting about what you're learning or building helps people notice you over time.",
        keyPoints: [
          "Use a clear headline, e.g. “CS Student · Full-Stack Developer · Open to Internships”.",
          "Write a short About section focused on skills and goals.",
          "Feature your best projects with links and screenshots.",
          "Personalise connection requests with a one-line note.",
          "Share what you learn or build regularly.",
        ],
        roadmap: [
          { step: "Profile basics", detail: "Photo, banner, headline and custom profile URL." },
          { step: "Content", detail: "About section, experience, projects, skills and certifications." },
          { step: "Network", detail: "Connect with classmates, alumni, seniors and recruiters." },
          { step: "Engage", detail: "Comment thoughtfully on posts in your field." },
          { step: "Post", detail: "Share a project or learning update every couple of weeks." },
        ],
        resources: [
          ch("aliabdaal", "Advice on personal branding and online presence."),
          ch("apnacollege", "LinkedIn tips for students and freshers."),
          ch("codewithharry", "Career guidance for developers."),
        ],
        youtubeSearch: yt("linkedin profile tips for students"),
      },
      {
        id: "github-portfolio",
        title: "GitHub Portfolio",
        level: "Beginner",
        duration: "1 week",
        summary: "Show your skills with clean repositories and a profile that tells your story.",
        explanation: "Your GitHub profile is proof of what you can build, and recruiters often check it. Start with a profile README that introduces you, your skills and your best projects. Pin your strongest four to six repositories, and give each one a good README with a description, screenshots, setup steps and a live demo link. Commit regularly with clear messages, because a steady history shows consistent work. Quality matters more than quantity: a few well-documented, deployed projects beat dozens of unfinished ones.",
        keyPoints: [
          "Create a profile README that introduces you.",
          "Pin your 4–6 best projects.",
          "Every project needs a README: what, why, screenshots, how to run, live link.",
          "Write clear commit messages and commit regularly.",
          "A few polished, deployed projects beat many unfinished ones.",
        ],
        roadmap: [
          { step: "Git basics", detail: "Commit, branch, merge, push and pull requests." },
          { step: "Profile README", detail: "Add an introduction, skills and links." },
          { step: "Polish projects", detail: "Clean code, add READMEs and screenshots, deploy demos." },
          { step: "Pin and organise", detail: "Pin your best work and archive old experiments." },
          { step: "Keep building", detail: "Add a meaningful project every month or two." },
        ],
        resources: [
          ch("freecodecamp", "Complete Git and GitHub courses."),
          ch("codewithharry", "Git and GitHub tutorials for beginners in Hindi."),
          ch("fireship", "Quick tips on Git and developer workflows."),
        ],
        youtubeSearch: yt("github profile portfolio tips"),
      },
      {
        id: "internships",
        title: "Internships",
        level: "Intermediate",
        duration: "Ongoing",
        summary: "Find, apply for and make the most of internships while you're still studying.",
        explanation: "Internships give you real work experience, help you decide what you enjoy, and often lead to full-time offers. Start looking early, often months before the internship begins, on job portals, company career pages, LinkedIn and through your college placement cell. Referrals from seniors or alumni greatly increase your chances, so build those connections politely. Prepare for coding tests and interviews the same way you would for placements. Once you're in, ask questions, take ownership of your tasks, and keep notes of what you build for your resume.",
        keyPoints: [
          "Start applying early: many internships recruit months in advance.",
          "Referrals greatly increase your chance of an interview.",
          "Tailor your resume and write a short, specific cover note.",
          "Startups often give more responsibility; big companies give structure.",
          "During the internship, communicate often and document your impact.",
        ],
        roadmap: [
          { step: "Get ready", detail: "Have a strong resume, GitHub and LinkedIn profile." },
          { step: "Find openings", detail: "Track roles on job portals, career pages and LinkedIn in a spreadsheet." },
          { step: "Ask for referrals", detail: "Reach out politely to seniors and alumni at target companies." },
          { step: "Prepare & apply", detail: "Practise coding tests and apply consistently every week." },
          { step: "Excel in the role", detail: "Set goals with your mentor and aim for a return offer." },
        ],
        resources: [
          ch("apnacollege", "Internship guidance for college students."),
          ch("takeuforward", "Preparation strategy for internships and placements."),
          ch("codewithharry", "Career tips for student developers."),
        ],
        youtubeSearch: yt("how to get an internship as a student"),
      },
      {
        id: "open-source",
        title: "Open Source",
        level: "Intermediate",
        duration: "Ongoing",
        summary: "Contribute to real-world projects, learn from experienced developers and get noticed.",
        explanation: "Open source software is code that anyone can read, use and improve, and contributing to it is a great way to learn how real projects work. You can start small by fixing typos in documentation, improving examples or tackling issues labelled “good first issue”. The usual workflow is to fork the repository, create a branch, make your change and open a pull request for the maintainers to review. Read the project's contributing guide and be patient and polite, since maintainers are often volunteers. Programmes like Google Summer of Code and Hacktoberfest help beginners get started.",
        keyPoints: [
          "Start with documentation fixes and “good first issue” labels.",
          "Workflow: fork → branch → commit → pull request → review.",
          "Read CONTRIBUTING.md and follow the project's style.",
          "Communicate on the issue before starting big changes.",
          "GSoC, Hacktoberfest and similar programmes welcome beginners.",
        ],
        roadmap: [
          { step: "Learn Git & GitHub", detail: "Forking, branching, pull requests and resolving conflicts." },
          { step: "Find a project", detail: "Pick a tool you already use, in a language you know." },
          { step: "First contribution", detail: "Fix documentation or a good first issue." },
          { step: "Grow", detail: "Take on bigger issues and review others' pull requests." },
          { step: "Join a programme", detail: "Apply to Google Summer of Code or a similar programme." },
        ],
        resources: [
          ch("freecodecamp", "Guides to making your first open source contribution."),
          ch("codewithharry", "Open source and GitHub tutorials for beginners."),
          ch("mlh", "Open source fellowships and community programmes."),
        ],
        youtubeSearch: yt("open source contribution for beginners"),
      },
    ],
  };

  finish(category, {
    links: {
      "resume-building": [link("Tech Interview Handbook: Resume", "https://www.techinterviewhandbook.org/", "Free guide to software engineering resumes."), link("GitHub Skills", "https://skills.github.com/", "Make your GitHub link worth clicking.")],
      linkedin: [link("LinkedIn", "https://www.linkedin.com/", "Build your profile and network."), link("Tech Interview Handbook", "https://www.techinterviewhandbook.org/", "Career and job-search advice.")],
      "github-portfolio": [link("GitHub Skills", "https://skills.github.com/", "Free interactive GitHub courses."), link("Pro Git (free book)", "https://git-scm.com/book/en/v2", "The official Git book."), R.roadmapGit],
      internships: [link("Tech Interview Handbook", "https://www.techinterviewhandbook.org/", "From applications to offers."), R.leetcode, R.gfg],
      "open-source": [link("First Contributions (GitHub)", "https://github.com/firstcontributions/first-contributions", "Make your first pull request step by step."), link("Hacktoberfest", "https://hacktoberfest.com/", "Yearly open source event for beginners."), link("Google Summer of Code", "https://summerofcode.withgoogle.com/", "Paid open source mentorship programme.")],
    },
    channels: {
      "open-source": [ch("kunal", "Open source and DevOps for beginners, by an active contributor.")],
      "github-portfolio": [ch("kunal", "Git and GitHub explained clearly.")],
    },
  });
})();
