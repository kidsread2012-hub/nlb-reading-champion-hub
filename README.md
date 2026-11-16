# NLB Reading Champion Hub

An all-in-one training platform for NLB kidsREAD reading volunteers: self-paced
learning modules, a student assessment tool, and a personalised AI coach.

React + Tailwind + Vite, with two small server routes for the AI features. It
no longer depends on Base44: all content lives in this repository, and the site
can be hosted on Vercel or on any host that runs Node.js.

---

## Where things live

| What                              | Where                                   |
| --------------------------------- | --------------------------------------- |
| Learning modules (text, quizzes)  | `content/modules.json`                  |
| Clubs (assessment club picker)    | `content/clubs.json`                    |
| AI Coach knowledge base           | `content/coach-knowledge.json`          |
| Letter-sound audio clips          | `public/audio/*.mp3` (mapped in `src/data/letterSounds.js`) |
| Resource library                  | `src/data/resources.js`                 |
| Assessment sections               | `src/data/assessmentConfig.js` (display) and `shared/assessmentScoring.js` (scoring) |
| AI Coach and pop-quiz prompts     | `shared/coachPrompts.js`, `shared/checkpointPrompts.js` |
| AI server code                    | `server/ai.js`                          |
| Volunteer progress, chat history  | Stored in each volunteer's browser (`src/services/localProgress.js`) |

To change a module, edit `content/modules.json` and push to GitHub; the host
rebuilds the site automatically. Modules are shown in `order`; `content` is
Markdown, and `checkpoints` become the pop quizzes.

---

## How the app is put together

```
src/            the website (React)
  services/     data access: appAdapter.js (content + AI calls), localProgress.js
content/        programme content as JSON files
shared/         logic used by both the website and the server (scoring, prompts)
server/
  ai.js         AI Coach + pop-quiz options (calls the Claude API)
  node-handler.js  connects ai.js to Node's HTTP server
  standalone.js    full Node server: serves the site + /api (for non-Vercel hosts)
api/            Vercel wrappers around server/ai.js
```

The website only talks to its own routes:

- `POST /api/chat-with-coach` → `{ message, conversation_history, assessment_context, practice_context }` → `{ response }`
- `POST /api/checkpoint-options` → `{ prompt, model_answer }` → `{ options, explanation }`

Assessment scoring runs in the browser; there is no login and no database.

---

## Settings (environment variables)

| Name                | Required | What it does |
| ------------------- | -------- | ------------ |
| `ANTHROPIC_API_KEY` | Yes, for AI features | Key from [console.anthropic.com](https://console.anthropic.com). Without it, everything except the AI Coach and pop quizzes still works. |
| `ANTHROPIC_MODEL`   | No       | Claude model to use. Default `claude-opus-5-5`. |

Never put the key in the code. Set it in the host's settings, or in a local
`.env.local` file (copy `.env.example`), which git ignores.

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
2. Under **Settings → Environment Variables**, add `ANTHROPIC_API_KEY`.
3. Deploy. Every push to the connected branch redeploys automatically.

### Any other Node.js host (e.g. RabbitDeploy, Render, Railway, a VPS)

- Build command: `npm install && npm run build`
- Start command: `npm start` (listens on `$PORT`, default 3000)
- Environment variable: `ANTHROPIC_API_KEY`

### A static-only host (pages only, no server code)

Upload the `dist/` folder after `npm run build`. Everything works except the
AI Coach and pop quizzes, which need the `/api` routes running somewhere.
