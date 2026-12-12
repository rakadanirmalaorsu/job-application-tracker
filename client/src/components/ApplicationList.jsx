import { STATUSES } from '../api/client';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

export default function ApplicationList({ items, onEdit, onDelete, onStatusChange }) {
  if (!items.length) return <p className="card center muted">No applications found. Add your first one!</p>;

  return (
    <div className="list">
      {items.map((a) => (
        <article key={a._id} className="card item">
          <div className="item-main">
            <h4>{a.role}</h4>
            <p className="company">
              {a.jobLink ? <a href={a.jobLink} target="_blank" rel="noreferrer">{a.company} ↗</a> : a.company}
              {a.location && <span className="muted"> · {a.location}</span>}
            </p>
            <p className="muted small">
              Applied {fmt(a.appliedDate)}
              {a.followUpDate && <> · Follow up {fmt(a.followUpDate)}</>}
            </p>
            {a.notes && <p className="notes">{a.notes}</p>}
          </div>
          <div className="item-side">
            <select
              aria-label="Change status"
              className={`badge badge-${a.status.toLowerCase()}`}
              value={a.status}
              onChange={(e) => onStatusChange(a, e.target.value)}
            >
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <div className="row">
              <button className="btn btn-light btn-sm" onClick={() => onEdit(a)}>Edit</button>
              <button className="btn btn-danger btn-sm" onClick={() => onDelete(a)}>Delete</button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
