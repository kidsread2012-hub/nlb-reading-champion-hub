import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RecordingButton } from '../useRecording';
import { Stepper } from '../common';

export default function MagicE({ activity }) {
  const [index, setIndex] = useState(0);
  const pair = activity.pairs[index];
  return (
    <div>
      <MagicPair key={pair.base.word} pair={pair} />
      {activity.note && <p className="mt-6 rounded-xl bg-muted p-4">{activity.note}</p>}
      <Stepper index={index} count={activity.pairs.length} onChange={setIndex} noun="pair" />
    </div>
  );
}

function MagicPair({ pair: { base, withE, vowel } }) {
  const [hasE, setHasE] = useState(false);
  const { word } = hasE ? withE : base;
  const vowelAt = base.word.lastIndexOf(vowel);
  const tile = 'w-12 sm:w-16 py-3 rounded-xl border-2 font-literacy text-4xl font-bold';

  return (
    <div className="text-center">
      <div className="flex justify-center gap-2" aria-hidden="true">
        {[...base.word].map((letter, i) => (
          <span key={i} className={`${tile} ${i === vowelAt ? 'border-primary bg-accent' : 'border-border bg-card'}`}>
            {letter}
          </span>
        ))}
        <span className={`${tile} ${hasE ? 'border-primary bg-card' : 'border-dashed border-input text-transparent'}`}>e</span>
      </div>
      <p className="mt-5 text-lg" aria-live="polite">
        <b className="font-literacy text-2xl">{word}</b>
        <br />
        The letter {vowel} makes its <b>{hasE ? 'long' : 'short'}</b> vowel sound
        {hasE && ', and the final e is silent'}.
      </p>
      <Button className="h-11 px-5 mt-4" onClick={() => setHasE(!hasE)}>
        {hasE ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
        {hasE ? 'Remove the final e' : 'Add a final e'}
      </Button>
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 mt-5">
        <RecordingButton id={base.recordingId} label={base.word} />
        <RecordingButton id={withE.recordingId} label={withE.word} />
      </div>
    </div>
  );
}
