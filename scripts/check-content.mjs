// Checks the Learning Hub content files for mistakes: broken links between
// files, repeated ids, missing answers and words that are split wrongly.
// Run with: npm run check:content

import { existsSync, readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(`public/content/learning/${name}.json`, 'utf8'));
const { modules, tracks } = read('modules');
const { levels, categories, groups, entries } = read('sounds');
const { words } = read('words');
const { recordings } = read('audio');
const { guidance } = read('guidance');
const { videos } = read('videos');
const { activities } = read('activities');
const { questions } = read('questions');
const { segments, scenarios } = read('scenarios');
const { topics, assessment, safeguarding, answers } = read('coach');

const problems = [];
const check = (ok, message) => ok || problems.push(message);
const byId = (list) => new Map(list.map((item) => [item.id, item]));
const unique = (list, where) => check(byId(list).size === list.length, `${where}: an id is used more than once`);
const parts = entries.flatMap((e) => e.parts);

const known = {
  module: byId(modules),
  track: byId(tracks),
  level: byId(levels),
  category: byId(categories),
  group: byId(groups),
  entry: byId(entries),
  part: byId(parts),
  word: byId(words),
  recording: byId(recordings),
  tip: byId(guidance),
  video: byId(videos),
  segment: byId(segments),
  topic: byId(topics),
  answer: byId(answers),
};
const link = (kind, id, at) => check(known[kind].has(id), `${at}: unknown ${kind} "${id}"`);
const linkScreen = ({ moduleId, screenId }, at) =>
  check(known.module.get(moduleId)?.screens.some((s) => s.id === screenId), `${at}: unknown lesson "${moduleId}/${screenId}"`);

for (const [list, where] of [
  [modules, 'modules.json'],
  [entries, 'sounds.json'],
  [parts, 'sounds.json parts'],
  [words, 'words.json'],
  [recordings, 'audio.json'],
  [guidance, 'guidance.json'],
  [videos, 'videos.json'],
  [scenarios, 'scenarios.json'],
  [answers, 'coach.json'],
]) unique(list, where);

const SCREENS = ['intro', 'objectives', 'lesson', 'visual', 'video', 'practice', 'check', 'summary'];
for (const m of modules) {
  unique(m.screens, m.id);
  link('track', m.track, m.id);
  for (const s of m.screens) {
    const at = `${m.id}/${s.id}`;
    check(SCREENS.includes(s.type), `${at}: unknown screen type "${s.type}"`);
    if (s.type === 'objectives') check(s.items?.length, `${at}: no objectives listed`);
    if (s.type === 'video') check(s.videoIds?.length, `${at}: no videos listed`);
    if (s.type === 'practice') check(s.activityIds?.length, `${at}: no activities listed`);
    if (s.type === 'check') check(s.questionIds?.length, `${at}: no questions listed`);
    for (const id of s.videoIds ?? []) link('video', id, at);
    for (const id of s.activityIds ?? []) check(activities[id], `${at}: unknown activity "${id}"`);
    for (const id of s.questionIds ?? []) check(questions[id], `${at}: unknown question "${id}"`);
    for (const id of s.visual?.wordIds ?? []) link('word', id, at);
    for (const id of s.entryIds ?? []) link('entry', id, at);
  }
}

for (const e of entries) {
  const at = `sound ${e.id}`;
  link('category', e.category, at);
  link('group', e.group, at);
  link('tip', e.guidanceId, at);
  link('word', e.exampleWordId, at);
  if (e.videoId) link('video', e.videoId, at);
  if (e.lesson) linkScreen(e.lesson, at);
  for (const p of e.parts) {
    link('recording', p.recordingId, at);
    check(p.wordIds.length, `${at}: no example words`);
    for (const id of p.wordIds) {
      link('word', id, at);
      const text = known.word.get(id)?.text.toLowerCase() ?? '';
      const found = p.patterns.some((x) => new RegExp(x.toLowerCase().replace('_', '.')).test(text));
      check(!p.patterns.length || found, `${at}: "${text}" does not contain ${p.patterns.join(' or ')}`);
    }
  }
}
for (const c of categories) link('level', c.level, `category ${c.id}`);
for (const g of groups) link('category', g.category, `group ${g.id}`);
for (const v of videos) if (v.moduleId) link('module', v.moduleId, `video ${v.id}`);

for (const w of words) {
  link('recording', w.recordingId, w.id);
  if (!w.graphemes) continue;
  // A Magic e pattern is written a_e, with its consonant following it.
  const letters = (text) => [...text.replace(/[_-]/g, '')].sort().join('');
  check(letters(w.graphemes.join('')) === letters(w.text), `${w.id}: "${w.text}" is split wrongly`);
  if (w.soundIds) {
    check(w.soundIds.length === w.graphemes.length, `${w.id}: the number of sounds and spellings differ`);
    // "silent" marks a letter that makes no sound, such as Magic e.
    for (const id of w.soundIds) if (id !== 'silent') link('recording', id, w.id);
  }
}
for (const r of recordings) {
  check(!r.url?.startsWith('/') || existsSync(`public${r.url}`), `audio.json: file not found: ${r.url}`);
}

