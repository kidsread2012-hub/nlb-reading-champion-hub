import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Image as ImageIcon, RotateCcw, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getLastScreen, getModuleState, isCourseComplete, markModule } from '@/services';
import { stopAll } from '@/lib/letterAudioManager';
import { useHub } from '@/components/hub/HubProvider';
import Activity from '@/components/hub/activities';
import Question from '@/components/hub/activities/Question';
import VideoPlayerCard from '@/components/hub/VideoPlayerCard';
import { CARD, Feedback, PlaceholderNote, ProgressBar } from '@/components/hub/common';

const markdown = {
  h2: ({ children }) => <h3 className="text-xl mt-6 mb-2">{children}</h3>,
  h3: ({ children }) => <h4 className="text-lg mt-5 mb-2">{children}</h4>,
  p: ({ children }) => <p className="mb-4">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-1.5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-1.5">{children}</ol>,
  blockquote: ({ children }) => <blockquote className="rounded-xl bg-accent text-accent-foreground px-4 pt-4 pb-0.5 mb-4">{children}</blockquote>,
};

const Body = ({ children }) => <ReactMarkdown components={markdown}>{children || ''}</ReactMarkdown>;

function Visual({ screen }) {
  return (
    <figure>
      {screen.image ? (
        <img src={screen.image.src} alt={screen.image.alt} className="w-full rounded-xl" />
      ) : (
        <div className="aspect-video rounded-xl border-2 border-dashed border-input bg-muted flex flex-col items-center justify-center gap-3 p-4">
          <ImageIcon className="w-9 h-9 text-muted-foreground" aria-hidden="true" />
          <PlaceholderNote>Placeholder: visual to be supplied</PlaceholderNote>
        </div>
      )}
      <figcaption className="mt-4">
        <Body>{screen.body}</Body>
      </figcaption>
    </figure>
  );
}

