import React, { useState, useEffect } from 'react';
import { HelpCircle, Loader2, CheckCircle2, XCircle, Lightbulb, RotateCcw } from 'lucide-react';
import { ai } from '@/services';

// Pop-quiz choices come from the module content (checkpoint.options +
// checkpoint.explanation in content/modules.json). Only a checkpoint with no
// written choices falls back to generating them with AI.

// Module-level cache keyed by checkpoint prompt — avoids re-calling the AI
const cache = new Map();

/** Small stable hash so each quiz gets the same shuffled order every visit. */
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Check there is exactly one recommended option, then shuffle the options in
 * an order fixed by the question text (so the right answer isn't always
 * first, and a saved answer still points at the same option after a reload).
 */
function prepareQuiz(prompt, data) {
  const options = Array.isArray(data?.options)
    ? data.options.filter((o) => o && typeof o.text === 'string' && o.text.trim())
    : [];
  if (options.length < 2 || options.filter((o) => o.is_recommended === true).length !== 1) {
    throw new Error('Quiz needs at least two options and exactly one recommended answer');
  }
  let seed = hashString(prompt) || 1;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const shuffled = [...options];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return { options: shuffled, explanation: data.explanation || '' };
}

function writtenQuiz(checkpoint) {
  if (!Array.isArray(checkpoint.options) || checkpoint.options.length === 0) return null;
  try {
    return prepareQuiz(checkpoint.prompt, checkpoint);
  } catch (err) {
    console.error(`Pop quiz "${checkpoint.prompt.slice(0, 40)}…" has invalid options:`, err.message);
    return null;
  }
}

async function generateQuiz(checkpoint) {
  const res = await ai.generateCheckpointOptions({
    prompt: checkpoint.prompt,
    model_answer: checkpoint.model_answer,
  });
  return prepareQuiz(checkpoint.prompt, res.data);
}

export default function CheckpointCard({ checkpoint, index = 1, initialSelected = null, onAnswered }) {
  const written = writtenQuiz(checkpoint);
  const initial = written || cache.get(checkpoint.prompt) || null;
  const [options, setOptions] = useState(initial?.options || null);
  const [explanation, setExplanation] = useState(initial?.explanation || '');
  const [loading, setLoading] = useState(!initial);
  const [selected, setSelected] = useState(initialSelected);
  const [error, setError] = useState(false);

  useEffect(() => {
    const ready = writtenQuiz(checkpoint) || cache.get(checkpoint.prompt);
    if (ready) {
      setOptions(ready.options);
      setExplanation(ready.explanation);
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const data = await generateQuiz(checkpoint);
        if (cancelled) return;
        cache.set(checkpoint.prompt, data);
        setOptions(data.options);
        setExplanation(data.explanation);
        setLoading(false);
      } catch (err) {
        if (cancelled) return;
        setError(true);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [checkpoint.prompt, checkpoint.model_answer, checkpoint.options]);

  const handleSelect = (i) => {
    if (selected !== null) return;
    setSelected(i);
    if (onAnswered) onAnswered(index - 1, i, options[i].is_recommended);
  };

  const handleTryAgain = () => {
    setSelected(null);
  };

  const handleRetry = () => {
    setError(false);
    setLoading(true);
    setSelected(null);
    cache.delete(checkpoint.prompt);
    (async () => {
      try {
        const data = await generateQuiz(checkpoint);
        cache.set(checkpoint.prompt, data);
        setOptions(data.options);
        setExplanation(data.explanation);
        setLoading(false);
      } catch (err) {
        setError(true);
        setLoading(false);
      }
    })();
  };

  return (
    <div className="my-7 rounded-2xl bg-muted/40 border border-border/60 p-5 md:p-6 not-prose">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Pop quiz {index}
          </p>
          <p className="text-base font-semibold text-foreground mt-0.5">What would you do?</p>
        </div>
      </div>
      <p className="text-base text-foreground leading-relaxed mb-4 pl-12">
        {checkpoint.prompt}
      </p>

      {/* Loading state */}
      {loading && (
        <div className="pl-12 flex items-center gap-2 text-muted-foreground py-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-base">Preparing options...</span>
        </div>
      )}

      {/* Error fallback: show the recommended answer directly */}
      {error && !loading && (
        <div className="pl-12 space-y-3">
          <div className="p-4 rounded-xl bg-card border border-border/60">
            <p className="text-base font-semibold text-primary mb-1.5 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" /> Recommended approach
            </p>
            <p className="text-base text-foreground leading-relaxed">{checkpoint.model_answer}</p>
          </div>
          <button
            onClick={handleRetry}
            className="text-base text-amber-700 underline hover:text-amber-800"
          >
            Try multiple-choice again
          </button>
        </div>
      )}

      {/* Multiple-choice options */}
      {options && !loading && !error && (
        <div className="pl-12 space-y-2.5">
          {options.map((opt, i) => {
            const isSelected = selected === i;
            const isRecommended = opt.is_recommended;
            const showResult = selected !== null;

            let cls = 'border border-border bg-card hover:border-primary/40 hover:bg-primary/5';
            if (showResult) {
              if (isRecommended) {
                cls = 'border border-emerald-500 bg-emerald-50';
              } else if (isSelected) {
                cls = 'border border-red-400 bg-red-50';
              } else {
                cls = 'border border-border bg-card opacity-60';
              }
            }

            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={showResult}
                className={`flex items-start gap-3 w-full text-left p-4 rounded-xl transition-colors ${cls}`}
              >
                <div className="shrink-0 mt-0.5">
                  {showResult && isRecommended && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                  {showResult && !isRecommended && isSelected && <XCircle className="w-5 h-5 text-red-500" />}
                  {!showResult && (
                    <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30" />
                  )}
                </div>
                <span className="text-base text-foreground leading-relaxed">{opt.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Status line after selection */}
      {selected !== null && options && !error && (
        <div className="mt-4 ml-12">
          {options[selected]?.is_recommended ? (
            <p className="text-sm font-semibold text-emerald-600">Nice! That's the recommended approach.</p>
          ) : (
            <p className="text-sm font-semibold text-amber-600">
              Not quite — the recommended approach is highlighted below.
            </p>
          )}
        </div>
      )}

      {/* Explanation reveal after selection */}
      {selected !== null && options && !error && (
        <div className="mt-4 ml-12 p-4 rounded-xl bg-card border border-border/60">
          <p className="text-base font-semibold text-primary mb-1.5 flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4" /> Why this approach?
          </p>
          <p className="text-base text-foreground leading-relaxed">{explanation}</p>
        </div>
      )}

      {/* Try Again button after selection */}
      {selected !== null && options && !error && (
        <button
          onClick={handleTryAgain}
          className="mt-4 ml-12 inline-flex items-center gap-2 text-base font-medium text-primary hover:text-primary/80 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Try Again
        </button>
      )}
    </div>
  );
}