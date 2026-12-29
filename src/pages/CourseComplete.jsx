import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { PartyPopper, PlaySquare, Volume2 } from 'lucide-react';
import { isCourseComplete } from '@/services';
import { useHub } from '@/components/hub/HubProvider';
import { CARD, PAGE } from '@/components/hub/common';

const NEXT = [
  { to: '/sounds', icon: Volume2, title: 'Revisit the Sound Library', text: 'Listen again and practise the sounds.' },
  { to: '/videos', icon: PlaySquare, title: 'Revisit the Video Library', text: 'Watch the demonstrations once more.' },
];

export default function CourseComplete() {
  const { course, modules, progress } = useHub();
  if (!isCourseComplete(modules, progress)) return <Navigate to="/learning" replace />;
  return (
    <div className={PAGE}>
      <section className="rounded-3xl border border-border bg-accent text-accent-foreground p-8 md:p-12 text-center">
        <PartyPopper className="w-12 h-12 mx-auto" aria-hidden="true" />
        <h1 className="text-2xl md:text-4xl font-bold mt-4 text-balance">{course.completion.title}</h1>
        {course.completion.body.map((text) => (
          <p key={text} className="mt-4 max-w-2xl mx-auto md:text-lg">{text}</p>
        ))}
      </section>
      <h2 className="text-xl mt-10 mb-4">Before your in-person workshop</h2>
      <ul className="grid sm:grid-cols-2 gap-4">
        {NEXT.map(({ to, icon: Icon, title, text }) => (
          <li key={to}>
            <Link to={to} className={`${CARD} h-full p-5 flex gap-4 hover:border-primary`}>
              <Icon className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="text-muted-foreground">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground mt-8">
        This page marks the end of your self-paced learning. It is not a formal teaching qualification or certification.
      </p>
    </div>
  );
}
