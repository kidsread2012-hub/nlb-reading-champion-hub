import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useHub } from '@/components/hub/HubProvider';
import SoundCard from '@/components/hub/SoundCard';
import { CARD, PAGE, PageHeader } from '@/components/hub/common';
import { searchSounds } from '@/lib/searchSounds';

const field = 'w-full min-h-11 rounded-lg border border-input bg-card px-3';

function Cards({ entries }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {entries.map((entry) => (
        <SoundCard key={entry.id} entry={entry} />
      ))}
    </div>
  );
}

export default function SoundLibrary() {
  const { library, entries, savedSounds } = useHub();
  // Kept in the address, so going back from a card keeps the search.
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const show = params.get('show') ?? '';
  const group = params.get('group') ?? '';
  const set = (changes) =>
    setParams(
      (now) => {
        Object.entries(changes).forEach(([key, value]) => (value ? now.set(key, value) : now.delete(key)));
        return now;
      },
      { replace: true }
    );

  const levelOf = (entry) => library.categories.find((c) => c.id === entry.category).level;
  const listed = library.entries.filter(
    (e) => (!show || e.category === show || levelOf(e) === show) && (!group || e.group === group)
  );
  const found = searchSounds(library, listed, query);
  const saved = savedSounds.map((id) => entries[id]).filter(Boolean);
  const filtering = Boolean(query || show || group);
  const groups = library.groups.filter((g) => {
    const category = library.categories.find((c) => c.id === g.category);
    return !show || category.id === show || category.level === show;
  });

  return (
    <div className={PAGE}>
      <PageHeader title="Sound Library">
        <b className="text-foreground">Not sure how to pronounce a sound or explain a spelling pattern?</b>
        <br />
        Use the Sound Library to revisit the sounds and phonics patterns covered in the kidsREAD curriculum. Listen to
        pronunciation examples, practise saying the sounds aloud and refresh your knowledge as you prepare for your next
        kidsREAD session.
      </PageHeader>

      <div role="search" className="grid sm:grid-cols-3 gap-4">
        <label className="block text-sm font-medium">
          <span className="block mb-1.5">Search</span>
          <span className="relative block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              autoCapitalize="none"
              className={`${field} pl-9`}
              placeholder="Try sh, night or digraph"
              value={query}
              onChange={(e) => set({ q: e.target.value })}
            />
          </span>
        </label>
        <label className="block text-sm font-medium">
          <span className="block mb-1.5">Show</span>
          <select className={field} value={show} onChange={(e) => set({ show: e.target.value, group: '' })}>
            <option value="">All resources</option>
            {library.levels.map((l) => (
              <option key={l.id} value={l.id}>{l.title} curriculum</option>
            ))}
            {library.categories.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          <span className="block mb-1.5">Learning stage</span>
          <select className={field} value={group} onChange={(e) => set({ group: e.target.value })}>
            <option value="">All stages</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>{g.title}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex items-center justify-between gap-4 my-5 min-h-11">
        <p aria-live="polite" className="font-medium">
          {found.length} {found.length === 1 ? 'card' : 'cards'}
        </p>
        {filtering && (
          <Button variant="outline" className="h-11" onClick={() => setParams({}, { replace: true })}>
            Clear search and filters
          </Button>
        )}
      </div>

      {!filtering && (
        <section className="mb-12" aria-labelledby="saved">
          <h2 id="saved" className="text-xl mb-4">My Saved Sounds</h2>
          {saved.length ? (
            <Cards entries={saved} />
          ) : (
            <p className={`${CARD} flex items-start gap-3 p-4`}>
              <Bookmark className="w-5 h-5 mt-0.5 text-primary shrink-0" aria-hidden="true" />
              Select the bookmark on any card to keep it here for your next session.
            </p>
          )}
        </section>
      )}

      {found.length === 0 && <p>No cards match. Try a different spelling or word, or clear the filters.</p>}
      {query.trim() ? (
        found.length > 0 && (
          <section>
            <h2 className="text-xl mb-4">Search results</h2>
            <Cards entries={found} />
          </section>
        )
      ) : (
        library.levels.map((level) => {
          const categories = library.categories.filter((c) => c.level === level.id && found.some((e) => e.category === c.id));
          if (!categories.length) return null;
          return (
            <section key={level.id} className="mb-14">
              <h2 className="text-2xl mb-5">{level.title}</h2>
              {level.id === 'senior' && show !== 'junior' && (
                <div className={`${CARD} p-5 mb-8`}>
                  <h3 className="text-lg">Foundational phonics revision</h3>
                  <p className="text-muted-foreground">Senior children also revise these Junior sounds and blending skills.</p>
                  <ul className="flex flex-wrap gap-x-5 gap-y-1 mt-2">
                    {library.categories.filter((c) => c.level === 'junior').map((c) => (
                      <li key={c.id}>
                        <Link to={`/sounds?show=${c.id}`} className="inline-flex items-center min-h-11 text-primary font-medium underline underline-offset-4">
                          {c.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {categories.map((category) => (
                <div key={category.id} className="mb-10">
                  <h3 className="text-xl mb-1">{category.title}</h3>
                  {library.groups
                    .filter((g) => g.category === category.id && found.some((e) => e.group === g.id))
                    .map((g) => (
                      <div key={g.id} className="mt-4">
                        <p className="font-medium text-muted-foreground mb-3">{g.title}</p>
                        <Cards entries={found.filter((e) => e.group === g.id)} />
                      </div>
                    ))}
                </div>
              ))}
            </section>
          );
        })
      )}
    </div>
  );
}
