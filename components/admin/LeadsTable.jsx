'use client';
/**
 * components/admin/LeadsTable.jsx
 * Interactive leads table - filter, search, status update, CSV export.
 */

import { useState, useEffect, useCallback } from 'react';

const STATUS_OPTIONS = ['all', 'new', 'contacted', 'closed'];
const TYPE_OPTIONS   = ['all', 'partner', 'demo', 'general'];

function formatDate(date) {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function exportCSV(leads) {
  const headers = ['Name', 'Email', 'Institution', 'Type', 'Status', 'Date', 'Message'];
  const rows = leads.map((l) => [
    l.name ?? `${l.firstName ?? ''} ${l.lastName ?? ''}`.trim(),
    l.email, l.institution ?? l.org ?? '',
    l.type, l.status ?? 'new',
    formatDate(l.createdAt),
    (l.message ?? '').replace(/,/g, ' '),
  ]);
  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `leads-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function LeadsTable({ type: defaultType = 'all' }) {
  const [leads,      setLeads]      = useState([]);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page,       setPage]       = useState(1);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [type,       setType]       = useState(defaultType);
  const [status,     setStatus]     = useState('all');
  const [updating,   setUpdating]   = useState(null);
  const [expanded,   setExpanded]   = useState(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ type, status, search, page, limit: 20 });
    const res  = await fetch(`/api/admin/leads?${params}`);
    const data = await res.json();
    if (data.success) {
      setLeads(data.leads);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    }
    setLoading(false);
  }, [type, status, search, page]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);
  useEffect(() => { setPage(1); }, [type, status, search]);

  async function updateStatus(id, newStatus) {
    setUpdating(id);
    await fetch('/api/admin/leads', {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ id, status: newStatus }),
    });
    setLeads((prev) => prev.map((l) => l.id === id ? { ...l, status: newStatus } : l));
    setUpdating(null);
  }

  return (
    <div>
      {/* Filters */}
      <div className="admin-filters">
        <input
          className="admin-search"
          placeholder="Search by name, email, institution…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="admin-select" value={type} onChange={(e) => setType(e.target.value)}>
          {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t === 'all' ? 'All Types' : t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </select>
        <select className="admin-select" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        <button className="admin-btn admin-btn--outline" onClick={() => exportCSV(leads)} disabled={leads.length === 0}>
          <i className="fa-solid fa-download" /> Export CSV
        </button>
        <button className="admin-btn admin-btn--outline admin-btn--icon" onClick={fetchLeads} title="Refresh">
          <i className="fa-solid fa-rotate" />
        </button>
      </div>

      {/* Count */}
      {!loading && (
        <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>
          Showing <strong>{leads.length}</strong> of <strong>{total}</strong> leads
        </p>
      )}

      {/* Table */}
      <div className="admin-card">
        <div className="admin-table-wrap">
          {loading ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#6b7280' }}>
              <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '24px', marginBottom: '8px', display: 'block' }} />
              Loading leads…
            </div>
          ) : leads.length === 0 ? (
            <div className="admin-empty">
              <i className="fa-solid fa-inbox" />
              <h3>No leads found</h3>
              <p>Try adjusting your filters.</p>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Institution</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <>
                    <tr key={lead.id} style={{ cursor: 'pointer' }}>
                      <td style={{ fontWeight: 600 }} onClick={() => setExpanded(expanded === lead.id ? null : lead.id)}>
                        {lead.name ?? `${lead.firstName ?? ''} ${lead.lastName ?? ''}`.trim()}
                        {lead.title && <div style={{ fontSize: '11px', color: '#6b7280', fontWeight: 400 }}>{lead.title}</div>}
                      </td>
                      <td>
                        <a href={`mailto:${lead.email}`} style={{ color: '#1A6FA0', textDecoration: 'none', fontSize: '13px' }}>
                          {lead.email}
                        </a>
                      </td>
                      <td style={{ fontSize: '13px', color: '#6b7280' }}>{lead.institution ?? lead.org ?? '-'}</td>
                      <td><span className="admin-badge admin-badge--new">{lead.type}</span></td>
                      <td style={{ fontSize: '12px', color: '#6b7280', whiteSpace: 'nowrap' }}>{formatDate(lead.createdAt)}</td>
                      <td>
                        <select
                          className="admin-select"
                          value={lead.status ?? 'new'}
                          disabled={updating === lead.id}
                          onChange={(e) => updateStatus(lead.id, e.target.value)}
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            className="admin-btn admin-btn--outline admin-btn--sm admin-btn--icon"
                            onClick={() => setExpanded(expanded === lead.id ? null : lead.id)}
                            title="View details"
                          >
                            <i className={`fa-solid fa-chevron-${expanded === lead.id ? 'up' : 'down'}`} />
                          </button>
                          <a
                            href={`mailto:${lead.email}?subject=Re: MedVR Education Partnership`}
                            className="admin-btn admin-btn--blue admin-btn--sm"
                            title="Reply"
                          >
                            <i className="fa-solid fa-reply" />
                          </a>
                        </div>
                      </td>
                    </tr>
                    {/* Expanded row */}
                    {expanded === lead.id && (
                      <tr key={`${lead.id}-expanded`}>
                        <td colSpan={7} style={{ background: '#f9fafb', padding: '16px 20px' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px', fontSize: '13px' }}>
                            {lead.role        && <div><strong>Role:</strong> {lead.role}</div>}
                            {lead.phone       && <div><strong>Phone:</strong> {lead.phone}</div>}
                            {lead.programSize && <div><strong>Program Size:</strong> {lead.programSize}</div>}
                            {lead.institutionType && <div><strong>Institution Type:</strong> {lead.institutionType}</div>}
                            {lead.source      && <div><strong>Source:</strong> {lead.source}</div>}
                            {lead.message     && (
                              <div style={{ gridColumn: '1 / -1' }}>
                                <strong>Message:</strong>
                                <p style={{ margin: '4px 0 0', color: '#374151', lineHeight: 1.6 }}>{lead.message}</p>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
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