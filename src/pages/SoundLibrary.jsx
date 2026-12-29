import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useHub } from '@/components/hub/HubProvider';
import SoundCard from '@/components/hub/activities/SoundCard';
import { PAGE, PageHeader, PlaceholderNote } from '@/components/hub/common';

const NONE = { level: '', stage: '', category: '' };
const field = 'w-full min-h-11 rounded-lg border border-input bg-card px-3';

export default function SoundLibrary() {
  const { library } = useHub();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(NONE);

  const term = query.trim().toLowerCase();
  const found = library.sounds.filter(
    (s) =>
      Object.entries(filters).every(([key, value]) => !value || s[key] === value) &&
      (!term || [s.grapheme, ...s.words].some((text) => text.toLowerCase().includes(term)))
  );
  const clear = () => {
    setQuery('');
    setFilters(NONE);
  };

  const select = (key, label, all, options) => (
    <label className="block text-sm font-medium">
      <span className="block mb-1.5">{label}</span>
      <select className={field} value={filters[key]} onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}>
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.title}</option>
        ))}
      </select>
    </label>
  );

  return (
    <div className={PAGE}>
      <PageHeader title="Sound Library">
        Look up any sound while you learn, or when you are preparing for a kidsREAD session.
      </PageHeader>
      <div role="search" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <label className="block text-sm font-medium">
          <span className="block mb-1.5">Search</span>
          <span className="relative block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <input type="search" className={`${field} pl-9`} placeholder="Spelling or word" value={query} onChange={(e) => setQuery(e.target.value)} />
          </span>
        </label>
        {select('level', 'Curriculum', 'Junior and Senior', library.levels)}
        {select('stage', 'Learning stage', 'All stages', library.stages)}
        {select('category', 'Phonics category', 'All categories', library.categories)}
      </div>
      {library.provisional && (
        <div className="mt-5">
          <PlaceholderNote>
            This is a starter list. The full set of sounds, and the Junior, Senior and stage labels, will follow the approved
            curriculum.
          </PlaceholderNote>
        </div>
      )}
      <div className="flex items-center justify-between gap-4 my-5 min-h-11">
        <p aria-live="polite" className="font-medium">
          {found.length} {found.length === 1 ? 'sound' : 'sounds'}
        </p>
        {(term || Object.values(filters).some(Boolean)) && (
          <Button variant="outline" className="h-11" onClick={clear}>Clear search and filters</Button>
        )}
      </div>
      {found.length === 0 && <p>No sounds match. Try a different word or clear the filters.</p>}
      {library.categories.map((category) => {
        const list = found.filter((s) => s.category === category.id);
        if (!list.length) return null;
        return (
          <section key={category.id} className="mb-10">
            <h2 className="text-xl mb-4">{category.title}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {list.map((s) => (
                <SoundCard key={s.id} sound={s} details />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
