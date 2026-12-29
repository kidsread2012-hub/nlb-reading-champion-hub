// "My Saved Sounds": Sound Library bookmarks, kept in this browser only and
// apart from learning progress, so a new course version does not clear them.

const KEY = 'nlb_saved_sounds';

export function loadSavedSounds() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function saveSavedSounds(ids) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Storage is full or blocked: bookmarks last for this visit only.
  }
}
