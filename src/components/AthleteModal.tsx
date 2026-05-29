import { useEffect } from 'react';
import type { Athlete } from '../types';

interface Props {
  athlete: Athlete;
  onClose: () => void;
}

export function AthleteModal({ athlete, onClose }: Props) {
  // Esc to close + lock body scroll while open.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
          <h2 className="modal-athlete-name">{athlete.name}</h2>
          <div className="modal-athlete-meta">
            {athlete.gender} · Division {athlete.floorRating.toFixed(1)}
          </div>
        </div>

        <div className="modal-stats">
          <div className="modal-stat">
            <div className="modal-stat-label">Current Rating</div>
            <div className="modal-stat-value accent">{athlete.currentRating.toFixed(2)}</div>
          </div>
          <div className="modal-stat">
            <div className="modal-stat-label">Floor</div>
            <div className="modal-stat-value">{athlete.floorRating.toFixed(1)}</div>
          </div>
          <div className="modal-stat">
            <div className="modal-stat-label">Comps</div>
            <div className="modal-stat-value">{athlete.compCount}</div>
          </div>
          <div className="modal-stat">
            <div className="modal-stat-label">Total Points</div>
            <div className="modal-stat-value">{athlete.totalPoints.toLocaleString()}</div>
          </div>
        </div>

        <div className="modal-body">
          <h3 className="modal-section-title">Competition Breakdown</h3>
          <table className="comp-table">
            <thead>
              <tr>
                <th>Competition</th>
                <th>Type</th>
                <th>Placement</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {athlete.comps.map((c, i) => (
                <tr key={i}>
                  <td><span className="comp-name">{c.compName}</span></td>
                  <td>
                    <span className={`comp-type ${c.type.toLowerCase()}`}>{c.type}</span>
                  </td>
                  <td>#{c.rank}</td>
                  <td><span className="comp-points">{c.points.toLocaleString()}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="modal-total">
            <span className="modal-total-label">Total Points</span>
            <span className="modal-total-value">{athlete.totalPoints.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
