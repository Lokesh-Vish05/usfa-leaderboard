import { useEffect, useMemo, useState } from 'react';
import './App.css';
import type { Athlete, Division, Gender } from './types';
import { loadAthletes } from './data/loader';
import { SearchBar } from './components/SearchBar';
import { FilterBar } from './components/FilterBar';
import { Leaderboard } from './components/Leaderboard';
import { AthleteModal } from './components/AthleteModal';

export default function App() {
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Default filter state per requirements: 4.0 / Male on load.
  const [division, setDivision] = useState<Division>(4.0);
  const [gender, setGender] = useState<Gender>('Male');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    loadAthletes()
      .then((data) => { setAthletes(data); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  const selected = useMemo(
    () => athletes.find(a => a.id === selectedId) ?? null,
    [athletes, selectedId]
  );

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">USFA</span>
          <span className="brand-title">LEADERBOARD</span>
          <span className="brand-sub" style={{ marginLeft: 'auto' }}>
            Official Athlete Rankings
          </span>
        </div>
        <SearchBar athletes={athletes} onSelect={setSelectedId} />
      </header>

      <main className="app-main">
        <FilterBar
          division={division}
          gender={gender}
          onDivisionChange={setDivision}
          onGenderChange={setGender}
        />

        {loading && <div className="leaderboard-loading">Loading athlete data…</div>}
        {error && <div className="leaderboard-loading">Error: {error}</div>}
        {!loading && !error && (
          <Leaderboard
            athletes={athletes}
            division={division}
            gender={gender}
            onAthleteClick={setSelectedId}
          />
        )}
      </main>

      {selected && (
        <AthleteModal athlete={selected} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}
