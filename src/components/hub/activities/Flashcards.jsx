import React from 'react';
import { useLocation } from 'react-router-dom';
import { useHub } from '../HubProvider';
import SoundCard from '../SoundCard';

export default function Flashcards({ activity }) {
  const { entries } = useHub();
  const { pathname } = useLocation();
  return (
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {activity.entryIds.map((id) => (
        <SoundCard key={id} entry={entries[id]} linkLabel="View in Sound Library" from={{ path: pathname, label: 'your lesson' }} />
      ))}
    </div>
  );
}
