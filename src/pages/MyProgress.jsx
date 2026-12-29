import React from 'react';
import { Link } from 'react-router-dom';
import { getModuleState } from '@/services';
import CourseProgress from '@/components/hub/CourseProgress';
import { useHub } from '@/components/hub/HubProvider';
import { CARD, PAGE, PageHeader, StatusLabel } from '@/components/hub/common';

const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function MyProgress() {
  const { modules, progress } = useHub();
  return (
    <div className={PAGE}>
      <PageHeader title="My Progress">
        Your progress is saved only in this browser, on this device. No personal details are collected.
      </PageHeader>
      <CourseProgress />
      <h2 className="text-xl mt-10 mb-4">Module by module</h2>
      <ul className={`${CARD} divide-y divide-border`}>
        {modules.map((m) => {
          const s = getModuleState(m, progress);
          return (
            <li key={m.id} className="p-5 grid sm:grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-2">
              <div>
                <Link to={`/learning/${m.id}`} className="font-semibold text-primary underline-offset-4 hover:underline">
                  {m.placeholder ? m.title : `Module ${m.number}: ${m.title}`}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {s.done} of {s.total} screens · {s.checksDone} of {s.checksTotal} knowledge checks
                </p>
              </div>
              <div className="sm:text-right">
                <StatusLabel status={s.status} />
                {s.completedDate && <p className="text-sm text-muted-foreground">{formatDate(s.completedDate)}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
