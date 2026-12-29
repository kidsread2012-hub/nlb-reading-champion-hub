import React from 'react';
import CourseProgress from '@/components/hub/CourseProgress';
import ModuleTile from '@/components/hub/ModuleTile';
import { useHub } from '@/components/hub/HubProvider';
import { CARD, PAGE, PageHeader } from '@/components/hub/common';

export default function MyLearning() {
  const { course, tracks, modules } = useHub();
  return (
    <div className={PAGE}>
      <PageHeader title="My Learning">{course.title}. Every module is open to every volunteer, in any order.</PageHeader>
      <CourseProgress />
      <section className={`${CARD} mt-6 p-5 md:p-6`}>
        <h2 className="text-lg">By the end of this course, you will be able to:</h2>
        <ul className="list-disc pl-5 mt-3 space-y-1.5">
          {course.outcomes.map((outcome) => (
            <li key={outcome}>{outcome}</li>
          ))}
        </ul>
      </section>
      {tracks.map((track) => {
        const list = modules.filter((m) => m.track === track.id);
        return (
          <section key={track.id} className="mt-10">
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <div>
                <h2 className="text-xl">{track.title}</h2>
                <p className="text-muted-foreground">{track.description}</p>
              </div>
              <span className="shrink-0 text-sm text-muted-foreground">{list.length} {list.length === 1 ? 'module' : 'modules'}</span>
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
