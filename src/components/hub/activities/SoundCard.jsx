import React from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Square, Video, Volume2, VolumeX } from 'lucide-react';
import { useHub } from '../HubProvider';
import { useRecording, RecordingButton } from '../useRecording';
import { CARD } from '../common';

/** Highlights the spelling pattern inside a word, including split ones (a_e). */
function PatternWord({ word, grapheme }) {
  const match = new RegExp(grapheme.replace('_', '.')).exec(word);
  return (
    <span className="font-literacy text-lg">
      {[...word].map((letter, i) => {
        const at = i - (match?.index ?? Infinity);
        const marked = at >= 0 && at < grapheme.length && grapheme[at] !== '_';
        return marked ? (
          <b key={i} className="text-primary underline underline-offset-4">{letter}</b>
        ) : (
          <span key={i}>{letter}</span>
        );
      })}
    </span>
  );
}

/** Audio flashcard. With `details` it also shows the teaching tip and labels. */
export default function SoundCard({ sound, details = false }) {
  const { audio, library } = useHub();
  const rec = useRecording('sounds', sound.id);
  const Icon = !rec.available ? VolumeX : rec.playing ? Square : rec.played ? RotateCcw : Volume2;
  const status = !rec.available
    ? 'Recording to come'
    : rec.failed
      ? 'Could not play. Try again'
      : rec.playing
        ? 'Stop'
        : rec.played
          ? 'Replay'
          : 'Play sound';
  const title = (list, id) => library[list].find((item) => item.id === id)?.title;

  return (
    <article className={`${CARD} overflow-hidden flex flex-col ${rec.playing ? 'border-primary ring-2 ring-primary/30' : ''}`}>
      <button
        type="button"
        onClick={rec.toggle}
        disabled={!rec.available}
        aria-label={`${sound.grapheme}: ${status}`}
        className="w-full px-4 py-6 flex flex-col items-center gap-3 bg-teal-50 enabled:hover:bg-teal-100 dark:bg-teal-950/40 dark:enabled:hover:bg-teal-950 focus-visible:-outline-offset-4"
      >
        <span className="font-literacy text-5xl font-bold leading-none">{sound.grapheme}</span>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium">
          <Icon className="w-4 h-4" aria-hidden="true" />
          {status}
        </span>
      </button>
      <div className="p-4 flex-1 text-sm">
        <h4 className="text-muted-foreground font-medium">Example words</h4>
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {sound.words.map((word) => (
            <li key={word}>
              <PatternWord word={word} grapheme={sound.grapheme} />
              {audio.words[word] && <RecordingButton kind="words" id={word} label={word} />}
            </li>
          ))}
        </ul>
        {sound.videoId && (
          <Link to={`/videos#${sound.videoId}`} className="mt-3 inline-flex items-center gap-1.5 text-primary font-medium underline underline-offset-4">
            <Video className="w-4 h-4" aria-hidden="true" /> Pronunciation video
          </Link>
        )}
        {details && (
          <>
            <h4 className="text-muted-foreground font-medium mt-3">Teaching tip</h4>
            <p>{sound.tip || 'To be supplied.'}</p>
            <p className="mt-3 pt-3 border-t border-border text-muted-foreground">
              {title('categories', sound.category)} · {title('levels', sound.level)} · {title('stages', sound.stage)}
            </p>
          </>
        )}
      </div>
    </article>
  );
}
