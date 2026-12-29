import React, { useState } from 'react';
import { Feedback } from '../common';

export default function Checklist({ activity }) {
  const [ticked, setTicked] = useState([]);
  const toggle = (item) => setTicked(ticked.includes(item) ? ticked.filter((t) => t !== item) : [...ticked, item]);
  return (
    <fieldset>
      <legend className="mb-4">{activity.instruction}</legend>
      <div className="space-y-2">
        {activity.items.map((item) => (
          <label key={item} className="flex items-start gap-3 rounded-xl border border-border p-4 cursor-pointer hover:bg-secondary">
            <input type="checkbox" className="w-5 h-5 mt-1 shrink-0 accent-teal-700" checked={ticked.includes(item)} onChange={() => toggle(item)} />
            {item}
          </label>
        ))}
      </div>
      <div aria-live="polite" className="mt-4">
        {ticked.length === activity.items.length && <Feedback correct title="You are ready for your session" />}
      </div>
    </fieldset>
  );
}
