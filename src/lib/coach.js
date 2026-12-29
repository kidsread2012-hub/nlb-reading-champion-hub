// Finds a prepared answer for a volunteer's question. Everything runs in the
// browser: questions are compared with the stored ones in coach.json and the
// Sound Library, and nothing is sent anywhere.

const STOP = new Set(
  ('a an the is are am was were be been being do does did i me my we us our you your it its this that these those to of ' +
    'in on at for with from by and or but if so as can could should would will shall may might must how what when where ' +
    'why who which there their they them he she his her him have has had not no dont doesnt cant cannot isnt about into ' +
    'some any one ones also just very really please tell know need want help way ways best good thing things get got ' +
    'make keep keeps use using child kidsread volunteer say says try deal handle having whats im ive id lets let more than then too up out')
    .split(' ')
);

const clean = (text) =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/\b([a-z])\.(?=[a-z]\b)/g, '$1') // C.A.P is CAP
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const stem = (word) => {
  if (word.length < 5) return word.length > 3 && /[^s]s$/.test(word) ? word.slice(0, -1) : word;
  return word
    .replace(/ies$/, 'y')
    .replace(/(ing|ed|es|s)$/, '')
    .replace(/([bdgmnprt])\1$/, '$1')
    .replace(/e$/, '');
};

const tokens = (text, synonyms) => {
  const words = clean(text)
    .split(' ')
    .map((w) => synonyms[w] ?? w)
    .filter((w) => w && !STOP.has(w))
    .map(stem);
  return [...new Set(words)];
};

const hasPhrase = (text, phrase) => {
  const start = phrase.endsWith('*');
  const words = clean(phrase);
  return start ? ` ${text}`.includes(` ${words}`) : ` ${text} `.includes(` ${words} `);
};

/** True when a message should go to the kidsREAD team instead of an answer. */
export function needsTeam(message, { rules }) {
  const text = clean(message);
  return rules.some(({ all }) => all.every((group) => group.some((phrase) => hasPhrase(text, phrase))));
}

// Spellings that are also everyday words need a cue, as in "the letters or".
const CUE = '(?:letters?|sounds?|spellings?|patterns?|teach|introduce|pronounce|digraph|trigraph|blend|with|ending in|end in)';
const EVERYDAY = /^([a-z]|all|air|are|ear|old|or|our|ask|and|end|in|an|at|it|is|as|on|up|us|am|ew|war|wa|al|cvc|vc)$/;

/** The Sound Library entry that a question names, such as "sh" or "Magic e". */
export function findSound(message, entries) {
  const text = message.toLowerCase().replace(/[’]/g, "'");
  const words = clean(message);
  const about = /\b(what|how|explain|sounds?|letters?|teach|introduce|pronounce|spell\w*|words?|examples?|rule|digraph|trigraph|blends?)\b/.test(words) || words.length <= 5;
  if (!about) return null;
  let found = null;
  for (const entry of entries) {
    for (const part of entry.parts) {
      for (const spelling of [part.spelling, ...part.patterns]) {
        const s = spelling.toLowerCase();
        if (!/^[a-z]+$/.test(s) || (found && s.length <= found.length)) continue;
        const quoted = new RegExp(`["“/'<]${s}["”/'>]`).test(text);
        const cued = new RegExp(`\\b${CUE} (?:the )?(?:letters? |sounds? )?${s}\\b(?! (?:child|sound to|story|book))`).test(words);
        const alone = words === s;
        const plain = !EVERYDAY.test(s) && ` ${words} `.includes(` ${s} `);
        // "a" and "i" are far more often words than letters.
        const letterWord = /^[ai]$/.test(s) && !new RegExp(`\\b(?:letter|sound) ${s}\\b`).test(words);
        if (quoted || alone || (cued && !letterWord) || plain) found = { entry, part, length: s.length };
      }
    }
  }
  return found;
}

/** Stored answers in order of how well they fit the question. */
export function rankAnswers(message, { answers, synonyms }) {
  const query = tokens(message, synonyms);
  const docs = answers.map((answer) => [answer.question, ...answer.alsoAsked].map((p) => tokens(p, synonyms)));
  const count = {};
  for (const doc of docs) for (const t of new Set(doc.flat())) count[t] = (count[t] ?? 0) + 1;
  // Rare words say more about a question than common ones. A word that no
  // stored question uses counts against every match.
  const weight = (t) => Math.log(1 + answers.length / (count[t] ?? 1));
  const sum = (list) => list.reduce((total, t) => total + weight(t), 0);
  const asked = sum(query);
  const text = clean(message);
  return answers
    .map((answer, i) => {
      const stored = [answer.question, ...answer.alsoAsked].map(clean);
      if (stored.includes(text)) return { answer, score: 2 };
      if (stored.some((q) => q.length > 14 && text.includes(q))) return { answer, score: 0.95 };
      if (!asked) return { answer, score: 0 };
      const all = new Set(docs[i].flat());
      const phrase = Math.max(
        ...docs[i].filter((p) => p.length).map((p) => sum(p.filter((t) => query.includes(t))) / Math.max(sum(p), 3))
      );
      const coverage = sum(query.filter((t) => all.has(t))) / asked;
      return { answer, score: 0.6 * coverage + 0.4 * Math.min(phrase, 1) };
    })
    .filter((r) => r.score > 0.2)
    .sort((a, b) => b.score - a.score);
}

export const MATCH = 0.55;
export const STRONG = 0.8;

/**
 * Decides how to answer: { type: 'team' }, { type: 'sound', entry, part },
 * { type: 'answer', answer } or { type: 'none' }. `related` holds other stored
 * questions worth offering.
 */
export function findAnswer(message, { coach, entries }) {
  if (needsTeam(message, coach.safeguarding)) return { type: 'team', related: [] };
  const ranked = rankAnswers(message, coach);
  const best = ranked[0];
  const others = (from) => ranked.slice(from, from + 3).filter((r) => r.score > 0.3).map((r) => r.answer);
  const sound = findSound(message, entries);
  if (sound && !(best?.score >= STRONG)) return { type: 'sound', entry: sound.entry, part: sound.part, related: others(0) };
  if (best?.score >= MATCH) return { type: 'answer', answer: best.answer, related: others(1) };
  return { type: 'none', related: ranked.slice(0, 3).map((r) => r.answer) };
}
