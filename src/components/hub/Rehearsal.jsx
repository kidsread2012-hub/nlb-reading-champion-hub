import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Eye, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * A stored rehearsal: read the step, decide what to do, then compare with how
 * the children might respond and one possible approach. Anything typed stays on
 * the page and is not saved.
 */
export default function Rehearsal({ rehearsal: { goal, setting, steps } }) {
  const [index, setIndex] = useState(0);
  const [response, setResponse] = useState('');
  const [shown, setShown] = useState(false);
  const field = useId();
  const top = useRef(null);
  const moved = useRef(false);
  const step = steps[index];
  const finished = index === steps.length;

  useEffect(() => {
    if (moved.current) top.current?.focus();
  }, [index]);

  const go = (next) => {
    moved.current = true;
    setIndex(next);
    setResponse('');
    setShown(false);
  };

  return (
    <section>
      <h4 className="text-lg">Rehearse: {goal}</h4>
      <p className="mt-2">{setting}</p>
      <div className="mt-5 rounded-xl border border-border p-4 sm:p-5">
        <p ref={top} tabIndex={-1} className="font-semibold text-primary outline-none">
          {finished ? 'Rehearsal complete' : `Step ${index + 1} of ${steps.length}`}
        </p>
        {finished ? (
          <>
            <p className="mt-2">
              You have worked through every step. Try saying your responses aloud before your next session.
            </p>
            <Button variant="outline" className="h-11 px-5 mt-4" onClick={() => go(0)}>
              <RotateCcw aria-hidden="true" /> Rehearse again
            </Button>
          </>
        ) : (
          <>
            <label htmlFor={field} className="block mt-2 font-medium">
              {step.task}
            </label>
            <textarea
              id={field}
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              rows={3}
              aria-describedby={`${field}-note`}
              className="mt-3 w-full rounded-xl border border-input bg-background px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p id={`${field}-note`} className="mt-1 text-sm text-muted-foreground">
              Writing is optional. You can also say it aloud. Your words stay on this page and are not saved.
            </p>
            {!shown && (
              <Button className="h-11 px-5 mt-4" onClick={() => setShown(true)}>
                <Eye aria-hidden="true" /> See how it might go
              </Button>
            )}
            <div aria-live="polite">
              {shown && (
                <div className="mt-5 space-y-4">
                  <div>
                    <p className="font-semibold">How the children might respond</p>
                    <p>{step.children}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Look for these in your response</p>
                    <ul className="list-disc pl-6 mt-1 space-y-1">
                      {step.lookFor.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-secondary p-4">
                    <p className="font-semibold">One way to do it</p>
                    <p>{step.example}</p>
                  </div>
                </div>
              )}
            </div>
            {shown && (
              <Button className="h-11 px-5 mt-5" onClick={() => go(index + 1)}>
                {index + 1 < steps.length ? 'Next step' : 'Finish'} <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
