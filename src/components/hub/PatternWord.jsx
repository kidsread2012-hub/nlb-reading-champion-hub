import React from 'react';

/** Marks a spelling pattern inside a word, including split ones (a_e). */
export default function PatternWord({ word, patterns, className = '' }) {
  const pattern = patterns.find((p) => new RegExp(p.replace('_', '.')).test(word));
  const start = pattern ? word.search(new RegExp(pattern.replace('_', '.'))) : -1;
  return (
    <span className={`font-literacy ${className}`}>
      {[...word].map((letter, i) => {
        const mark = pattern?.[i - start];
        return mark && mark !== '_' ? (
          <b key={i} className="text-primary underline underline-offset-4">{letter}</b>
        ) : (
          <span key={i}>{letter}</span>
        );
      })}
    </span>
  );
}
