import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Feedback } from '../common';
import { shuffle } from './shuffle';

/** Match each item to its partner by choosing from a list. */
export default function Match({ activity: { instruction, pairs } }) {
  const [choices] = useState(() => shuffle(pairs.map((p) => p.right)));
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const right = pairs.filter((p) => answers[p.left] === p.right).length;
  const solved = right === pairs.length;

  return (
    <div>
      <p className="mb-4">{instruction}</p>
      <ul className="space-y-3">
        {pairs.map((p) => {
          const ok = answers[p.left] === p.right;
          return (
            <li key={p.left}>
              <label className="grid sm:grid-cols-2 gap-2 sm:gap-4 sm:items-center rounded-xl border border-border p-3">
                <span className="font-medium">{p.left}</span>
                <span className="min-w-0">
                  <select
                    className="w-full min-h-11 rounded-lg border border-input bg-card px-3"
                    value={answers[p.left] ?? ''}
                    onChange={(e) => {
                      setAnswers({ ...answers, [p.left]: e.target.value });
                      setChecked(false);
                    }}
                  >
                    <option value="" disabled>Choose a match</option>
                    {choices.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  {checked && (
                    <span className="flex items-center gap-1.5 text-sm mt-1.5">
                      {ok ? <Check className="w-4 h-4" aria-hidden="true" /> : <X className="w-4 h-4" aria-hidden="true" />}
                      {ok ? 'Correct' : 'Try another match'}
                    </span>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <Button className="h-11 px-5 my-5" onClick={() => setChecked(true)} disabled={Object.keys(answers).length < pairs.length}>
        Check my answers
      </Button>
      <div aria-live="polite">
        {checked && (
          <Feedback correct={solved} title={solved ? 'Every match is right' : 'Nearly there'}>
            {!solved && <p>{right} of {pairs.length} are right. Change the others, then check again.</p>}
          </Feedback>
        )}
      </div>
    </div>
  );
}
