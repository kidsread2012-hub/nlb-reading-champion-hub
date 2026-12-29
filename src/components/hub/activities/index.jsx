import React from 'react';
import { useHub } from '../HubProvider';
import { PlaceholderNote } from '../common';
import Flashcards from './Flashcards';
import Blending from './Blending';
import SoundCount from './SoundCount';
import MagicE from './MagicE';
import WordSort from './WordSort';
import Question from './Question';

function Scenario({ activity }) {
  const { questions } = useHub();
  return (
    <div className="space-y-8">
      {activity.questionIds.map((id) => (
        <Question key={id} question={questions[id]} />
      ))}
    </div>
  );
}

const TYPES = {
  flashcards: Flashcards,
  blending: Blending,
  'sound-count': SoundCount,
  'magic-e': MagicE,
  'word-sort': WordSort,
  scenario: Scenario,
};

export default function Activity({ id }) {
  const { activities } = useHub();
  const activity = activities[id];
  const Component = TYPES[activity?.type];
  if (!Component) return <PlaceholderNote>This activity has not been added yet</PlaceholderNote>;
  return (
    <section>
      <h3 className="text-lg mb-2">{activity.title}</h3>
      {activity.sample && activity.type !== 'scenario' && (
        <PlaceholderNote>Sample activity until the approved content is added</PlaceholderNote>
      )}
      <div className="mt-6">
        <Component activity={activity} />
      </div>
    </section>
  );
}
