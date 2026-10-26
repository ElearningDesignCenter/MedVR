'use client';
/**
 * app/admin/subscribers/page.js
 */

import { useState, useEffect, useCallback } from 'react';

function formatDate(date) {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function exportCSV(subscribers) {
  const headers = ['Email', 'Name', 'Status', 'Source', 'Date'];
  const rows = subscribers.map((s) => [s.email, s.name || '', s.status || 'active', s.source || '', formatDate(s.createdAt)]);
  const csv  = [headers, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `subscribers-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function SubscribersAdminPage() {
  const [subscribers, setSubscribers] = useState([]);
  const [total,       setTotal]       = useState(0);
  const [totalPages,  setTotalPages]  = useState(1);
  const [page,        setPage]        = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [status,      setStatus]      = useState('all');
  const [updating,    setUpdating]    = useState(null);

  const fetchSubs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ search, status, page });
    const res    = await fetch(`/api/admin/subscribers?${params}`);
    const data   = await res.json();
    if (data.success) {
      setSubscribers(data.subscribers);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    }
    setLoading(false);
  }, [search, status, page]);

  useEffect(() => { fetchSubs(); }, [fetchSubs]);
  useEffect(() => { setPage(1); }, [search, status]);

  async function updateStatus(_id, newStatus) {
    setUpdating(_id);
    await fetch('/api/admin/subscribers', {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ _id, status: newStatus }),
    });
    setSubscribers((prev) => prev.map((s) => s._id === _id ? { ...s, status: newStatus } : s));
    setUpdating(null);
  }

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Subscribers</h1>
          <p className="admin-page-sub">{total} newsletter subscribers</p>
        </div>
        <button className="admin-btn admin-btn--outline" onClick={() => exportCSV(subscribers)} disabled={subscribers.length === 0}>
          <i className="fa-solid fa-download" /> Export CSV
        </button>
      </div>

      <div className="admin-filters">
        <input className="admin-search" placeholder="Search by email or name…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="admin-select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
        <button className="admin-btn admin-btn--outline admin-btn--icon" onClick={fetchSubs} title="Refresh">
          <i className="fa-solid fa-rotate" />
        </button>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          {loading ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#6b7280' }}>
              <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '24px', display: 'block', marginBottom: '8px' }} />
              Loading subscribers…
            </div>
          ) : subscribers.length === 0 ? (
            <div className="admin-empty">
              <i className="fa-solid fa-envelope" />
              <h3>No subscribers found</h3>
              <p>Subscribers will appear here when people sign up.</p>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Source</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((sub) => (
                  <tr key={sub._id}>
                    <td style={{ fontWeight: 500 }}>{sub.email}</td>
                    <td style={{ color: '#6b7280', fontSize: '13px' }}>{sub.name || '-'}</td>
                    <td style={{ color: '#6b7280', fontSize: '12px' }}>{sub.source || '-'}</td>
                    <td style={{ color: '#6b7280', fontSize: '12px', whiteSpace: 'nowrap' }}>{formatDate(sub.createdAt)}</td>
                    <td>
                      <select
                        className="admin-select"
                        value={sub.status || 'active'}
                        disabled={updating === sub._id}
                        onChange={(e) => updateStatus(sub._id, e.target.value)}
                        style={{ padding: '4px 8px', fontSize: '12px' }}
                      >
                        <option value="active">Active</option>
                        <option value="unsubscribed">Unsubscribed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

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