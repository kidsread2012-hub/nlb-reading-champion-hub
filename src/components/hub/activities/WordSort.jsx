import React, { useState } from 'react';
import { DragDropContext, Draggable, Droppable, useMouseSensor, useTouchSensor } from '@hello-pangea/dnd';
import { Check, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Feedback } from '../common';
import { shuffle } from './shuffle';

const BANK = 'bank';

/**
 * Sort words into categories. Drag with a mouse or finger, or select a word and
 * then a category, which also works with a keyboard and a screen reader.
 */
export default function WordSort({ activity, onSolved }) {
  const { categories, words, instruction } = activity;
  const start = () => ({ [BANK]: shuffle(words.map((w) => w.word)), ...Object.fromEntries(categories.map((c) => [c.id, []])) });
  const [places, setPlaces] = useState(start);
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);
  const [message, setMessage] = useState('');

  const answer = Object.fromEntries(words.map((w) => [w.word, w.category]));
  const wrong = categories.flatMap((c) => places[c.id].filter((w) => answer[w] !== c.id));
  const solved = checked && !places[BANK].length && !wrong.length;

  const move = (word, to, at) => {
    const next = Object.fromEntries(Object.entries(places).map(([id, list]) => [id, list.filter((w) => w !== word)]));
    next[to].splice(at ?? next[to].length, 0, word);
    setPlaces(next);
    setSelected(null);
    setChecked(false);
    setMessage(`${word} moved to ${to === BANK ? 'the word list' : categories.find((c) => c.id === to).label}.`);
  };

  const check = () => {
    setChecked(true);
    setMessage('');
    if (!wrong.length) onSolved?.();
  };

  const reset = () => {
    setPlaces(start());
    setSelected(null);
    setChecked(false);
    setMessage('');
  };

  const zone = (id, label) => (
    <Droppable droppableId={id} isDropDisabled={solved}>
      {(drop, state) => (
        <div
          ref={drop.innerRef}
          {...drop.droppableProps}
          role="group"
          aria-label={label}
          className={`flex flex-wrap content-start gap-2 min-h-20 p-3 rounded-xl border-2 ${
            state.isDraggingOver ? 'border-primary bg-accent' : 'border-dashed border-input'
          }`}
        >
          {places[id].map((word, i) => (
            <Draggable key={word} draggableId={word} index={i} isDragDisabled={solved} disableInteractiveElementBlocking>
              {(drag) => {
                const showMark = checked && id !== BANK;
                const right = answer[word] === id;
                return (
                  <button
                    type="button"
                    ref={drag.innerRef}
                    {...drag.draggableProps}
                    {...drag.dragHandleProps}
                    aria-describedby={undefined}
                    aria-pressed={selected === word}
                    disabled={solved}
                    onClick={() => setSelected(selected === word ? null : word)}
                    className={`inline-flex items-center gap-1.5 min-h-11 px-4 rounded-lg border-2 font-literacy text-lg bg-card text-foreground ${
                      selected === word ? 'border-primary ring-2 ring-primary/40' : 'border-border'
                    }`}
                  >
                    {word}
                    {showMark && (right ? <Check className="w-4 h-4" aria-hidden="true" /> : <X className="w-4 h-4" aria-hidden="true" />)}
                    {showMark && <span className="font-body text-xs">{right ? 'Correct' : 'Try again'}</span>}
                  </button>
                );
              }}
            </Draggable>
          ))}
          {drop.placeholder}
        </div>
      )}
    </Droppable>
  );

  return (
    <DragDropContext
      enableDefaultSensors={false}
      sensors={[useMouseSensor, useTouchSensor]}
      onDragEnd={({ destination, draggableId }) =>
        destination && move(draggableId, destination.droppableId, destination.index)
      }
    >
      {instruction && <p>{instruction}</p>}
      <p className="text-sm text-muted-foreground mt-1 mb-4">Drag each word, or select a word and then choose where to place it.</p>
      <h4 className="font-semibold mb-2">Words to sort</h4>
      {zone(BANK, 'Words to sort')}
      <div className={`grid gap-4 mt-5 ${categories.length % 3 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
        {categories.map((c) => (
          <div key={c.id}>
            <h4 className={`font-literacy font-bold mb-2 ${c.label.length > 4 ? 'text-lg' : 'text-2xl'}`}>{c.label}</h4>
            {zone(c.id, `Words with ${c.label}`)}
            <button
              type="button"
              disabled={!selected}
              onClick={() => move(selected, c.id)}
              className="mt-2 w-full min-h-11 rounded-lg border border-input text-sm font-medium enabled:hover:bg-accent disabled:text-muted-foreground"
            >
              {selected ? `Place “${selected}” in ${c.label}` : 'Select a word first'}
            </button>
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{message}</p>
      <div className="flex flex-wrap gap-3 my-5">
        <Button className="h-11 px-5" onClick={check} disabled={places[BANK].length > 0 || solved}>Check my answers</Button>
        <Button variant="outline" className="h-11 px-5" onClick={reset}>
          <RotateCcw aria-hidden="true" /> Start again
        </Button>
      </div>
      <div aria-live="polite">
        {solved && <Feedback correct title="Every word is in the right place" />}
        {checked && wrong.length > 0 && (
          <Feedback title="Nearly there">
            <p>Look again at: {wrong.join(', ')}. Move each one, then check again.</p>
          </Feedback>
        )}
      </div>
    </DragDropContext>
  );
}
