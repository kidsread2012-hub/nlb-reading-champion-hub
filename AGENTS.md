# AGENTS.md

## Project Context

NLB Reading Champion Hub: a React + Vite site with two small Node server
routes for the AI features. It was exported from Base44 and no longer uses
any Base44 code or services. Treat it as user-owned application code and keep
changes focused on the user's request.

Start with `README.md` for structure, settings and deployment.

## Key Rules

- Programme content lives in `content/*.json`; pages read it through
  `src/services/appAdapter.js`. Pages import from `@/services`, never from
  the adapter directly.
- Server code in `server/` must stay host-neutral. Host-specific code goes in
  thin wrappers only (`api/` for Vercel, `server/standalone.js` for plain Node).
- Logic shared by the browser and the server lives in `shared/` as plain
  JavaScript with no dependencies.
- Never commit secrets. `ANTHROPIC_API_KEY` is set in the host's settings or in
  `.env.local`.

## Checks

Run `npm run build` (and `npm run lint` where relevant) before finishing changes.
