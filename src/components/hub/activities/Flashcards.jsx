import React from 'react';
import { useHub } from '../HubProvider';
import SoundCard from './SoundCard';

export default function Flashcards({ activity }) {
  const { sounds } = useHub();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {activity.sounds.map((id) => sounds[id] && <SoundCard key={id} sound={sounds[id]} />)}
    </div>
  );
}
