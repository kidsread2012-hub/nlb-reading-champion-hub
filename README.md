# kidsREAD Volunteer Learning Hub

A self-paced training site for NLB kidsREAD reading volunteers: nine learning
modules, a Sound Library, a Video Library, scenario practice, a Coach with
prepared answers, and a child reading assessment tool.

React + Tailwind + Vite. There is no login, no database server and no outside
AI service. All content is stored in this repository as JSON files.

---

## Where things live

| What | Where |
| ---- | ----- |
| Learning Hub content | `public/content/learning/*.json` (see below) |
| Clubs (assessment club picker) | `content/clubs.json` |
| Source notes for the Coach's answers | `content/coach-knowledge.json` (reference only; the site does not read it) |
| Recordings | `public/audio/*.mp3`, listed in `audio.json` |
| Resource library | `src/data/resources.js` |
| Assessment sections | `src/data/assessmentConfig.js` (display) and `shared/assessmentScoring.js` (scoring) |
| How the Coach finds an answer | `src/lib/coach.js` |
| Volunteer progress, saved sounds, Coach history | Each volunteer's own browser (`src/services/`) |

---

## Editing the Learning Hub content

The site reads these files each time it opens, so they can be changed on the
host without rebuilding. On Vercel, push the change to GitHub.

| File in `public/content/learning/` | Holds |
| ---------------------------------- | ----- |
| `modules.json`    | Course text, the nine modules and their screens |
| `activities.json` | Interactive activities |
| `questions.json`  | Knowledge check questions, answers and feedback |
| `sounds.json`     | Sound Library levels, categories, groups and entries |
| `words.json`      | Example words, how each splits into sounds, and its recording |
| `guidance.json`   | Volunteer tips. `{spelling}` is replaced by the sound's title |
| `audio.json`      | Every recording. `url: null` means it is still to come |
| `videos.json`     | Video details. `source: null` shows a labelled placeholder |
| `scenarios.json`  | Scenario questions and step-by-step rehearsals |
| `coach.json`      | The Coach's topics, answers, synonyms and safeguarding rules |

The files point to each other by `id`, so each word, recording and tip is
written once.

- **Recordings:** put the file in `public/audio/` and add its address to
  `audio.json`. The app never generates pronunciation. A question that needs a
  missing recording does not count until the recording is added.
- **Videos:** use `{ "type": "file", "url": "…" }` or
  `{ "type": "youtube", "id": "…" }`. `captions` is the address of a WebVTT file.
- **Screens** can be `intro`, `objectives`, `lesson`, `visual`, `video`,
  `practice`, `check` or `summary`. `body` is Markdown.
- **Words:** `graphemes` splits a word by sound, so "ship" is `["sh", "i", "p"]`.
- **Drafts:** scenarios and Coach answers have `"status": "draft"`. Remove it once
  the kidsREAD team has approved the item. The draft notice disappears when none
  are left.
- Raise `version` in `modules.json` only to make everyone's progress start afresh.

### The Coach

The Coach compares a question with each `question` and `alsoAsked` in
`coach.json`, and with the Sound Library, inside the volunteer's browser. Below
a set score it says that it has no prepared answer. To teach it a new answer,
add an item to `answers`. To help it recognise different wording, add to
`alsoAsked` or `synonyms`.

`safeguarding.rules` are checked first. A message matches a rule when it contains
a phrase from every group in `all`; `*` matches the rest of a word. Matching
messages get the fixed `safeguarding.response` and are not saved.

Run `npm run check:content` after editing to catch broken links and typing slips.
It also lists what is still to come and still in draft.

---

## Running it on your computer

Needs Node.js 20.11 or newer.

```bash
npm install
npm run dev        # development, with live reload, on http://localhost:5173
```

```bash
npm run preview    # production build served by server/standalone.js on http://localhost:3000
```

---

## Deploying

### Vercel (recommended)

1. On [vercel.com](https://vercel.com), choose **Add New → Project** and import
   this GitHub repository. Vercel reads `vercel.json`, so no build settings
   need changing.
2. Deploy. Every push to the connected branch redeploys automatically.

### Any other Node.js host (e.g. RabbitDeploy, Render, Railway, a VPS)

- Build command: `npm install && npm run build`
- Start command: `npm start` (listens on `$PORT`, default 3000)

### A static-only host

Upload the `dist/` folder after `npm run build`, and send unknown paths to
`index.html`.
