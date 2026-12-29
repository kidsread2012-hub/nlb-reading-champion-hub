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
  markModule,
} from '@/services';

const HubContext = createContext(null);
export const useHub = () => useContext(HubContext);

const FILES = ['modules', 'sounds', 'audio', 'videos', 'activities', 'questions'];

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
  return {
    version: files.modules.version,
    tracks: files.modules.tracks,
    modules: files.modules.modules,
    library: files.sounds,
    sounds: Object.fromEntries(files.sounds.sounds.map((s) => [s.id, s])),
    audio: files.audio,
    videos: files.videos.videos,
    activities: files.activities.activities,
    questions: files.questions.questions,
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

  useEffect(() => saveHubProgress(progress), [progress]);

  const value = useMemo(
    () => ({
      ...content,
      progress,
      visit: (moduleId, screenId) => setProgress((p) => visitScreen(p, moduleId, screenId)),
      finish: (moduleId, screenId) => setProgress((p) => finishScreen(p, moduleId, screenId)),
      passCheck: (moduleId, screenId) => setProgress((p) => finishCheck(p, moduleId, screenId)),
      mark: (moduleId, complete) => setProgress((p) => markModule(p, moduleId, complete)),
    }),
    [content, progress]
  );

  return (
    <HubContext.Provider value={value}>
      <Outlet />
    </HubContext.Provider>
  );
}