const ACTIVITIES = ['flip-cards', 'match', 'word-sort', 'questions', 'flashcards', 'listen-pick', 'blending', 'build-word',
  'sound-count', 'highlight', 'magic-e', 'checklist'];
for (const [id, a] of Object.entries(activities)) {
  const at = `activity ${id}`;
  check(ACTIVITIES.includes(a.type), `${at}: unknown type "${a.type}"`);
  for (const x of a.entryIds ?? []) link('entry', x, at);
  for (const x of a.soundIds ?? []) link('part', x, at);
  for (const x of a.questionIds ?? []) check(questions[x], `${at}: unknown question "${x}"`);
  if (a.type === 'magic-e') for (const p of a.pairs) {
    link('word', p.baseId, at);
    link('word', p.withEId, at);
    check(known.word.get(p.withEId)?.text === `${known.word.get(p.baseId)?.text}e`, `${at}: "${p.withEId}" is not "${p.baseId}" plus e`);
  }
  for (const w of a.words ?? []) {
    check(w.wordId || w.text, `${at}: a word has no text`);
    if (w.wordId) link('word', w.wordId, at);
    if (a.type === 'word-sort') check(byId(a.categories).has(w.category), `${at}: "${w.wordId ?? w.text}" has an unknown category`);
    if (a.type === 'highlight') check(new RegExp(w.pattern.replace('_', '.')).test(known.word.get(w.wordId)?.text), `${at}: "${w.wordId}" does not contain "${w.pattern}"`);
  }
}

const QUESTIONS = ['multiple-choice', 'audio-match', 'audio-compare', 'word-sort', 'scenario'];
const checkQuestion = (q, at) => {
  check(QUESTIONS.includes(q.type), `${at}: unknown type "${q.type}"`);
  if (q.type === 'word-sort') {
    return check(activities[q.activityId]?.type === 'word-sort', `${at}: unknown sorting activity "${q.activityId}"`);
  }
  check(q.options?.filter((o) => o.correct).length === 1, `${at}: exactly one answer must be marked correct`);
  check(q.options?.every((o) => o.feedback || q.explanation), `${at}: an answer has no feedback`);
  if (q.type === 'audio-match') link('recording', q.recordingId, at);
  for (const o of q.options ?? []) if (o.recordingId) link('recording', o.recordingId, at);
  if (q.review) linkScreen(q.review, at);
};
for (const [id, q] of Object.entries(questions)) checkQuestion(q, `question ${id}`);

for (const s of scenarios) {
  const at = `scenario ${s.id}`;
  link('segment', s.segment, at);
  s.questions.forEach((q) => checkQuestion(q, at));
  check(s.rehearsal?.steps?.length, `${at}: no rehearsal steps`);
  for (const step of s.rehearsal?.steps ?? []) {
    check(step.task && step.example && step.children && step.lookFor?.length, `${at}: a rehearsal step is incomplete`);
  }
}

const PAGES = ['/resources', '/assessment', '/sounds', '/videos', '/scenarios', '/learning'];
for (const a of answers) {
  const at = `coach answer ${a.id}`;
  link('topic', a.topic, at);
  check(a.question && a.answer, `${at}: the question or answer is missing`);
  for (const { to } of a.links) {
    const [path, target] = to.split(/[#?]/);
    const [, page, id, screenId] = path.split('/');
    if (page === 'learning' && screenId) linkScreen({ moduleId: id, screenId }, at);
    else if (page === 'learning' && id) link('module', id, at);
    else if (page === 'sounds' && id) link('entry', id, at);
    else if (page === 'scenarios' && target) check(byId(scenarios).has(target), `${at}: unknown scenario "${target}"`);
    else if (page === 'videos' && target) link('video', target, at);
    else if (page === 'sounds' && target) link('category', target.replace('show=', ''), at);
    else check(PAGES.includes(path), `${at}: unknown page "${to}"`);
  }
}
for (const { area, answerIds } of assessment) for (const id of answerIds) link('answer', id, `coach assessment ${area}`);
check(safeguarding.response && safeguarding.rules.length, 'coach.json: the safeguarding response or rules are missing');

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
const waiting = recordings.filter((r) => !r.url).length;
const drafts = [...scenarios, ...answers].filter((x) => x.status === 'draft').length;
console.log('Learning Hub content: no problems found.');
console.log(`Still to come: ${waiting} of ${recordings.length} recordings, ${videos.filter((v) => !v.source).length} of ${videos.length} videos.`);
console.log(`Drafts to review: ${drafts} scenarios and Coach answers.`);
