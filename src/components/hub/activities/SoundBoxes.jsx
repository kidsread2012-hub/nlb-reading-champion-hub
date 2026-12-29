import React from 'react';

// Spellings that stand for more than one sound: x is /k/ /s/, qu is /k/ /w/.
const SOUNDS_IN = { x: 2, qu: 2 };
const soundsIn = (grapheme) => SOUNDS_IN[grapheme] || 1;

export const countSounds = (graphemes) => graphemes.reduce((sum, g) => sum + soundsIn(g), 0);
export const plural = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`;

/** One box for each spelling, with one dot for each sound it makes. */
export default function SoundBoxes({ word, graphemes }) {
  return (
    <ul className="flex justify-center gap-2" aria-label={`Sound boxes for ${word}`}>
      {graphemes.map((g, i) => (
        <li key={i} className="flex-1 min-w-0 max-w-20 rounded-xl border-2 border-primary px-1 py-3 bg-card text-center">
          <span className="block font-literacy text-2xl sm:text-3xl font-bold">{g}</span>
          <span className="flex justify-center gap-1.5 mt-2" aria-hidden="true">
            {Array.from({ length: soundsIn(g) }, (_, d) => (
              <span key={d} className="w-3 h-3 rounded-full bg-primary" />
            ))}
          </span>
          <span className="sr-only">{plural(soundsIn(g), 'sound')}</span>
        </li>
      ))}
    </ul>
  );
}
