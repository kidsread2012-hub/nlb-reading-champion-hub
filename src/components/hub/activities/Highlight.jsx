import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Feedback, Stepper } from '../common';

export default function Highlight({ activity }) {
  const [index, setIndex] = useState(0);
  const item = activity.words[index];
  return (
    <div>
      <p className="text-center">{activity.instruction}</p>
      <HighlightWord key={item.word} item={item} />
      <Stepper index={index} count={activity.words.length} onChange={setIndex} />
    </div>
  );
}

function HighlightWord({ item: { word, pattern, note } }) {
  const [marked, setMarked] = useState([]);
  const [checked, setChecked] = useState(false);
  const start = word.search(new RegExp(pattern.replace('_', '.')));
  const target = [...pattern].flatMap((c, i) => (c === '_' ? [] : [start + i]));
  const correct = marked.length === target.length && target.every((i) => marked.includes(i));

  const toggle = (i) => {
    setMarked(marked.includes(i) ? marked.filter((n) => n !== i) : [...marked, i]);
    setChecked(false);
  };

  return (
    <div className="text-center">
      <div role="group" aria-label={`Letters in ${word}`} className="flex justify-center gap-1.5 my-5">
        {[...word].map((letter, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={marked.includes(i)}
            onClick={() => toggle(i)}
            className={`flex-1 min-w-0 max-w-14 py-3 rounded-lg border-2 font-literacy text-3xl font-bold ${
              marked.includes(i) ? 'border-primary bg-accent underline underline-offset-4' : 'border-border hover:border-primary'
            }`}
          >
            {letter}
          </button>
        ))}
      </div>
      <Button className="h-11 px-5" disabled={!marked.length} onClick={() => setChecked(true)}>
        Check
      </Button>
      <div aria-live="polite" className="mt-4 text-left">
        {checked && (
          <Feedback correct={correct} title={correct ? `Yes, ${pattern} in ${word}` : 'Not quite yet'}>
            <p>{correct ? note : 'Look for the letters that work together, then check again.'}</p>
          </Feedback>
        )}
      </div>
    </div>
  );
}
