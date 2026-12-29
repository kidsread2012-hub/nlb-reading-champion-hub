// Sound Library search. Exact spellings come first, so "s" finds the letter s
// before every word that happens to contain one.

const tidy = (text) => text.toLowerCase().replace(/[/“”"]/g, ' ').replace(/\s+/g, ' ').trim();

function rank(entry, term, about) {
  const spellings = [entry.id, entry.title, ...entry.parts.flatMap((p) => [p.spelling, ...p.patterns])].map(tidy);
  if (spellings.includes(term)) return 0;
  const words = entry.parts.flatMap((p) => p.words.map((w) => w.word.toLowerCase()));
  if (words.includes(term)) return 1;
  if (spellings.some((s) => s.startsWith(term))) return 2;
  if (term.length < 2) return -1;
  const labels = entry.parts.map((p) => tidy(p.label ?? ''));
  if (labels.some((l) => l.includes(term))) return 3;
  if (words.some((w) => w.startsWith(term))) return 4;
  if (about.some((text) => tidy(text).includes(term))) return 5;
  return -1;
}

export function searchSounds(library, entries, query) {
  const term = tidy(query);
  if (!term) return entries;
  const title = (list, id) => library[list].find((item) => item.id === id).title;
  return entries
    .map((entry, order) => ({
      entry,
      order,
      rank: rank(entry, term, [...entry.concepts, title('categories', entry.category), title('groups', entry.group)]),
    }))
    .filter((r) => r.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.order - b.order)
    .map((r) => r.entry);
}
