import React, { useEffect, useRef } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, TriangleAlert } from 'lucide-react';
import { stopAll } from '@/lib/letterAudioManager';
import { useHub } from '@/components/hub/HubProvider';
import { SaveButton, partName } from '@/components/hub/SoundCard';
import { RecordingButton } from '@/components/hub/useRecording';
import PatternWord from '@/components/hub/PatternWord';
import VideoPlayerCard from '@/components/hub/VideoPlayerCard';
import { CARD, PAGE } from '@/components/hub/common';

export default function SoundDetail() {
  const { entryId } = useParams();
  const { entries } = useHub();
  const entry = entries[entryId];
  if (!entry) {
    return (
      <div className={PAGE}>
        <h1 className="text-2xl mb-3">This card is not in the Sound Library</h1>
        <Link to="/sounds" className="text-primary font-medium underline underline-offset-4">Go to the Sound Library</Link>
      </div>
    );
  }
  return <Detail key={entry.id} entry={entry} />;
}

function Section({ title, children }) {
  return (
    <section className={`${CARD} p-5 md:p-6`}>
      <h2 className="text-xl mb-3">{title}</h2>
      {children}
    </section>
  );
}

function Detail({ entry }) {
  const { library, guidance, videos, modules } = useHub();
  const from = useLocation().state?.from ?? { path: '/sounds', label: 'Sound Library' };
  const heading = useRef(null);
  const find = (list, id) => library[list].find((item) => item.id === id);
  const category = find('categories', entry.category);
  const tip = guidance[entry.guidanceId];
  // {spelling} lets one tip serve every sound that is taught the same way.
  const text = (value) => value.replaceAll('{spelling}', entry.title);
  const video = videos.find((v) => v.id === entry.videoId);
  const module = modules.find((m) => m.id === entry.lesson.moduleId);
  const lesson = module?.screens.find((s) => s.id === entry.lesson.screenId);
  const { word, graphemes } = entry.example;

  useEffect(() => {
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
    return stopAll;
  }, []);

  return (
    <div className={PAGE}>
      <Link to={from.path} className="inline-flex items-center gap-2 min-h-11 text-sm text-primary font-medium">
        <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to {from.label}
      </Link>
      <header className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted-foreground">
            {find('levels', category.level).title} · {category.title}
          </p>
          <h1 ref={heading} tabIndex={-1} className="font-literacy text-5xl md:text-6xl font-bold focus-visible:outline-none">
            {entry.title}
          </h1>
        </div>
        <SaveButton entry={entry} withText />
      </header>

      <div className="space-y-5">
        <Section title="Listen and practise">
          <p className="mb-4">Listen to the sound and practise saying it aloud. Replay the recording as many times as you need.</p>
          <ul className="flex flex-wrap gap-3">
            {entry.parts.map((part) => (
              <li key={part.id}>
                <RecordingButton id={part.recordingId} label={partName(entry, part)} />
              </li>
            ))}
          </ul>
        </Section>

        <Section title={entry.category === 'blending' ? 'Words to practise' : 'Words containing this sound'}>
          <div className="space-y-6">
            {entry.parts.map((part) => (
              <div key={part.id}>
                {entry.parts.length > 1 && <h3 className="font-semibold mb-2">{partName(entry, part)}</h3>}
                <ul className="grid sm:grid-cols-2 gap-3">
                  {part.words.map((w) => (
                    <li key={w.word} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-border px-4 py-2 min-h-16">
                      <PatternWord word={w.word} patterns={part.patterns} className="text-2xl" />
                      <RecordingButton id={w.recordingId} label={w.word} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section title="What you need to know">
          <p>{text(tip.explanation)}</p>
        </Section>

        <Section title="How to guide children">
          <p>{text(tip.guide)}</p>
          {graphemes?.length > 1 && (
            <p className="mt-3">
              For example:{' '}
              <span className="font-literacy text-xl">
                {graphemes.join(' – ')} <span aria-hidden="true">→</span>
                <span className="sr-only">makes</span> <b>{word}</b>
              </span>
            </p>
          )}
        </Section>

        <Section title="Common mistake to look out for">
          <p className="flex gap-3">
            <TriangleAlert className="w-5 h-5 mt-1 text-amber-700 dark:text-amber-300 shrink-0" aria-hidden="true" />
            {text(tip.mistake)}
          </p>
        </Section>

        {video && (
          <section>
            <h2 className="text-xl mb-3">Watch the demonstration</h2>
            <VideoPlayerCard video={video} />
          </section>
        )}

        {lesson && (
          <Section title="Revisit your learning">
            <Link
              to={`/learning/${module.id}/${lesson.id}`}
              className="inline-flex items-center gap-2 min-h-11 text-primary font-medium underline underline-offset-4"
            >
              <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>
                Module {module.number}: {module.title}
                <br />
                {lesson.title}
              </span>
            </Link>
          </Section>
        )}
      </div>
    </div>
  );
}
