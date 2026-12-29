import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useHub } from '@/components/hub/HubProvider';
import DraftNote from '@/components/hub/DraftNote';
import Rehearsal from '@/components/hub/Rehearsal';
import Question from '@/components/hub/activities/Question';
import { CARD, PAGE, PageHeader } from '@/components/hub/common';

export default function Scenarios() {
  const { practice } = useHub();
  const { hash } = useLocation();
  const [open, setOpen] = useState(hash.slice(1));

  useEffect(() => {
    if (!hash) return;
    setOpen(hash.slice(1));
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <div className={PAGE}>
      <PageHeader title="Scenario Practice">
        Meet situations from real sessions. Decide what you would do, then rehearse the session step by step. This practice
        is extra, so it does not count towards your course progress.
      </PageHeader>
      <div className="mb-8 -mt-3">
        <DraftNote items={practice.scenarios}>
          Draft scenarios and sample responses, waiting for review by the kidsREAD team
        </DraftNote>
      </div>
      {practice.segments.map((segment) => (
        <section key={segment.id} className="mb-10">
          <h2 className="text-xl">{segment.title}</h2>
          <p className="text-muted-foreground mb-4">{segment.description}</p>
          <ul className="space-y-3">
            {practice.scenarios.filter((s) => s.segment === segment.id).map((s) => (
              <li key={s.id} id={s.id} className={`${CARD} scroll-mt-20`}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={open === s.id}
                    onClick={() => setOpen(open === s.id ? '' : s.id)}
                    className="w-full min-h-14 flex items-center justify-between gap-3 px-5 py-4 rounded-2xl text-left font-semibold hover:bg-secondary"
                  >
                    {s.title}
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-primary transition-transform motion-reduce:transition-none ${open === s.id ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {open === s.id && <Scenario scenario={s} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Scenario({ scenario: { questions, rehearsal } }) {
  return (
    <div className="px-5 pb-6">
      <div className="space-y-8 pt-2">
        {questions.map((q) => (
          <Question key={q.situation} question={q} />
        ))}
      </div>
      <div className="mt-8 pt-6 border-t border-border">
        <Rehearsal rehearsal={rehearsal} />
      </div>
    </div>
  );
}
