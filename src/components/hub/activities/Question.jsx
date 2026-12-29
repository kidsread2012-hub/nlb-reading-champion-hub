import React, { useState } from 'react';
import { CheckCircle2, Circle, CircleDot } from 'lucide-react';
import { useHub } from '../HubProvider';
import { RecordingButton } from '../useRecording';
import { Feedback, PlaceholderNote } from '../common';
import WordSort from './WordSort';

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** One question of any type. Learners can change a wrong answer freely. */
export default function Question({ question, onSolved }) {
  const { activities } = useHub();
  const [options] = useState(() => {
    const list = question.options ?? [];
    return question.keepOrder ? list : shuffle(list);
  });
  const [picked, setPicked] = useState(null);
  const solved = Boolean(picked?.correct);

  const pick = (option) => {
    setPicked(option);
    if (option.correct) onSolved?.();
  };

  return (
    <div>
      {question.sample && (
        <div className="mb-3">
          <PlaceholderNote>Sample question until the approved content is added</PlaceholderNote>
        </div>
      )}
      {question.situation && <p className="mb-4 rounded-xl bg-muted p-4">{question.situation}</p>}
      {question.type === 'word-sort' ? (
        <>
          <p className="font-semibold mb-3">{question.question}</p>
          <WordSort activity={{ ...activities[question.activityId], instruction: null }} onSolved={onSolved} />
        </>
      ) : (
        <fieldset>
          <legend className="font-semibold mb-3">{question.question}</legend>
          {question.type === 'audio-match' && (
            <div className="mb-4">
              <RecordingButton kind="sounds" id={question.sound} label="the sound" />
            </div>
          )}
          <div className="space-y-2.5">
            {options.map((option) => {
              const isPicked = picked === option;
              const Icon = isPicked ? (option.correct ? CheckCircle2 : CircleDot) : Circle;
              return (
                <button
                  key={option.text}
                  type="button"
                  aria-pressed={isPicked}
                  disabled={solved && !isPicked}
                  onClick={() => pick(option)}
                  className={`flex items-start gap-3 w-full text-left p-4 rounded-xl border-2 ${
                    isPicked ? 'border-primary bg-secondary' : 'border-border enabled:hover:border-primary disabled:opacity-60'
                  } ${question.type === 'audio-match' ? 'font-literacy text-2xl' : ''}`}
                >
                  <Icon className="w-5 h-5 mt-1 shrink-0 text-primary" aria-hidden="true" />
                  {option.text}
                </button>
              );
            })}
          </div>
          <div aria-live="polite" className="mt-4">
            {picked && (
              <Feedback correct={solved} title={solved ? 'That’s right' : 'Not quite yet'}>
                <p>{picked.feedback}</p>
                {!solved && <p className="mt-1">Choose another answer whenever you are ready.</p>}
              </Feedback>
            )}
          </div>
        </fieldset>
      )}
    </div>
  );
}
