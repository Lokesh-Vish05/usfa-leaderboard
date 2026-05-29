import { useMemo, useState, useRef, useEffect } from 'react';
import type { Athlete } from '../types';
import { normalizeName } from '../data/loader';

interface Props {
  athletes: Athlete[];
  onSelect: (id: string) => void;
}

export function SearchBar({ athletes, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Match against the normalized form so accents/emojis don't break search.
  const results = useMemo(() => {
    const q = normalizeName(query);
    if (!q || q.length < 2) return [];
    return athletes
      .filter(a => normalizeName(a.name).includes(q))
      .slice(0, 12);
  }, [query, athletes]);

  useEffect(() => { setActiveIdx(0); }, [query]);

  // Close dropdown on outside click.
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const show = focused && results.length > 0;

  function pick(athlete: Athlete) {
    onSelect(athlete.id);
    setQuery('');
    setFocused(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!show) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      pick(results[activeIdx]);
    } else if (e.key === 'Escape') {
      setFocused(false);
    }
  }

  return (
    <div className="search" ref={containerRef}>
      <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        className="search-input"
        type="text"
        placeholder="Search by athlete name…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onKeyDown={onKeyDown}
        aria-label="Search athletes"
      />
      {show && (
        <div className="search-results" role="listbox">
          {results.map((a, i) => (
            <div
              key={a.id}
              className={`search-result${i === activeIdx ? ' focused' : ''}`}
              onClick={() => pick(a)}
              onMouseEnter={() => setActiveIdx(i)}
              role="option"
              aria-selected={i === activeIdx}
            >
              <span className="search-result-name">{a.name}</span>
              <span className="search-result-meta">DIV {a.floorRating.toFixed(1)}</span>
              <span className="search-result-meta">{a.gender}</span>
              <span className="search-result-rank">#{indexInBucket(athletes, a) + 1}</span>
            </div>
          ))}
        </div>
      )}
      {focused && query.length >= 2 && results.length === 0 && (
        <div className="search-results">
          <div className="search-empty">No athletes match “{query}”.</div>
        </div>
      )}
    </div>
  );
}

/** Find the athlete's position within their own (floor, gender) bucket. */
function indexInBucket(all: Athlete[], a: Athlete): number {
  const bucket = all
    .filter(x => x.floorRating === a.floorRating && x.gender === a.gender)
    .sort((x, y) => y.totalPoints - x.totalPoints);
  return bucket.findIndex(x => x.id === a.id);
}
