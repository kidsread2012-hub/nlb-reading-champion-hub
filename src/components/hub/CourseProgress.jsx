import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PartyPopper } from 'lucide-react';
import { getModuleState, getResumePoint, isCourseComplete } from '@/services';
import { Button } from '@/components/ui/button';
import { useHub } from './HubProvider';
import { CARD, ProgressBar } from './common';

/** Overall progress with a button that returns to the last visited screen. */
export default function CourseProgress() {
  const { modules, progress } = useHub();
  const completed = modules.filter((m) => getModuleState(m, progress).status === 'completed').length;
  const resume = getResumePoint(modules, progress);
  const started = progress.activeModuleId !== null;

  return (
    <section aria-label="Course progress" className={`${CARD} p-5 md:p-6`}>
      <ProgressBar value={completed} max={modules.length} label="Modules completed" />
      <div className="flex flex-wrap items-center justify-between gap-4 mt-5">
        {resume && (
          <>
            <p>
              <span className="block text-sm text-muted-foreground">{started ? 'Pick up where you left off' : 'Your first step'}</span>
              <span className="font-semibold">
                Module {resume.module.number}: {resume.screen.title}
              </span>
            </p>
            <Button asChild className="h-11 px-5">
              <Link to={`/learning/${resume.module.id}/${resume.screen.id}`}>
                {started ? 'Resume' : 'Start learning'} <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </>
        )}
        {isCourseComplete(modules, progress) && (
          <Button asChild variant="outline" className="h-11 px-5">
            <Link to="/learning/complete">
              <PartyPopper aria-hidden="true" /> View your completion page
            </Link>
          </Button>
        )}
      </div>
    </section>
  );
}
