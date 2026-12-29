import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { getModuleState } from '@/services';
import { useHub } from './HubProvider';
import { CARD, StatusLabel } from './common';

const TONES = {
  foundational: 'bg-teal-100 text-teal-900 dark:bg-teal-900 dark:text-teal-50',
  practice: 'bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-50',
  senior: 'bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-50',
};

export default function ModuleTile({ module }) {
  const { progress } = useHub();
  const state = getModuleState(module, progress);
  const action = { completed: 'Review', in_progress: 'Continue', not_started: 'Start' }[state.status];
  return (
    <li className={`${CARD} p-5 flex flex-col`}>
      <div className="flex items-center justify-between gap-3">
        <span className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg font-bold ${TONES[module.track]}`} aria-hidden="true">
          {module.number}
        </span>
        <StatusLabel status={state.status} />
      </div>
      <h3 className="text-lg mt-4">{module.title}</h3>
      <p className="text-muted-foreground mt-1 flex-1">{module.description}</p>
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground mt-4">
        <Clock className="w-4 h-4" aria-hidden="true" />
        {module.minutes ? `About ${module.minutes} minutes` : 'Time to be confirmed'}
      </p>
      {state.status === 'in_progress' && (
        <p className="text-sm text-muted-foreground mt-1">
          {state.done} of {state.total} screens completed
        </p>
      )}
      <Link
        to={`/learning/${module.id}`}
        aria-label={`${action} module ${module.number}: ${module.title}`}
        className="mt-4 min-h-11 inline-flex items-center justify-center gap-2 rounded-lg border border-primary text-primary font-medium hover:bg-secondary"
      >
        {action} <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </li>
  );
}
