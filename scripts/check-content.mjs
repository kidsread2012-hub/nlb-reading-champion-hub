// Checks the Learning Hub content files for mistakes: broken links between
// files, repeated ids, missing answers and words that are split wrongly.
// Run with: npm run check:content

import { existsSync, readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(`public/content/learning/${name}.json`, 'utf8'));
const { modules, tracks } = read('modules');
const { sounds, levels, stages, categories } = read('sounds');
const { activities } = read('activities');
const { questions } = read('questions');
const { videos } = read('videos');
const audio = read('audio');

const problems = [];
const check = (ok, message) => ok || problems.push(message);
const ids = (list) => new Set(list.map((item) => item.id));
const unique = (list, where) => check(ids(list).size === list.length, `${where}: an id is used more than once`);

unique(modules, 'modules.json');
unique(sounds, 'sounds.json');
unique(videos, 'videos.json');

for (const m of modules) {
  unique(m.screens, m.id);
  check(ids(tracks).has(m.track), `${m.id}: unknown track "${m.track}"`);
  for (const s of m.screens) {
    const at = `${m.id}/${s.id}`;
    const known = ['intro', 'objectives', 'lesson', 'visual', 'video', 'practice', 'check', 'summary'];
    check(known.includes(s.type), `${at}: unknown screen type "${s.type}"`);
    if (s.type === 'objectives') check(s.items?.length, `${at}: no objectives listed`);
    if (s.type === 'video') check(ids(videos).has(s.videoId), `${at}: unknown video "${s.videoId}"`);
    if (s.type === 'practice') check(activities[s.activityId], `${at}: unknown activity "${s.activityId}"`);
    if (s.type === 'check') {
      check(s.questionIds?.length, `${at}: no questions listed`);
      for (const q of s.questionIds ?? []) check(questions[q], `${at}: unknown question "${q}"`);
    }
  }
}

for (const s of sounds) {
  check(ids(levels).has(s.level), `sound ${s.id}: unknown level "${s.level}"`);
  check(ids(stages).has(s.stage), `sound ${s.id}: unknown stage "${s.stage}"`);
  check(ids(categories).has(s.category), `sound ${s.id}: unknown category "${s.category}"`);
  check(!s.videoId || ids(videos).has(s.videoId), `sound ${s.id}: unknown video "${s.videoId}"`);
  const pattern = new RegExp(s.grapheme.replace('_', '.'));
  for (const w of s.words) check(pattern.test(w), `sound ${s.id}: "${w}" does not contain "${s.grapheme}"`);
}

for (const [id, a] of Object.entries(activities)) {
  const types = ['flashcards', 'blending', 'sound-count', 'magic-e', 'word-sort', 'scenario'];
  check(types.includes(a.type), `activity ${id}: unknown type "${a.type}"`);
  for (const s of a.sounds ?? []) check(ids(sounds).has(s), `activity ${id}: unknown sound "${s}"`);
  for (const q of a.questionIds ?? []) check(questions[q], `activity ${id}: unknown question "${q}"`);
  for (const p of a.pairs ?? []) check(p.withE === `${p.base}e`, `activity ${id}: "${p.withE}" is not "${p.base}" plus e`);
  for (const w of a.words ?? []) {
    if (w.graphemes) check(w.graphemes.join('') === w.word, `activity ${id}: "${w.word}" is split wrongly`);
    if (a.type === 'word-sort') check(ids(a.categories).has(w.category), `activity ${id}: "${w.word}" has an unknown category`);
  }
}

for (const [id, q] of Object.entries(questions)) {
  const types = ['multiple-choice', 'audio-match', 'word-sort', 'scenario'];
  check(types.includes(q.type), `question ${id}: unknown type "${q.type}"`);
  if (q.type === 'word-sort') {
    check(activities[q.activityId]?.type === 'word-sort', `question ${id}: unknown sorting activity "${q.activityId}"`);
  } else {
    check(q.options?.some((o) => o.correct), `question ${id}: no answer is marked correct`);
    check(q.options?.every((o) => o.feedback), `question ${id}: an answer has no feedback`);
  }
  if (q.type === 'audio-match') check(audio.sounds[q.sound], `question ${id}: no recording for "${q.sound}"`);
}

for (const url of [...Object.values(audio.sounds), ...Object.values(audio.words)]) {
  check(!url.startsWith('/') || existsSync(`public${url}`), `audio.json: file not found: ${url}`);
}

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
console.log('Learning Hub content: no problems found.');
