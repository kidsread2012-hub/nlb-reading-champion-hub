import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Bookmark, BookmarkCheck } from 'lucide-react';
import { useHub } from './HubProvider';
import { RecordingButton } from './useRecording';
import PatternWord from './PatternWord';
import { CARD } from './common';

export function SaveButton({ entry, withText = false }) {
  const { savedSounds, toggleSaved } = useHub();
  const saved = savedSounds.includes(entry.id);
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${entry.title}`}
      title={saved ? 'Remove from My Saved Sounds' : 'Add to My Saved Sounds'}
      onClick={() => toggleSaved(entry.id)}
      className={`inline-flex items-center justify-center gap-2 min-w-11 min-h-11 rounded-lg border text-sm font-medium ${
        withText ? 'px-4' : ''
      } ${saved ? 'border-primary bg-accent text-accent-foreground' : 'border-input bg-card hover:bg-accent'}`}
    >
      <Icon className="w-5 h-5" aria-hidden="true" />
      {withText && (saved ? 'Saved' : 'Save')}
    </button>
  );
}

/**
 * The card for one Sound Library entry, used in the library and as a flashcard
 * in lessons. `from` tells the full view where to send the learner back to.
 */
export default function SoundCard({ entry, linkLabel = 'More examples and guidance', from }) {
  const { pathname, search } = useLocation();
  const { title, parts, example } = entry;
  return (
    <article className={`${CARD} overflow-hidden flex flex-col`}>
      <div className="relative bg-teal-50 dark:bg-teal-950/40 px-4 pt-6 pb-5 flex flex-col items-center gap-4 text-center">
        <span className="absolute top-2 right-2">
          <SaveButton entry={entry} />
        </span>
        <h4 className={`font-literacy font-bold leading-tight px-10 ${title.length > 6 ? 'text-3xl' : 'text-5xl'}`}>{title}</h4>
        <ul className="space-y-2">
          {parts.map((part) => (
            <li key={part.id}>
              <RecordingButton id={part.recordingId} label={partName(entry, part)} />
            </li>
          ))}
        </ul>
      </div>
      <div className="p-4 mt-auto">
        <p>
          <span className="text-muted-foreground">Example: </span>
          <PatternWord word={example.word} patterns={parts[0].patterns} className="text-xl" />
        </p>
        <Link
          to={`/sounds/${entry.id}`}
          state={{ from: from ?? { path: pathname + search, label: 'Sound Library' } }}
          aria-label={`${linkLabel}: ${title}`}
          className="mt-2 min-h-11 inline-flex items-center gap-1.5 text-sm text-primary font-medium underline underline-offset-4"
        >
          {linkLabel} <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

/** "sound" for a simple entry; otherwise which of its sounds this one is. */
export function partName(entry, part) {
  if (entry.parts.length === 1) return part.label?.startsWith('example') ? part.label : 'sound';
  const spelling = entry.title === part.spelling ? '' : part.spelling;
  return [spelling, part.label].filter(Boolean).join(', ');
}
