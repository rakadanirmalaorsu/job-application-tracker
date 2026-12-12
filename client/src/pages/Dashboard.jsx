import { useCallback, useEffect, useState } from 'react';
import { applicationsApi, getErrorMessage } from '../api/client';
import StatsBar from '../components/StatsBar';
import ApplicationForm from '../components/ApplicationForm';
import ApplicationList from '../components/ApplicationList';

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [filters, setFilters] = useState({ status: '', search: '', sort: '-appliedDate', page: 1 });
  const [searchInput, setSearchInput] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, object = edit
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
      const [list, s] = await Promise.all([applicationsApi.list(params), applicationsApi.stats()]);
      setItems(list.data.data);
      setPagination(list.data.pagination);
      setStats(s.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  // Debounce search: wait 400ms after the user stops typing
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => (f.search === searchInput ? f : { ...f, search: searchInput, page: 1 })), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const save = async (data) => {
    try {
      if (editing?._id) await applicationsApi.update(editing._id, data);
      else await applicationsApi.create(data);
      setEditing(null);
      load();
    } catch (err) {
      throw new Error(getErrorMessage(err)); // shown inside the form
    }
  };

  const remove = async (a) => {
    if (!window.confirm(`Delete ${a.role} at ${a.company}?`)) return;
    try {
      await applicationsApi.remove(a._id);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const changeStatus = async (a, status) => {
    try {
      await applicationsApi.update(a._id, { status });
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <main className="container">
      <div className="toolbar">
        <h2>My applications</h2>
        <button className="btn" onClick={() => setEditing({})}>+ Add application</button>
      </div>

      <StatsBar stats={stats} activeStatus={filters.status} onSelect={(status) => setFilters({ ...filters, status, page: 1 })} />

      {stats?.upcomingFollowUps?.length > 0 && (
        <div className="card reminder">
          <strong>⏰ Follow-ups this week:</strong>{' '}
          {stats.upcomingFollowUps.map((f) => `${f.company} (${fmt(f.followUpDate)})`).join(', ')}
        </div>
      )}

      {editing && (
        <ApplicationForm key={editing._id || 'new'} initial={editing._id ? editing : null} onSubmit={save} onCancel={() => setEditing(null)} />
      )}

      <div className="filters">
        <input placeholder="Search company, role or location…" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value, page: 1 })}>
          <option value="-appliedDate">Newest first</option>
          <option value="appliedDate">Oldest first</option>
          <option value="company">Company A–Z</option>
          <option value="followUpDate">Follow-up date</option>
        </select>
      </div>

      {error && <p className="alert">{error}</p>}
      {loading ? <p className="center muted">Loading…</p> : (
        <ApplicationList items={items} onEdit={setEditing} onDelete={remove} onStatusChange={changeStatus} />
      )}

      {pagination.pages > 1 && (
        <div className="pager">
          <button className="btn btn-light btn-sm" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>← Prev</button>
          <span>Page {pagination.page} of {pagination.pages}</span>
          <button className="btn btn-light btn-sm" disabled={filters.page >= pagination.pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next →</button>
        </div>
      )}
    </main>
  );
}
