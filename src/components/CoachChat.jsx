import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ChevronDown, History, MessageCircle, Plus, Send, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ConversationHistory from '@/components/coach/ConversationHistory';
import DraftNote from '@/components/hub/DraftNote';
import { useHub } from '@/components/hub/HubProvider';
import { partName } from '@/components/hub/SoundCard';
import { findAnswer } from '@/lib/coach';
import { addCoachMessage, addCoachSession, getCoachConversation } from '@/services';

const noAnswer = (related) =>
  `I don’t have a prepared answer for that yet, and I would rather say so than guess. Try asking in different words${related.length ? ', or choose a question below' : ''}. You can also ask your club coordinator.\n\n**If this is about a child’s safety or wellbeing**, contact the kidsREAD team at [kidsread@nlb.gov.sg](mailto:kidsread@nlb.gov.sg) as soon as you can.`;

/** Builds a Coach answer from a Sound Library entry. */
function soundAnswer({ entry, part }, guidance) {
  const tip = guidance[entry.guidanceId];
  const text = (value) => value.replaceAll('{spelling}', entry.title);
  const words = part.words.map((w) => w.word).join(', ');
  return {
    content: [
      `**${part.label ? partName(entry, part) : entry.title}:** ${text(tip.explanation)}`,
      `**Try this:** ${text(tip.guide)}`,
      `**Look out for:** ${text(tip.mistake)}`,
      `**Example words:** ${words}`,
    ].join('\n\n'),
    links: [
      { to: `/sounds/${entry.id}`, label: `Listen to ${entry.title} in the Sound Library` },
      ...(entry.lesson ? [{ to: `/learning/${entry.lesson.moduleId}/${entry.lesson.screenId}`, label: 'Revisit the lesson' }] : []),
    ],
    source: 'Sound Library',
  };
}

const answerMessage = (answer) => ({
  role: 'assistant',
  content: answer.answer,
  links: answer.links,
  source: answer.source,
});

/** Opening messages after an assessment: stored advice for each area. */
function assessmentOpening(ctx, coach) {
  const areas = ctx.competencies_needing_help ?? [];
  const ids = coach.assessment.filter((a) => areas.some((c) => c.split(' — ')[0].includes(a.area))).map((a) => a.answerIds);
  const find = (id) => coach.answers.find((a) => a.id === id);
  const test = ctx.test_type === 'pre' ? 'pre-test' : 'post-test';
  const result = `${ctx.child_name || 'The child'} scored ${ctx.total_score}/${ctx.total_possible} in the ${test} (${ctx.proficiency_level}).`;
  if (!ids.length) {
    return [
      {
        role: 'assistant',
        content: `${result} No areas were marked as needing support. Ask me a question, or choose one of these to keep building confidence.`,
        related: ['sounds-in-stories', 'different-levels', 'magic-e'],
      },
    ];
  }
  return [
    { role: 'assistant', content: `${result} Here is some advice for the areas that need support: **${areas.map((c) => c.split(' — ')[0]).join(', ')}**.` },
    ...ids.map(([first]) => answerMessage(find(first))),
    { role: 'assistant', content: 'You can also look at these.', related: ids.flatMap((list) => list.slice(1)) },
  ];
}

