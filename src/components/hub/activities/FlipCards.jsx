import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

/** Cards that reveal their explanation when selected. */
export default function FlipCards({ activity }) {
  const [open, setOpen] = useState([]);
  const toggle = (i) => setOpen(open.includes(i) ? open.filter((n) => n !== i) : [...open, i]);
  return (
    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 items-start">
      {activity.cards.map((card, i) => (
        <li key={card.title} className="rounded-xl border-2 border-border bg-card">
          <button
            type="button"
            aria-expanded={open.includes(i)}
            onClick={() => toggle(i)}
            className="w-full min-h-14 flex items-center justify-between gap-3 p-4 rounded-xl text-left font-semibold hover:bg-secondary"
          >
            {card.title}
            <ChevronDown
              className={`w-5 h-5 shrink-0 text-primary transition-transform motion-reduce:transition-none ${open.includes(i) ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
          {open.includes(i) && <p className="px-4 pb-4">{card.text}</p>}
        </li>
      ))}
    </ul>
  );
}
