import { DIVISIONS } from '../types';
import type { Division, Gender } from '../types';

interface Props {
  division: Division;
  gender: Gender;
  onDivisionChange: (d: Division) => void;
  onGenderChange: (g: Gender) => void;
}

export function FilterBar({ division, gender, onDivisionChange, onGenderChange }: Props) {
  return (
    <div className="filters">
      <div className="filter-group">
        <span className="filter-label">Division</span>
        <div className="chips" role="radiogroup" aria-label="Division">
          {DIVISIONS.map(d => (
            <button
              key={d}
              className={`chip${d === division ? ' active' : ''}`}
              onClick={() => onDivisionChange(d)}
              role="radio"
              aria-checked={d === division}
            >
              {d.toFixed(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <span className="filter-label">Gender</span>
        <div className="chips" role="radiogroup" aria-label="Gender">
          {(['Male', 'Female'] as const).map(g => (
            <button
              key={g}
              className={`chip${g === gender ? ' active' : ''}`}
              onClick={() => onGenderChange(g)}
              role="radio"
              aria-checked={g === gender}
            >
              {g}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