export default function CoachChat() {
  const { coach, entries, guidance } = useHub();
  const { state } = useLocation();
  const [context, setContext] = useState(state?.assessmentContext ?? null);
  const [messages, setMessages] = useState(() => (context ? assessmentOpening(context, coach) : []));
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const log = useRef(null);
  const lastQuestion = useRef(null);

  // Bring the latest question to the top, so its answer is read from the start.
  useEffect(() => {
    if (!lastQuestion.current || !log.current) return;
    const top = lastQuestion.current.getBoundingClientRect().top - log.current.getBoundingClientRect().top;
    log.current.scrollTo({ top: log.current.scrollTop + top - 16 });
  }, [messages]);

  const ask = (text) => {
    const question = text.trim();
    if (!question) return;
    const found = findAnswer(question, { coach, entries: Object.values(entries) });
    const related = found.related.map((a) => a.id);
    const reply = {
      team: () => ({ role: 'assistant', content: coach.safeguarding.response, team: true }),
      sound: () => ({ role: 'assistant', ...soundAnswer(found, guidance), related }),
      answer: () => ({ ...answerMessage(found.answer), related }),
      none: () => ({ role: 'assistant', content: noAnswer(related), related }),
    }[found.type]();
    const added = [{ role: 'user', content: question }, reply];
    setMessages((list) => [...list, ...added]);
    setInput('');

    // Sensitive messages are shown but never stored on the device.
    if (found.type === 'team') return;
    let id = sessionId;
    if (!id) {
      const title = context ? `Coaching for ${context.child_name || 'child'}` : question;
      id = addCoachSession({ title, type: context ? 'assessment_coaching' : 'coach', context }).id;
      setSessionId(id);
      if (context) messages.filter((m) => !m.team && m.role === 'assistant').forEach((m) => addCoachMessage(id, m));
    }
    added.forEach((m) => addCoachMessage(id, m));
  };

  const open = (session) => {
    setShowHistory(false);
    setMessages(getCoachConversation(session.id));
    setSessionId(session.id);
    setContext(session.type === 'assessment_coaching' ? session.context : null);
  };

  const startNew = () => {
    setMessages([]);
    setSessionId(null);
    setContext(null);
  };

  const lastAsked = messages.findLastIndex((m) => m.role === 'user');

  return (
    <div className="flex flex-col h-[calc(100dvh-3.5rem-5.5rem)] md:h-screen max-w-3xl mx-auto">
      <header className="px-4 md:px-6 py-3 border-b border-border flex items-center gap-3">
        <MessageCircle className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold">kidsREAD Coach</h1>
          <p className="text-sm text-muted-foreground">
            {context ? `Coaching for ${context.child_name || 'child'}` : 'Prepared answers for volunteers'}
          </p>
        </div>
        {messages.length > 0 && (
          <Button variant="outline" className="h-11 px-3" onClick={startNew} aria-label="New question">
            <Plus aria-hidden="true" />
            <span className="hidden md:inline">New question</span>
          </Button>
        )}
        <Button variant="outline" className="h-11 px-3" onClick={() => setShowHistory(true)} aria-label="Past conversations">
          <History aria-hidden="true" />
          <span className="hidden md:inline">Past conversations</span>
        </Button>
      </header>
      {showHistory && <ConversationHistory onClose={() => setShowHistory(false)} onSelect={open} />}

      <div ref={log} role="log" aria-label="Conversation" tabIndex={0} className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
        {messages.length === 0 ? (
          <Welcome coach={coach} onAsk={ask} />
        ) : (
          messages.map((m, i) => (
            <div key={i} ref={i === lastAsked ? lastQuestion : null}>
              {m.role === 'user' ? (
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary text-primary-foreground px-4 py-3 whitespace-pre-wrap break-words">
                  <span className="sr-only">You asked: </span>
                  {m.content}
                </p>
              ) : (
                <Answer message={m} coach={coach} onAsk={ask} />
              )}
            </div>
          ))
        )}
      </div>

      <form
        className="px-4 py-4 border-t border-border bg-card flex gap-2 items-end"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <label htmlFor="coach-question" className="sr-only">
          Your question
        </label>
        <textarea
          id="coach-question"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              ask(input);
            }
          }}
          placeholder="Ask a question"
          rows={1}
          className="flex-1 min-w-0 resize-none rounded-xl border border-input bg-background px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-ring min-h-[52px] max-h-32"
        />
        <Button type="submit" disabled={!input.trim()} className="h-[52px] w-[52px] p-0 shrink-0" aria-label="Ask">
          <Send aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
}

function Welcome({ coach, onAsk }) {
  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl mb-1">What would you like help with?</h2>
        <p className="text-muted-foreground">
          Type a question, or choose a topic. Answers come from prepared kidsREAD content stored in this site. If there is no
          prepared answer, the Coach will tell you.
        </p>
      </div>
      <DraftNote items={coach.answers}>Draft answers, waiting for review by the kidsREAD team</DraftNote>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {coach.topics.map((topic) => (
          <details key={topic.id} className="group">
            <summary className="flex items-center justify-between gap-3 min-h-14 px-5 py-3 cursor-pointer font-medium list-none [&::-webkit-details-marker]:hidden">
              {topic.title}
              <ChevronDown
                className="w-5 h-5 shrink-0 text-primary transition-transform motion-reduce:transition-none group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <ul className="px-3 pb-3">
              {coach.answers
                .filter((a) => a.topic === topic.id)
                .map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => onAsk(a.question)}
                      className="w-full min-h-11 px-3 py-2 rounded-lg text-left text-primary hover:bg-secondary"
                    >
                      {a.question}
                    </button>
                  </li>
                ))}
            </ul>
          </details>
        ))}
      </div>
      <div className="flex gap-3 rounded-2xl border border-amber-500 bg-amber-50 p-5 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
        <ShieldAlert className="w-5 h-5 mt-1 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-base font-semibold">Worried about a child?</h2>
          <p>
            Contact the kidsREAD team directly at{' '}
            <a href="mailto:kidsread@nlb.gov.sg" className="font-medium underline underline-offset-4">
              kidsread@nlb.gov.sg
            </a>
            . The Coach cannot advise on safeguarding, privacy, family circumstances or complaints.
          </p>
        </div>
      </div>
    </div>
  );
}

function Answer({ message: { content, links, source, related, team }, coach, onAsk }) {
  const questions = (related ?? []).map((id) => coach.answers.find((a) => a.id === id)).filter(Boolean);
  return (
    <div
      className={`max-w-[92%] rounded-2xl rounded-bl-md border px-4 py-3 ${
        team
          ? 'border-amber-500 bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100'
          : 'border-border bg-card'
      }`}
    >
      <div className="space-y-3 break-words [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5 [&_li]:mt-1 [&_strong]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_a]:font-medium">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
      {links?.length > 0 && (
        <ul className="mt-3">
          {links.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className="inline-flex items-center min-h-11 text-primary font-medium underline underline-offset-4">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {source && <p className="mt-2 text-sm text-muted-foreground">Source: {source}</p>}
      {questions.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-sm font-medium">You could also ask</p>
          <ul>
            {questions.map((q) => (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => onAsk(q.question)}
                  className="min-h-11 py-1.5 text-left text-primary underline underline-offset-4"
                >
                  {q.question}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
