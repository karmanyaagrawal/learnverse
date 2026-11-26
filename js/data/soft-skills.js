/* LearnVerse content: Personality development (see js/data/_base.js for the field guide) */
(function () {
  const { ch, yt, link, lc, R, finish } = LV.dataHelpers;

  const category =
  {
    id: "personality",
    name: "Personality Development",
    short: "Soft Skills",
    icon: "🗣️",
    accent: "#ec4899",
    tagline: "Skills that turn good engineers into great teammates.",
    topics: [
      {
        id: "communication-skills",
        title: "Communication Skills",
        level: "Beginner",
        duration: "Ongoing",
        summary: "Express ideas clearly, listen well and be understood the first time.",
        explanation: "Good communication means getting your idea across clearly and understanding what others mean. It starts with listening: paying full attention, asking questions and summarising what you heard before replying. When you speak or write, lead with the main point, then give the details, and adapt your language to who you're talking to. Body language and tone often matter as much as your words. For engineers, explaining technical ideas simply to non-technical people is one of the most valuable skills you can build.",
        keyPoints: [
          "Listen to understand, not just to reply.",
          "Lead with your main point, then add supporting detail.",
          "Adjust your language and detail to your audience.",
          "Body language, eye contact and tone carry meaning.",
          "In writing, keep sentences short and use clear structure.",
        ],
        roadmap: [
          { step: "Active listening", detail: "Practise summarising what others say before you respond." },
          { step: "Clear speaking", detail: "Use a simple structure: point, reason, example, point." },
          { step: "Clear writing", detail: "Write short emails and messages with the key point first." },
          { step: "Explain tech simply", detail: "Explain one of your projects to a non-technical friend." },
          { step: "Get feedback", detail: "Record yourself or ask friends where you were unclear." },
        ],
        resources: [
          ch("ted", "Talks on listening, conversation and clear communication."),
          ch("charisma", "Breakdowns of how confident communicators speak."),
          ch("aliabdaal", "Practical tips on clear thinking and communication."),
        ],
        youtubeSearch: yt("communication skills"),
      },
      {
        id: "public-speaking",
        title: "Public Speaking",
        level: "Intermediate",
        duration: "Ongoing",
        summary: "Present with confidence, whether it's a class presentation or a hackathon pitch.",
        explanation: "Public speaking is a skill you can learn, not a talent you're born with. A strong talk has a clear structure: an opening that grabs attention, a few main points, and a memorable ending. Practising out loud, ideally in front of a mirror or friends, is the single best way to improve. Nervousness is normal; slow breathing and preparing your first minute really well help you settle in. Use slides to support what you say, not to read from.",
        keyPoints: [
          "Structure: hook → 2–3 main points → strong close.",
          "Rehearse out loud several times, not just in your head.",
          "Slow down and pause: it makes you sound more confident.",
          "Slides should have few words and big visuals.",
          "Nerves are normal; prepare your opening line perfectly.",
        ],
        roadmap: [
          { step: "Learn structure", detail: "Study how great talks open, organise ideas and close." },
          { step: "Prepare a 3-minute talk", detail: "Pick a topic you know and outline it." },
          { step: "Rehearse and record", detail: "Record yourself and note filler words and pace." },
          { step: "Speak in small groups", detail: "Present in class, clubs or study groups." },
          { step: "Level up", detail: "Join a speaking club, give a tech talk or pitch at a hackathon." },
        ],
        resources: [
          ch("ted", "Thousands of examples of great talks to learn from."),
          ch("charisma", "Analysis of what makes speakers engaging."),
          ch("aliabdaal", "Tips on presenting and explaining ideas clearly."),
        ],
        youtubeSearch: yt("public speaking tips"),
      },
      {
        id: "confidence",
        title: "Confidence",
        level: "Beginner",
        duration: "Ongoing",
        summary: "Build real self-belief through small wins, practice and a healthier mindset.",
        explanation: "Confidence isn't about never feeling nervous; it's about acting even when you do. It grows mostly from evidence: every time you try something hard and survive it, you build proof that you can handle the next thing. Setting small, achievable goals and keeping track of your wins is a reliable way to grow that evidence. Posture, eye contact and speaking at a steady pace also change how others see you, and how you feel. Comparing yourself to others online often hurts confidence, so compare yourself with who you were last month instead.",
        keyPoints: [
          "Confidence comes from action and evidence, not waiting to feel ready.",
          "Small, regular wins build lasting self-belief.",
          "Posture, eye contact and steady speech signal confidence.",
          "Treat mistakes as feedback, not failure.",
          "Compare yourself to your past self, not to others.",
        ],
        roadmap: [
          { step: "Notice your patterns", detail: "Write down situations where you hold back and why." },
          { step: "Small challenges", detail: "Ask one question in class, or message one new person, each week." },
          { step: "Track wins", detail: "Keep a weekly list of things you did well." },
          { step: "Body language", detail: "Practise open posture, eye contact and a steady pace." },
          { step: "Bigger challenges", detail: "Present, lead a project or join a competition." },
        ],
        resources: [
          ch("ted", "Talks on confidence, courage and mindset."),
          ch("charisma", "Practical breakdowns of confident behaviour."),
          ch("aliabdaal", "Mindset and self-improvement advice."),
        ],
        youtubeSearch: yt("how to build self confidence"),
      },
      {
        id: "time-management",
        title: "Time Management",
        level: "Beginner",
        duration: "2 weeks",
        summary: "Balance classes, coding practice, projects and rest without burning out.",
        explanation: "Time management is about spending your limited hours on what matters most. A simple way to start is to write down everything you need to do, then sort it by importance and urgency, for example with the Eisenhower matrix. Time-blocking means planning specific slots in your calendar for deep work, such as DSA practice or project building. Techniques like Pomodoro, 25 minutes of focus followed by a short break, help you beat procrastination. Protecting sleep and rest isn't wasted time; it's what keeps your focus sharp.",
        keyPoints: [
          "Write tasks down: your brain is for thinking, not storing lists.",
          "Prioritise by importance, not just urgency.",
          "Block time on your calendar for focused deep work.",
          "Pomodoro (25 min focus + 5 min break) beats procrastination.",
          "Reduce distractions: phone in another room while studying.",
        ],
        roadmap: [
          { step: "Audit your week", detail: "Track how you actually spend your time for 3 days." },
          { step: "Choose a system", detail: "Pick one to-do app or a notebook and use it daily." },
          { step: "Prioritise", detail: "Sort tasks with the Eisenhower matrix each morning." },
          { step: "Time-block", detail: "Schedule deep-work blocks for study and projects." },
          { step: "Review weekly", detail: "Every Sunday, review what worked and plan the next week." },
        ],
        resources: [
          ch("aliabdaal", "Evidence-based productivity and time management advice."),
          ch("ted", "Talks on procrastination, focus and priorities."),
          ch("charisma", "Habits and discipline from high performers."),
        ],
        youtubeSearch: yt("time management for students"),
      },
      {
        id: "teamwork-leadership",
        title: "Teamwork & Leadership",
        level: "Intermediate",
        duration: "Ongoing",
        summary: "Work well with others, resolve conflicts and lead projects to the finish line.",
        explanation: "Almost all real engineering happens in teams, so working well with others matters as much as technical skill. Good teammates communicate early, keep their promises and give credit generously. Leadership isn't just a title: it means taking ownership, setting clear goals and helping everyone do their best work. When conflicts happen, focus on the problem instead of the person, and listen to understand other viewpoints. College clubs, group projects and hackathons are great places to practise these skills.",
        keyPoints: [
          "Communicate early, especially when you're stuck or running late.",
          "Agree on clear roles, goals and deadlines at the start.",
          "Give specific, kind feedback and accept feedback openly.",
          "Resolve conflict by focusing on the problem, not the person.",
          "Leaders take ownership and make others successful.",
        ],
        roadmap: [
          { step: "Be a reliable teammate", detail: "Deliver on time and update your team regularly." },
          { step: "Learn to give feedback", detail: "Practise specific, kind and actionable feedback." },
          { step: "Run a small project", detail: "Lead a group assignment or a weekend build." },
          { step: "Handle conflict", detail: "Learn simple techniques for disagreeing productively." },
          { step: "Take on leadership", detail: "Lead a club team, an event or a hackathon team." },
        ],
        resources: [
          ch("ted", "Talks on leadership, trust and great teams."),
          ch("charisma", "How strong leaders communicate and inspire."),
          ch("aliabdaal", "Advice on collaboration, habits and personal growth."),
        ],
        youtubeSearch: yt("teamwork and leadership skills"),
      },
    ],
  };

  finish(category, {
    links: {
      "communication-skills": [link("TED Talks", "https://www.ted.com/talks", "Thousands of examples of clear communication."), R.ocw],
      "public-speaking": [link("Toastmasters International", "https://www.toastmasters.org/", "Find a public-speaking club near you."), link("TED Talks", "https://www.ted.com/talks", "Learn from great speakers.")],
      confidence: [link("TED Talks", "https://www.ted.com/talks", "Talks on confidence and mindset.")],
      "time-management": [link("TED Talks", "https://www.ted.com/talks", "Talks on focus, habits and procrastination.")],
      "teamwork-leadership": [link("TED Talks", "https://www.ted.com/talks", "Talks on leadership and teams."), R.ocw],
    },
  });
})();
