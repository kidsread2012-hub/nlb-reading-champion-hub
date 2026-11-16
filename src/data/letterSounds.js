// Letter-sound reference data.
// Maps each letter/digraph to its phoneme text (for browser TTS fallback) and
// an audio clip URL (British-English pronunciation).
// The LetterSoundCard prefers audioUrl when present and falls back to SpeechSynthesis (en-GB).

export const LETTER_SOUND_DATA = {
  s: { phoneme: 'sss', audioUrl: '/audio/S.mp3' },
  a: { phoneme: 'ah', audioUrl: '/audio/A.mp3' },
  t: { phoneme: 'tuh', audioUrl: '/audio/T.mp3' },
  i: { phoneme: 'ih', audioUrl: '/audio/I.mp3' },
  p: { phoneme: 'puh', audioUrl: '/audio/P.mp3' },
  n: { phoneme: 'nnn', audioUrl: '/audio/N.mp3' },
  ck: { phoneme: 'cuh', audioUrl: '/audio/ck.mp3' },
  c: { phoneme: 'cuh', audioUrl: '/audio/ck.mp3' },
  k: { phoneme: 'cuh', audioUrl: '/audio/ck.mp3' },
  e: { phoneme: 'eh', audioUrl: '/audio/E.mp3' },
  h: { phoneme: 'huh', audioUrl: '/audio/H.mp3' },
  r: { phoneme: 'rrr', audioUrl: '/audio/R.mp3' },
  m: { phoneme: 'mmm', audioUrl: '/audio/M.mp3' },
  d: { phoneme: 'duh', audioUrl: '/audio/D.mp3' },
  g: { phoneme: 'guh', audioUrl: '/audio/G.mp3' },
  o: { phoneme: 'aw', audioUrl: '/audio/O.mp3' },
  u: { phoneme: 'uh', audioUrl: '/audio/U.mp3' },
  l: { phoneme: 'lll', audioUrl: '/audio/L.mp3' },
  f: { phoneme: 'fff', audioUrl: '/audio/F.mp3' },
  b: { phoneme: 'buh', audioUrl: '/audio/B.mp3' },
  j: { phoneme: 'juh', audioUrl: '/audio/J.mp3' },
  v: { phoneme: 'vvv', audioUrl: '/audio/V.mp3' },
  w: { phoneme: 'wuh', audioUrl: '/audio/W.mp3' },
  x: { phoneme: 'ks', audioUrl: '/audio/X.mp3' },
  y: { phoneme: 'yuh', audioUrl: '/audio/Y.mp3' },
  z: { phoneme: 'zzz', audioUrl: '/audio/Z.mp3' },
};