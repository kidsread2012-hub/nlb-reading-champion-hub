// Module-level singleton ensuring only one letter-sound clip plays at a time.
// Starting a new sound stops whatever is currently playing.
// Recordings only: pronunciation is never generated with text-to-speech.

let currentAudio = null;       // HTMLAudioElement currently playing
let currentLetter = null;      // which letter is playing
let listeners = new Set();      // subscribers notified on play/stop

function notify(letter) {
  currentLetter = letter;
  listeners.forEach((fn) => fn(letter));
}

export function onPlayingChange(fn) {
  listeners.add(fn);
  if (currentLetter) fn(currentLetter);
  return () => {
    listeners.delete(fn);
  };
}

export function getPlayingLetter() {
  return currentLetter;
}

export function stopAll() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.onplaying = null;
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio = null;
  }
  notify(null);
}

// onError runs only if this clip itself fails, not when another clip replaces it.
export function playAudio(url, letter, onError) {
  stopAll();
  const audio = new Audio(url);
  currentAudio = audio;
  const fail = () => {
    if (currentAudio !== audio) return;
    currentAudio = null;
    notify(null);
    if (onError) onError();
  };
  audio.onplaying = () => notify(letter);
  audio.onended = () => {
    if (currentAudio === audio) currentAudio = null;
    notify(null);
  };
  audio.onerror = fail;
  audio.play().catch(fail);
}
