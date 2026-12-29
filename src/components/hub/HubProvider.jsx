import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  loadHubProgress,
  saveHubProgress,
  visitScreen,
  finishScreen,
  finishCheck,
  solveQuestion,
  clearQuestions,
  markModule,
  loadSavedSounds,
  saveSavedSounds,
} from '@/services';

const HubContext = createContext(null);
export const useHub = () => useContext(HubContext);

const FILES = ['modules', 'sounds', 'words', 'audio', 'guidance', 'videos', 'activities', 'questions', 'scenarios', 'coach'];

const byId = (list) => Object.fromEntries(list.map((item) => [item.id, item]));

// The files point to each other by id, so a word, recording or tip is written
// once. These helpers swap each word id for the word itself.
const linkWord = (words) => ({ wordId, ...rest }) => {
  if (!wordId) return { ...rest, word: rest.text };
  const { text, graphemes, soundIds, recordingId } = words[wordId];
  return { ...rest, word: text, graphemes, soundIds, recordingId };
};

const linkEntry = (entry, words) => ({
  ...entry,
  example: linkWord(words)({ wordId: entry.exampleWordId }),
  parts: entry.parts.map((p) => ({ ...p, words: p.wordIds.map((wordId) => linkWord(words)({ wordId })) })),
});

const linkScreen = (screen, words) =>
  screen.visual?.wordIds
    ? { ...screen, visual: { ...screen.visual, words: screen.visual.wordIds.map((wordId) => linkWord(words)({ wordId })) } }
    : screen;

const linkActivity = (activity, words) => ({
  ...activity,
  ...(activity.words && { words: activity.words.map(linkWord(words)) }),
  ...(activity.type === 'magic-e' && {
    pairs: activity.pairs.map((p) => ({
      vowel: p.vowel,
      base: linkWord(words)({ wordId: p.baseId }),
      withE: linkWord(words)({ wordId: p.withEId }),
    })),
  }),
});

// Content is fetched when the page opens rather than bundled, so the files in
// public/content/learning can be edited on the host without a rebuild.
async function loadContent() {
  const parts = await Promise.all(
    FILES.map(async (name) => {
      const res = await fetch(`/content/learning/${name}.json`, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`${name}.json: ${res.status}`);
      return [name, await res.json()];
    })
  );
  const files = Object.fromEntries(parts);
  const words = byId(files.words.words);
  const entries = files.sounds.entries.map((e) => linkEntry(e, words));
  return {
    version: files.modules.version,
    course: files.modules.course,
    tracks: files.modules.tracks,
    modules: files.modules.modules.map((m) => ({ ...m, screens: m.screens.map((s) => linkScreen(s, words)) })),
    library: { ...files.sounds, entries },
    entries: byId(entries),
    sounds: byId(entries.flatMap((e) => e.parts)),
    audio: Object.fromEntries(files.audio.recordings.map((r) => [r.id, r.url])),
    guidance: byId(files.guidance.guidance),
    videos: files.videos.videos,
    activities: Object.fromEntries(
      Object.entries(files.activities.activities).map(([id, a]) => [id, linkActivity(a, words)])
    ),
    questions: files.questions.questions,
    practice: files.scenarios,
    coach: files.coach,
  };
}

/** Layout route that loads the content, then renders the Learning Hub pages. */
export default function HubProvider() {
  const { data, isError, refetch } = useQuery({
    queryKey: ['hub-content'],
    queryFn: loadContent,
    staleTime: Infinity,
  });

  if (isError) {
    return (
      <div role="alert" className="max-w-md mx-auto px-4 py-24 text-center">
        <h1 className="text-xl mb-2">The learning content could not be loaded</h1>
        <p className="text-muted-foreground mb-5">Check your connection, then try again.</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }
  if (!data) {
    return (
      <div role="status" className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-primary animate-spin" aria-hidden="true" />
        <span className="sr-only">Loading</span>
      </div>
    );
  }
  return <HubReady content={data} />;
}

function HubReady({ content }) {
  const [progress, setProgress] = useState(() => loadHubProgress(content.version));

  const [savedSounds, setSavedSounds] = useState(loadSavedSounds);

  useEffect(() => saveHubProgress(progress), [progress]);
  useEffect(() => saveSavedSounds(savedSounds), [savedSounds]);

  const value = useMemo(
    () => ({
      ...content,
      progress,
      savedSounds,
      toggleSaved: (id) => setSavedSounds((list) => (list.includes(id) ? list.filter((s) => s !== id) : [...list, id])),
      visit: (moduleId, screenId) => setProgress((p) => visitScreen(p, moduleId, screenId)),
      finish: (moduleId, screenId) => setProgress((p) => finishScreen(p, moduleId, screenId)),
      passCheck: (moduleId, screenId) => setProgress((p) => finishCheck(p, moduleId, screenId)),
      solve: (moduleId, questionId) => setProgress((p) => solveQuestion(p, moduleId, questionId)),
      retry: (moduleId, questionIds) => setProgress((p) => clearQuestions(p, moduleId, questionIds)),
      mark: (moduleId, complete) => setProgress((p) => markModule(p, moduleId, complete)),
    }),
    [content, progress, savedSounds]
  );

  return (
    <HubContext.Provider value={value}>
      <Outlet />
    </HubContext.Provider>
  );
}
