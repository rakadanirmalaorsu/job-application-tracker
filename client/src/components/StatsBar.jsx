import { STATUSES } from '../api/client';

export default function StatsBar({ stats, activeStatus, onSelect }) {
  if (!stats) return null;
  return (
    <section className="stats">
      <button className={`stat ${!activeStatus ? 'active' : ''}`} onClick={() => onSelect('')}>
        <strong>{stats.total}</strong>
        <span>All</span>
      </button>
      {STATUSES.map((s) => (
        <button key={s} className={`stat stat-${s.toLowerCase()} ${activeStatus === s ? 'active' : ''}`} onClick={() => onSelect(s)}>
          <strong>{stats.byStatus[s]}</strong>
          <span>{s}</span>
        </button>
      ))}
    </section>
  );
}
