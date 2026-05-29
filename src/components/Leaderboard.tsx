import { useMemo } from 'react';
import type { Athlete, Division, Gender } from '../types';
import { rankWithinBucket } from '../data/loader';

interface Props {
  athletes: Athlete[];
  division: Division;
  gender: Gender;
  onAthleteClick: (id: string) => void;
}

export function Leaderboard({ athletes, division, gender, onAthleteClick }: Props) {
  const filtered = useMemo(
    () => rankWithinBucket(athletes, division, gender),
    [athletes, division, gender]
  );

  return (
    <div className="leaderboard">
      <div className="leaderboard-header">
        <div className="leaderboard-title">
          <span className="accent">DIVISION {division.toFixed(1)}</span> · {gender.toUpperCase()}
        </div>
        <div className="leaderboard-count">{filtered.length} athletes</div>
      </div>
      {filtered.length === 0 ? (
        <div className="leaderboard-empty">No athletes ranked in this division yet.</div>
      ) : (
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Athlete</th>
              <th>Total Points</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a, i) => (
              <tr
                key={a.id}
                className={i === 0 ? 'top-rank' : ''}
                onClick={() => onAthleteClick(a.id)}
              >
                <td><span className="rank">{i + 1}</span></td>
                <td><span className="athlete-name">{a.name}</span></td>
                <td><span className="points">{a.totalPoints.toLocaleString()}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
