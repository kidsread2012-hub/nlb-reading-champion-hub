import React, { useState } from 'react';
import { Feedback, Stepper } from '../common';
import { RecordingButton } from '../useRecording';
import { shuffle } from './shuffle';

export default function BuildWord({ activity }) {
  const [index, setIndex] = useState(0);
  const item = activity.words[index];
  return (
    <div>
      <Builder key={item.word} item={item} />
      <Stepper index={index} count={activity.words.length} onChange={setIndex} />
    </div>
  );
}

const TILE = 'flex-1 min-w-0 max-w-20 h-16 rounded-xl border-2 font-literacy text-3xl font-bold';

function Builder({ item: { word, graphemes, from, recordingId } }) {
  const [tiles] = useState(() => shuffle(graphemes.map((g, i) => ({ g, i }))));
  const [placed, setPlaced] = useState([]);
  const full = placed.length === graphemes.length;
  const correct = full && placed.every((t, i) => t.g === graphemes[i]);

  return (
    <div className="text-center">
      <p>
        {from && (
          <>
            Start with <b className="font-literacy">{from}</b>.{' '}
          </>
        )}
        Build <b className="font-literacy text-xl">{word}</b>. Put one tile in each sound box.
      </p>
      <div className="mt-2">
        <RecordingButton id={recordingId} label={word} />
      </div>
      <div role="group" aria-label="Sound boxes" className="flex justify-center gap-2 mt-5">
        {graphemes.map((_, i) =>
          placed[i] ? (
            <button
              key={i}
              type="button"
              disabled={correct}
              aria-label={`Remove ${placed[i].g} from box ${i + 1}`}
              onClick={() => setPlaced(placed.filter((_t, n) => n !== i))}
              className={`${TILE} border-primary bg-accent`}
            >
              {placed[i].g}
            </button>
          ) : (
            <span key={i} className={`${TILE} border-dashed border-input`} />
          )
        )}
      </div>
      <p className="text-sm text-muted-foreground mt-5 mb-2">Letter tiles</p>
      <div role="group" aria-label="Letter tiles" className="flex justify-center gap-2">
        {tiles.map((t) => (
          <button
            key={t.i}
            type="button"
            disabled={placed.includes(t)}
            onClick={() => setPlaced([...placed, t])}
            className={`${TILE} border-border enabled:hover:border-primary disabled:opacity-30`}
          >
            {t.g}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-5 text-left">
        {full && (
          <Feedback correct={correct} title={correct ? `You built ${word}` : 'Not quite yet'}>
            {!correct && <p>Say the word slowly. Select a tile in a box to take it out, then try again.</p>}
          </Feedback>
        )}
      </div>
    </div>
  );
}
