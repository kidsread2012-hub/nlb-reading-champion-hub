import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useHub } from '../HubProvider';
import { RecordingButton } from '../useRecording';
import { Feedback, PlaceholderNote } from '../common';
import { shuffle } from './shuffle';

/** Listen to a recording and choose its spelling. Rounds are drawn at random. */
export default function ListenPick({ activity }) {
  const { sounds, audio } = useHub();
  const url = (s) => audio[s.recordingId];
  const all = activity.soundIds.map((id) => sounds[id]).filter(Boolean);
  const ready = all.filter(url);

  const newRound = (previous) => {
    const [target] = shuffle(ready.filter((s) => s !== previous));
    if (!target) return null;
    // Spellings that share a recording, or look the same, would make two right answers.
    const others = shuffle(ready.filter((s) => url(s) !== url(target) && s.spelling !== target.spelling)).slice(0, 3);
    return { target, options: shuffle([target, ...others]) };
  };
  const [round, setRound] = useState(() => newRound());
  const [picked, setPicked] = useState(null);

  if (!round || round.options.length < 2) {
    return <PlaceholderNote>This listening activity will open when the recordings for these sounds are added</PlaceholderNote>;
  }
  const solved = picked === round.target;

  return (
    <div className="text-center">
      {ready.length < all.length && (
        <p className="text-sm text-muted-foreground mb-4">
          {all.length - ready.length} of these {all.length} sounds are waiting for a recording and are left out for now.
        </p>
      )}
      <p className="mb-3">Play the sound, then choose its spelling.</p>
      <RecordingButton key={round.target.id} id={round.target.recordingId} label="the sound" />
      <div className="flex flex-wrap justify-center gap-3 my-5">
        {round.options.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={picked === s}
            onClick={() => setPicked(s)}
            className={`min-w-16 min-h-16 px-3 rounded-xl border-2 font-literacy text-3xl font-bold ${
              picked === s ? 'border-primary bg-accent' : 'border-border hover:border-primary'
            }`}
          >
            {s.spelling}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="text-left">
        {picked && (
          <Feedback correct={solved} title={solved ? `Yes, that is ${round.target.spelling}` : 'Not quite yet'}>
            {!solved && <p>Play the sound again, then choose another spelling.</p>}
          </Feedback>
        )}
      </div>
      {solved && (
        <Button
          className="h-11 px-5 mt-4"
          onClick={() => {
            setRound(newRound(round.target));
            setPicked(null);
          }}
        >
          Next sound
        </Button>
      )}
    </div>
  );
}
