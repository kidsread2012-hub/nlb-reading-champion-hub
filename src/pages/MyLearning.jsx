import React from 'react';
import CourseProgress from '@/components/hub/CourseProgress';
import ModuleTile from '@/components/hub/ModuleTile';
import { useHub } from '@/components/hub/HubProvider';
import { PAGE, PageHeader, PlaceholderNote } from '@/components/hub/common';

export default function MyLearning() {
  const { tracks, modules } = useHub();
  return (
    <div className={PAGE}>
      <PageHeader title="My Learning">Every module is open to every volunteer, in any order.</PageHeader>
      <CourseProgress />
      {modules.some((m) => m.placeholder) && (
        <div className="mt-6">
          <PlaceholderNote>
            Module titles, text, times and the split between the two groups are placeholders until the approved curriculum is added.
          </PlaceholderNote>
        </div>
      )}
      {tracks.map((track) => {
        const list = modules.filter((m) => m.track === track.id);
        return (
          <section key={track.id} className="mt-10">
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <h2 className="text-xl">{track.title}</h2>
              <span className="text-sm text-muted-foreground">{list.length} modules</span>
            </div>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {list.map((m) => (
                <ModuleTile key={m.id} module={m} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
