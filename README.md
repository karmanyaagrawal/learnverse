# LearnVerse

A learning hub for engineering students. Plain HTML, CSS and JavaScript: no frameworks, no build step.

## Run

Double-click `index.html`, or serve the folder:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Files

| File | What it does |
|---|---|
| `index.html` | Page shell: navbar, `<main id="app">`, footer, search modal |
| `css/styles.css` | Theme tokens (dark + light), glass cards, hero, animations, responsive |
| `js/data/_base.js` | Content helpers, YouTube channel list, allow-list of resource sites, field guide |
| `js/data/<category>.js` | **All learning content**, one file per category (`ai`, `dsa`, `core-cs`, `web`, `soft-skills`, `hackathons`, `careers`, `interview`) |
| `js/data/roadmaps.js` | The four Complete Roadmaps (`#/roadmaps`) |
| `js/progress.js` | "Mark as learned" progress, saved in localStorage |
| `js/background.js` | Animated hero canvas (starfield, particles, aurora) |
| `js/router.js` | Hash routing: `#/`, `#/dsa`, `#/dsa/trees` |
| `js/views.js` | HTML for the home, category, topic and 404 pages |
| `js/fx.js` | Micro-interactions: card tilt/shine/border, magnetic buttons, ripples, custom cursor, confetti, slot machine, animated lists, count-ups |
| `js/app.js` | Theme toggle, search, pill tabs, filters, scroll animations |

## Add a topic

Open the category's file in `js/data/` (e.g. `js/data/dsa.js`) and add an object to its `topics` array. If that file has an `order` list at the bottom, add the new id there too. The full field guide is at the top of `js/data/_base.js`.

```js
{
  id: "tries",                        // lowercase-with-dashes, used in the URL: #/dsa/tries
  title: "Tries",
  level: "Intermediate",              // Beginner | Intermediate | Advanced
  duration: "1 week",
  summary: "One line shown on the card.",
  explanation: "4–6 beginner-friendly sentences.",
  keyPoints: ["Point one", "Point two", "Point three", "Point four"],
  roadmap: [
    { step: "Step name", detail: "What to learn in this step." }
  ],
  resources: [
    ch("takeuforward", "Why this channel helps for this topic."),   // keys are listed in CH at the top
  ],
  youtubeSearch: yt("trie data structure"),   // -> https://www.youtube.com/results?search_query=trie+data+structure
  links: [R.neetcode, link("Title", "https://roadmap.sh/…", "short note")],  // best free resources
  // optional, each adds a tab:
  // subtopics: [{ title, points: [] }], walkthrough: [{ title, detail, code }], qa: [{ q, a }],
  // code: { title, cpp, java, python }, problems: [lc("Two Sum", "two-sum", "Easy")]
}
```

**Roadmap timeline labels** (Week 1, Weeks 2–3, Day 4…) are worked out from `duration`. Add `when: "Week 3"` to a step to set one by hand.

**Links:** `link()` only accepts sites on the `ALLOWED` list in `_base.js`, and the page throws an error on load if you add one that isn't. Add the domain there first, and only for well-known, stable sites. If you're not sure a deep link exists, link the site's main page.

**Channels:** all YouTube channels live in the `CH` list at the top of `_base.js`. To add one, add `key: { channel: "Name", handle: "YouTubeHandle" }` and use `ch("key", "note")`.

**Roadmaps:** edit `js/data/roadmaps.js`. Each phase has steps; `href: "#/dsa/trees"` makes a step link to a topic. Ticks are saved per browser under `learnverse-roadmaps`.

**Project ideas:** any topic can have a `projects` array (see Hackathons → Project Ideas). Each project has `title`, `domain`, `difficulty`, `problem`, `solution` and `techStack`, and they're shown as filterable cards.

## Add a category

Copy one of the category files in `js/data/`, change its `id`, `name`, `short` (the pill label), `icon`, `accent` (a hex colour) and `tagline`, and add a `<script>` tag for it in `index.html` next to the others (scripts load in display order). It appears automatically on the home page, as a planet, in the pill tabs and in search.

## Features

- **Live search** filters topics from every category as you type, both in the results grid and in a quick-pick dropdown
- **Topic tabs** (Overview · Key Points · Roadmap · Videos). Each tab has its own link, e.g. `#/dsa/trees/roadmap`
- **Mark as learned** saves progress in `localStorage` (`learnverse-progress`) and shows a progress bar on each category card
- **Hackathon ideas** open in a modal with **Copy idea**, plus previous/next
- **Surprise me** (navbar, hero, category pages) opens a random topic you haven't learned yet
- **Card → page transitions**: the clicked card expands to fill the screen and becomes the new page; Back shrinks it into the same card (Web Animations API, all modern browsers)

## Motion

- **Intro loader** (`js/intro.js`): particles form the logo, then explode to reveal the page. Plays on the first visit only. To see it again, run `localStorage.removeItem("learnverse-intro-v1")` in the browser console and reload. Click or press any key to skip.
- **Headline**: letters rise in one by one (blur → sharp), then a light sweeps across.
- **Hero canvas** (`js/background.js`): stars and particles move away from the cursor, a soft light follows it, layers move at different speeds as you scroll, and a shooting star crosses every few seconds.
- **Scroll**: sections fade, slide and scale in with a stagger, and a glowing line at the top shows how far you've scrolled.
- With **Reduce Motion** turned on in the OS, all of this is switched off: no intro, no letter animation, no card expansion and a still background.

## Keyboard

- `/` focuses search from anywhere
- `↑` `↓` `Enter` `Esc` work in search results
- `←` `→` `Home` `End` move between pills and tabs
- `←` `→` flip between ideas in the idea modal; `Esc` closes it
