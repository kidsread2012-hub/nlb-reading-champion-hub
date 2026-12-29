import React, { useEffect, useState } from 'react';
import { RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import { onPlayingChange, playAudio, stopAll } from '@/lib/letterAudioManager';
import { useHub } from './HubProvider';

/**
 * Plays an approved recording from audio.json. kind is 'sounds' or 'words'.
 * Without a recording `available` is false and nothing plays: pronunciation is
 * never generated.
 */
export function useRecording(kind, id) {
  const { audio } = useHub();
  const url = audio[kind][id];
  const key = `${kind}:${id}`;
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setPlayed(false);
    setFailed(false);
    setPlaying(false);
    return onPlayingChange((active) => setPlaying(active === key));
  }, [key]);

  const toggle = () => {
    if (playing) return stopAll();
    setFailed(false);
    setPlayed(true);
    playAudio(url, key, () => setFailed(true));
  };

  return { available: Boolean(url), playing, played, failed, toggle };
}

export function RecordingButton({ kind, id, label }) {
  const rec = useRecording(kind, id);
  if (!rec.available) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        <VolumeX className="w-4 h-4" aria-hidden="true" />
        {label}: recording to come
      </span>
    );
  }
  const Icon = rec.playing ? Square : rec.played ? RotateCcw : Volume2;
  const verb = rec.playing ? 'Stop' : rec.played ? 'Replay' : 'Play';
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={rec.toggle}
        className="inline-flex items-center gap-2 min-h-11 px-4 rounded-lg border border-input bg-card text-sm font-medium hover:bg-accent"
      >
        <Icon className="w-4 h-4 text-primary" aria-hidden="true" />
        {verb} {label}
      </button>
      {rec.failed && (
        <span role="alert" className="text-sm">
          The recording could not be played.
        </span>
      )}
    </span>
  );
}
