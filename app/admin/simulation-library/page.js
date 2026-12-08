'use client';
/**
 * app/admin/simulation-library/page.js
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';

const CATEGORIES = ['all','emergency','critical-care','airway','perinatal','patient-assessment','medication','mental-health','surgical','pediatric','essentials','ems','air-paramedic','oncology','regional-anesthesia','allied-health','tactical', 'environmental'];
const DIFFICULTIES = ['all', 'Beginner', 'Intermediate', 'Advanced'];

/** Click the number to edit it. Enter / click away saves, Esc cancels. */
function PositionCell({ scenario, onSave }) {
  const [editing, setEditing] = useState(false);
  const [value,   setValue]   = useState('');
  const [saving,  setSaving]  = useState(false);
  const cancelled = useRef(false);

  function start() {
    cancelled.current = false;
    setValue(String(scenario.position ?? ''));
    setEditing(true);
  }

  async function commit() {
    setEditing(false);
    if (cancelled.current) return;
    const n = parseInt(value, 10);
    if (!Number.isInteger(n) || n < 1 || n === scenario.position) return;
    setSaving(true);
    await onSave(scenario._id, n);
    setSaving(false);
  }

  if (editing) {
    return (
      <input
        type="number"
        min={1}
        autoFocus
        className="admin-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter')  e.currentTarget.blur();
          if (e.key === 'Escape') { cancelled.current = true; e.currentTarget.blur(); }
        }}
        style={{ width: '72px', padding: '4px 8px', fontSize: '13px' }}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={start}
      disabled={saving}
      title="Click to change position"
      style={{
        minWidth: '44px', padding: '4px 8px', border: '1px dashed #d1d5db', borderRadius: '6px',
        background: '#fff', color: '#374151', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
      }}
    >
      {saving ? <i className="fa-solid fa-spinner fa-spin" /> : scenario.position ?? '–'}
    </button>
  );
}

export default function SimulationLibraryAdminPage() {
  const [scenarios,   setScenarios]   = useState([]);
  const [total,       setTotal]       = useState(0);
  const [totalPages,  setTotalPages]  = useState(1);
  const [page,        setPage]        = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [category,    setCategory]    = useState('all');
  const [difficulty,  setDifficulty]  = useState('all');
  const [deleting,    setDeleting]    = useState(null);
  const [toggling,    setToggling]    = useState(null);
  const [notice,      setNotice]      = useState('');

  const fetch_ = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ search, category, difficulty, page });
    const res  = await fetch(`/api/admin/scenarios?${params}`);
    const data = await res.json();
    if (data.success) {
      setScenarios(data.scenarios);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    }
    setLoading(false);
  }, [search, category, difficulty, page]);

  useEffect(() => { fetch_(); }, [fetch_]);
  useEffect(() => { setPage(1); }, [search, category, difficulty]);

  async function moveScenario(_id, position) {
    setNotice('');
    const res  = await fetch('/api/admin/scenarios/reorder', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id, position }),
    });
    const data = await res.json();
    if (!data.success) setNotice(data.error || 'Could not change position.');
    await fetch_(); // every row in between has shifted, so reload the page
  }

  async function toggleActive(_id, current) {
    setToggling(_id);
    await fetch('/api/admin/scenarios', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id, active: !current }),
    });
    setScenarios((prev) => prev.map((s) => s._id === _id ? { ...s, active: !current } : s));
    setToggling(null);
  }

  async function deleteScenario(_id, title) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(_id);
    await fetch('/api/admin/scenarios', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id }),
    });
    setDeleting(null);
    await fetch_(); // positions after the deleted row move up one
  }

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Simulation Library</h1>
          <p className="admin-page-sub">{total} scenarios in MongoDB · click a number to change its position</p>
        </div>
        <Link href="/admin/simulation-library/new" className="admin-btn admin-btn--primary">
          <i className="fa-solid fa-plus" /> Add Scenario
        </Link>
      </div>

      {/* Filters */}
      <div className="admin-filters">
        <input className="admin-search" placeholder="Search scenarios…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="admin-select" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</option>)}
        </select>
        <button className="admin-btn admin-btn--outline admin-btn--icon" onClick={fetch_} title="Refresh">
          <i className="fa-solid fa-rotate" />
        </button>
      </div>

      {notice && (
        <div style={{background:'#fef2f2',border:'1px solid #fca5a5',borderRadius:'8px',padding:'10px 14px',color:'#b91c1c',fontSize:'13px',marginBottom:'16px'}}>
          <i className="fa-solid fa-circle-exclamation" style={{marginRight:'8px'}} />{notice}
        </div>
      )}

      <div className="admin-card">
        <div className="admin-table-wrap">
          {loading && scenarios.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#6b7280' }}>
              <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '24px', display: 'block', marginBottom: '8px' }} />
              Loading scenarios…
            </div>
          ) : scenarios.length === 0 ? (
            <div className="admin-empty">
              <i className="fa-solid fa-vr-cardboard" />
              <h3>No scenarios found</h3>
              <p>Try adjusting your filters or add a new scenario.</p>
            </div>
          ) : (
            <table className="admin-table" style={{ opacity: loading ? 0.6 : 1 }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Difficulty</th>
                  <th>Duration</th>
                  <th>Badge</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((s) => (
                  <tr key={s._id}>
                    <td><PositionCell scenario={s} onSave={moveScenario} /></td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{s.title}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{s.slug}</div>
                    </td>
                    <td><span className="admin-badge admin-badge--new">{s.category}</span></td>
                    <td>
                      <span className={`admin-badge ${
                        s.difficulty === 'Advanced'     ? 'admin-badge--closed' :
                        s.difficulty === 'Intermediate' ? 'admin-badge--contacted' :
                        'admin-badge--draft'
                      }`}>{s.difficulty}</span>
                    </td>
                    <td style={{ fontSize: '13px', color: '#6b7280' }}>{s.duration || '-'}</td>
                    <td style={{ fontSize: '12px', color: '#6b7280' }}>{s.badge || '-'}</td>
                    <td>
                      <button
                        className={`admin-badge ${s.active !== false ? 'admin-badge--active' : 'admin-badge--inactive'}`}
                        onClick={() => toggleActive(s._id, s.active !== false)}
                        disabled={toggling === s._id}
                        style={{ cursor: 'pointer', border: 'none' }}
                        title="Toggle active/inactive"
                      >
                        {toggling === s._id ? '…' : s.active !== false ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <Link href={`/admin/simulation-library/${s._id}`} className="admin-btn admin-btn--outline admin-btn--sm">
                          <i className="fa-solid fa-pen" /> Edit
                        </Link>
                        <button
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() => deleteScenario(s._id, s.title)}
                          disabled={deleting === s._id}
                        >
                          <i className="fa-solid fa-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="admin-pagination">
            <button className="admin-page-btn" onClick={() => setPage(page - 1)} disabled={page === 1}>
              <i className="fa-solid fa-chevron-left" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={`admin-page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
            <button className="admin-page-btn" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
              <i className="fa-solid fa-chevron-right" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
