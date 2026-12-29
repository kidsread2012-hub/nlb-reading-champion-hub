# AGENTS.md

## Project Context

kidsREAD Volunteer Learning Hub: a React + Vite site with no backend, login or
outside services. It was exported from Base44 and no longer uses any Base44 code
or services. Treat it as user-owned application code and keep changes focused on
the user's request.

Start with `README.md` for structure, settings and deployment.

## Key Rules

- Learning Hub content lives in `public/content/learning/*.json` and is loaded by
  `src/components/hub/HubProvider.jsx`. Keep text there, not in components.
- Never generate pronunciation with text-to-speech. Use recordings in `audio.json`.
- Do not send anything volunteers type, or children's details, off the device.
- Coach answers come only from stored content. Keep the safeguarding check first.
- Pages import data access from `@/services`, never from the adapter directly.
- Never commit secrets.

## Checks

Run `npm run check:content`, `npm run build` (and `npm run lint` where relevant) before finishing changes.
