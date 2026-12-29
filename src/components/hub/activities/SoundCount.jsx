import React, { useState } from 'react';
import { RecordingButton } from '../useRecording';
import { Feedback, Stepper } from '../common';

// Spellings that stand for more than one sound: x is /k/ /s/, qu is /k/ /w/.
const SOUNDS_IN = { x: 2, qu: 2 };
const soundsIn = (grapheme) => SOUNDS_IN[grapheme] || 1;
const plural = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`;

export default function SoundCount({ activity }) {
  const [index, setIndex] = useState(0);
  const item = activity.words[index];
  return (
    <div>
      <CountWord key={item.word} item={item} />
      <Stepper index={index} count={activity.words.length} onChange={setIndex} />
    </div>
  );
}

function CountWord({ item: { word, graphemes } }) {
  const [answer, setAnswer] = useState(null);
  const total = graphemes.reduce((sum, g) => sum + soundsIn(g), 0);
  const correct = answer === total;

  return (
    <div className="text-center">
      <p className="font-literacy text-5xl font-bold">{word}</p>
      <div className="mt-3">
        <RecordingButton kind="words" id={word} label={word} />
      </div>
      <fieldset className="mt-5">
        <legend className="mx-auto font-medium mb-3">How many individual sounds are in this word?</legend>
        <div className="flex flex-wrap justify-center gap-2">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={answer === n}
              onClick={() => setAnswer(n)}
              className={`w-12 h-12 rounded-xl border-2 text-lg font-semibold ${
                answer === n ? 'border-primary bg-accent' : 'border-border hover:border-primary'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" className="mt-5 text-left">
        {answer !== null && !correct && (
          <Feedback title="Not quite yet">
            <p>Say the word slowly and count each sound you hear, not each letter you see. Then try another number.</p>
          </Feedback>
        )}
        {correct && (
          <Feedback correct title={`Yes, ${plural(total, 'sound')}`}>
            <p>
              “{word}” has {plural(word.length, 'letter')} and {plural(total, 'sound')}. Each dot below is one sound.
            </p>
          </Feedback>
        )}
      </div>
      {correct && (
        <ul className="flex justify-center gap-2 mt-5" aria-label="Sound boxes">
          {graphemes.map((g, i) => (
            <li key={i} className="min-w-16 rounded-xl border-2 border-primary px-3 py-3 bg-card">
              <span className="block font-literacy text-3xl font-bold">{g}</span>
              <span className="flex justify-center gap-1.5 mt-2" aria-hidden="true">
                {Array.from({ length: soundsIn(g) }, (_, d) => (
                  <span key={d} className="w-3 h-3 rounded-full bg-primary" />
                ))}
              </span>
              <span className="sr-only">{plural(soundsIn(g), 'sound')}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
