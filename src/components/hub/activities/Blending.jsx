import React, { useEffect, useState } from 'react';
import { MoveRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { stopAll } from '@/lib/letterAudioManager';
import { useRecording, RecordingButton } from '../useRecording';
import { Stepper } from '../common';

const STEP_MS = 700;
const SILENT = 'silent';

function Tile({ grapheme, recordingId, active }) {
  const rec = useRecording(recordingId);
  const silent = recordingId === SILENT;
  const note = silent ? 'Silent' : rec.failed ? 'Could not play' : rec.available ? 'Hear it' : 'To come';
  return (
    <button
      type="button"
      onClick={rec.toggle}
      disabled={!rec.available}
      aria-label={`${grapheme}: ${silent ? 'silent' : rec.available ? 'play sound' : 'recording to come'}`}
      className={`flex-1 min-w-0 max-w-24 px-1 py-4 rounded-xl border-2 text-center transition-colors duration-300 ${
        active || rec.playing ? 'border-primary bg-accent' : 'border-border bg-card enabled:hover:border-primary'
      }`}
    >
      <span className="block font-literacy text-3xl sm:text-5xl font-bold leading-tight text-foreground">{grapheme}</span>
      <span className="block text-xs text-muted-foreground mt-3">{note}</span>
    </button>
  );
}

export default function Blending({ activity }) {
  const [index, setIndex] = useState(0);
  const item = activity.words[index];
  return (
    <div>
      <BlendWord key={item.word} item={item} />
      <Stepper index={index} count={activity.words.length} onChange={setIndex} />
    </div>
  );
}

function BlendWord({ item }) {
  const { word, pattern, graphemes, soundIds, recordingId } = item;
  const [step, setStep] = useState(-1); // -1 separate; 0…n-1 sweeping; n blended
  const blended = step >= graphemes.length;
  const sweeping = step >= 0 && !blended;

  useEffect(() => {
    if (!sweeping) return undefined;
    const timer = setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [step, sweeping]);

  const start = () => {
    stopAll();
    setStep(0);
  };

  return (
    <div className="text-center">
      <p className="text-sm font-medium text-muted-foreground">{pattern}</p>
      <p className="mt-1">Select each tile to hear its sound, then blend from left to right.</p>
      <div
        className={`flex justify-center mt-6 transition-[gap] duration-700 motion-reduce:transition-none ${step >= 0 ? 'gap-0' : 'gap-2 sm:gap-4'}`}
      >
        {graphemes.map((g, i) => (
          <Tile key={i} grapheme={g} recordingId={soundIds[i]} active={step >= i} />
        ))}
      </div>
      <div className="h-2 max-w-xs mx-auto mt-5 rounded-full bg-muted overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-primary rounded-full transition-[width] duration-700 ease-linear motion-reduce:transition-none"
          style={{ width: `${(Math.min(Math.max(step + 1, 0), graphemes.length) / graphemes.length) * 100}%` }}
        />
      </div>
      <p className="min-h-10 mt-4 text-xl" aria-live="polite">
        {blended && (
          <>
            The sounds blend to make <b className="font-literacy">{word}</b>
          </>
        )}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-3">
        <Button className="h-11 px-5" onClick={start} disabled={sweeping}>
          {blended ? <RotateCcw aria-hidden="true" /> : <MoveRight aria-hidden="true" />}
          {blended ? 'Blend again' : 'Blend the sounds'}
        </Button>
        {blended && <RecordingButton id={recordingId} label={word} />}
      </div>
    </div>
  );
}