function KnowledgeCheck({ module, screen }) {
  const { audio, questions, progress, passCheck, finish } = useHub();
  const [solved, setSolved] = useState([]);
  const passed = progress.modules[module.id]?.checks.includes(screen.id);
  // A question that is still waiting for its recording cannot hold anyone back.
  const answerable = screen.questionIds.filter(
    (id) => questions[id] && (questions[id].type !== 'audio-match' || audio.sounds[questions[id].sound])
  );
  const remaining = answerable.filter((id) => !solved.includes(id)).length;

  useEffect(() => {
    if (remaining === 0) {
      passCheck(module.id, screen.id);
      finish(module.id, screen.id);
    }
    // The hub actions only wrap a state setter, so they are left out here.
  }, [remaining, module.id, screen.id]);

  return (
    <div>
      <p>You can change your answer as many times as you like.</p>
      <ol className="mt-6 space-y-10">
        {screen.questionIds.map((id, i) => (
          <li key={id}>
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Question {i + 1} of {screen.questionIds.length}
            </h3>
            {questions[id] ? (
              <Question question={questions[id]} onSolved={() => setSolved((s) => (s.includes(id) ? s : [...s, id]))} />
            ) : (
              <PlaceholderNote>This question has not been added yet</PlaceholderNote>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-8" aria-live="polite">
        {passed && (
          <Feedback correct title="Knowledge check completed">
            <p>Your progress is saved. You can go through the questions again at any time.</p>
          </Feedback>
        )}
      </div>
    </div>
  );
}

function Summary({ module, screen }) {
  const { modules, progress, mark, finish } = useHub();
  const navigate = useNavigate();
  const { status } = getModuleState(module, progress);
  const saved = progress.modules[module.id];
  const skipped = module.screens.filter((s) => s.id !== screen.id && !saved?.done.includes(s.id));
  const next = modules[modules.indexOf(module) + 1];

  const complete = () => {
    const wasComplete = isCourseComplete(modules, progress);
    finish(module.id, screen.id);
    mark(module.id, true);
    if (!wasComplete && isCourseComplete(modules, markModule(progress, module.id, true))) {
      navigate('/learning/complete');
    }
  };

  return (
    <div>
      <Body>{screen.body}</Body>
      {status === 'completed' ? (
        <div className="space-y-4">
          <div role="status">
            <Feedback correct title="Module completed" />
          </div>
          <div className="flex flex-wrap gap-3">
            {next && (
              <Button asChild className="h-11 px-5">
                <Link to={`/learning/${next.id}`}>
                  Go to module {next.number} <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            )}
            <Button variant="outline" className="h-11 px-5" onClick={() => mark(module.id, false)}>
              <RotateCcw aria-hidden="true" /> Mark as not complete
            </Button>
          </div>
        </div>
      ) : (
        <>
          {skipped.length > 0 && (
            <div className="mb-5">
              <p>You have not finished these screens yet:</p>
              <ul className="list-disc pl-6">
                {skipped.map((s) => (
                  <li key={s.id}>
                    <Link className="text-primary underline underline-offset-4" to={`/learning/${module.id}/${s.id}`}>
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Button className="h-11 px-5" onClick={complete}>
            <CheckCircle2 aria-hidden="true" /> Mark as complete
          </Button>
        </>
      )}
    </div>
  );
}

function Screen({ module, screen }) {
  const { videos } = useHub();
  switch (screen.type) {
    case 'objectives':
      return (
        <>
          <p className="mb-4">By the end of this module, you will be able to:</p>
          <ul className="space-y-3">
            {screen.items.map((item) => (
              <li key={item} className="flex gap-3">
                <Target className="w-5 h-5 mt-1 text-primary shrink-0" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </>
      );
    case 'visual':
      return <Visual screen={screen} />;
    case 'video': {
      const video = videos.find((v) => v.id === screen.videoId);
      return video ? <VideoPlayerCard video={video} /> : <PlaceholderNote>This video has not been added yet</PlaceholderNote>;
    }
    case 'practice':
      return <Activity id={screen.activityId} />;
    case 'check':
      return <KnowledgeCheck module={module} screen={screen} />;
    case 'summary':
      return <Summary module={module} screen={screen} />;
    default:
      return <Body>{screen.body}</Body>;
  }
}

function Outline({ module, screen, done }) {
  return (
    <ol className="space-y-1">
      {module.screens.map((s) => (
        <li key={s.id}>
          <Link
            to={`/learning/${module.id}/${s.id}`}
            aria-current={s.id === screen.id ? 'step' : undefined}
            className={`flex items-center gap-2.5 min-h-11 px-3 rounded-lg text-sm ${
              s.id === screen.id ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold' : 'hover:bg-secondary'
            }`}
          >
            <span className="w-5 h-5 rounded-full border border-input flex items-center justify-center shrink-0">
              {done.includes(s.id) && <Check className="w-3.5 h-3.5 text-primary" aria-hidden="true" />}
            </span>
            {s.title}
            {done.includes(s.id) && <span className="sr-only">(completed)</span>}
          </Link>
        </li>
      ))}
    </ol>
  );
}

export default function ModulePlayer() {
  const { moduleId, screenId } = useParams();
  const { modules, progress } = useHub();
  const module = modules.find((m) => m.id === moduleId);
  if (!module) return <Navigate to="/learning" replace />;
  const screen = module.screens.find((s) => s.id === screenId);
  if (!screen) return <Navigate to={`/learning/${module.id}/${getLastScreen(module, progress).id}`} replace />;
  return <Player key={`${module.id}/${screen.id}`} module={module} screen={screen} />;
}

function Player({ module, screen }) {
  const { tracks, progress, visit, finish } = useHub();
  const navigate = useNavigate();
  const heading = useRef(null);
  const index = module.screens.indexOf(screen);
  const previous = module.screens[index - 1];
  const next = module.screens[index + 1];
  const done = progress.modules[module.id]?.done ?? [];

  useEffect(() => {
    visit(module.id, screen.id);
    heading.current?.focus({ preventScroll: true });
    return stopAll;
    // Runs once per screen: the player is remounted for each one.
  }, []);

  const goNext = () => {
    // A knowledge check counts as done only once its questions are answered.
    if (screen.type !== 'check') finish(module.id, screen.id);
    navigate(`/learning/${module.id}/${next.id}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8 pb-28 md:pb-12">
      <Link to="/learning" className="inline-flex items-center gap-2 min-h-11 text-sm text-primary font-medium">
        <ArrowLeft className="w-4 h-4" aria-hidden="true" /> All modules
      </Link>
      <div className="mt-2 mb-6">
        <p className="text-sm text-muted-foreground">{tracks.find((t) => t.id === module.track)?.title}</p>
        <h1 className="text-2xl md:text-3xl font-bold mb-4">
          Module {module.number}
          {module.placeholder ? '' : `: ${module.title}`}
        </h1>
        <ProgressBar value={done.length} max={module.screens.length} label="Screens completed" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[15rem_minmax(0,1fr)] gap-6 items-start">
        <nav aria-label="Screens in this module" className={`${CARD} hidden lg:block p-3 sticky top-6`}>
          <Outline module={module} screen={screen} done={done} />
        </nav>
        <details className={`${CARD} lg:hidden p-3`}>
          <summary className="cursor-pointer font-medium px-1 py-1.5">
            Screen {index + 1} of {module.screens.length}
          </summary>
          <nav aria-label="Screens in this module" className="mt-2">
            <Outline module={module} screen={screen} done={done} />
          </nav>
        </details>
        <article className={`${CARD} p-4 sm:p-5 md:p-8`}>
          <h2 ref={heading} tabIndex={-1} className="text-2xl mb-4 focus-visible:outline-none">
            {screen.title}
          </h2>
          {module.placeholder && (screen.body || screen.items) && (
            <div className="mb-5">
              <PlaceholderNote />
            </div>
          )}
          <Screen module={module} screen={screen} />
          <div className="flex flex-wrap justify-between gap-3 mt-10 pt-6 border-t border-border">
            {previous ? (
              <Button asChild variant="outline" className="h-11 px-5">
                <Link to={`/learning/${module.id}/${previous.id}`}>
                  <ArrowLeft aria-hidden="true" /> Previous
                </Link>
              </Button>
            ) : (
              <span />
            )}
            {next && (
              <Button className="h-11 px-5" onClick={goNext}>
                Next <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
