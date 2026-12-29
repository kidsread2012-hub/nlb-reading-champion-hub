import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, BookOpen, ChevronRight, ClipboardCheck, Layers, Library, MessageCircle, PlaySquare, Volume2 } from 'lucide-react';
import { getAssessments } from '@/services';
import CourseProgress from '@/components/hub/CourseProgress';
import { CARD, PAGE } from '@/components/hub/common';

const SECTIONS = [
  { to: '/learning', icon: BookOpen, title: 'My Learning', text: 'Work through the nine modules at your own pace.', tone: 'bg-teal-100 text-teal-900' },
  { to: '/sounds', icon: Volume2, title: 'Sound Library', text: 'Find a sound, its example words and teaching tips.', tone: 'bg-blue-100 text-blue-900' },
  { to: '/videos', icon: PlaySquare, title: 'Video Library', text: 'Watch demonstrations as often as you like.', tone: 'bg-emerald-100 text-emerald-900' },
  { to: '/progress', icon: BarChart3, title: 'My Progress', text: 'See the modules and knowledge checks you have completed.', tone: 'bg-amber-100 text-amber-900' },
];

function OpenBook() {
  return (
    <svg viewBox="0 0 260 180" className="w-full max-w-xs mx-auto" aria-hidden="true">
      <ellipse cx="130" cy="164" rx="108" ry="9" fill="#0f5f63" opacity=".12" />
      <path d="M130 64c-26-17-62-20-98-13v96c36-7 72-4 98 13z" fill="#fff" stroke="#10696e" strokeWidth="4" strokeLinejoin="round" />
      <path d="M130 64c26-17 62-20 98-13v96c-36-7-72-4-98 13z" fill="#fff" stroke="#10696e" strokeWidth="4" strokeLinejoin="round" />
      <g stroke="#9cc9c6" strokeWidth="5" strokeLinecap="round">
        <path d="M50 78c20-2 42 0 62 8M50 98c20-2 42 0 62 8M50 118c20-2 34 0 46 4" fill="none" />
        <path d="M210 78c-20-2-42 0-62 8M210 98c-20-2-42 0-62 8M210 118c-20-2-34 0-46 4" fill="none" />
      </g>
      <g fontFamily="Andika, sans-serif" fontWeight="700" fontSize="24" textAnchor="middle" fill="#173240">
        <rect x="62" y="8" width="40" height="40" rx="10" fill="#f7d774" /><text x="82" y="36">s</text>
        <rect x="110" y="0" width="40" height="40" rx="10" fill="#a9d8f0" /><text x="130" y="28">a</text>
        <rect x="158" y="8" width="40" height="40" rx="10" fill="#b4e0bd" /><text x="178" y="36">t</text>
      </g>
    </svg>
  );
}

export default function Home() {
  const assessments = getAssessments().length;
  const tools = [
    { to: '/earlier-modules', icon: Layers, title: 'Earlier modules', text: 'The training modules from the first version of this hub.' },
    { to: '/resources', icon: Library, title: 'Resources', text: 'Guides, links and activity materials.' },
    { to: '/coach', icon: MessageCircle, title: 'AI Coach', text: 'Ask questions and rehearse a session.' },
    {
      to: '/assessment',
      icon: ClipboardCheck,
      title: 'Assessment',
      text: assessments ? `Reading assessments. ${assessments} recorded on this device.` : 'Run a reading assessment with a child.',
    },
  ];

  return (
    <div className={PAGE}>
      <section className="grid md:grid-cols-[1.5fr_1fr] gap-8 items-center rounded-3xl bg-teal-50 dark:bg-teal-950/40 border border-border p-6 md:p-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-balance">kidsREAD Volunteer Learning Hub</h1>
          <p className="mt-4 md:text-lg">
            Learn at your own pace how to help children aged 4 to 8 become confident, independent readers. You do not need any
            teaching experience.
          </p>
        </div>
        <OpenBook />
      </section>

      <div className="mt-6">
        <CourseProgress />
      </div>

      <h2 className="text-xl mt-10 mb-4">Explore the hub</h2>
      <ul className="grid sm:grid-cols-2 gap-4">
        {SECTIONS.map(({ to, icon: Icon, title, text, tone }) => (
          <li key={to}>
            <Link to={to} className={`${CARD} h-full p-5 flex gap-4 hover:border-primary`}>
              <span className={`w-11 h-11 rounded-xl shrink-0 flex items-center justify-center ${tone}`}>
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="text-muted-foreground">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="text-xl mt-10 mb-4">More volunteer tools</h2>
      <ul className={`${CARD} divide-y divide-border overflow-hidden`}>
        {tools.map(({ to, icon: Icon, title, text }) => (
          <li key={to}>
            <Link to={to} className="flex items-center gap-4 px-5 py-4 hover:bg-secondary focus-visible:-outline-offset-2">
              <Icon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
              <span className="flex-1">
                <span className="block font-medium">{title}</span>
                <span className="text-sm text-muted-foreground">{text}</span>
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
