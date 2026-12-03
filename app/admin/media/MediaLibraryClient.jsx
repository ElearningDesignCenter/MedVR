'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import MediaUploader from './MediaUploader';

function formatBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 * 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} MB`;
  return `${(b / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

function formatDate(d) {
  return new Date(d).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function RenameField({ asset, onSave, onCancel }) {
  const [value, setValue] = useState(asset.originalName);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); inputRef.current?.select(); }, []);

  function handleKey(e) {
    if (e.key === 'Enter') onSave(value.trim() || asset.originalName);
    if (e.key === 'Escape') onCancel();
  }

  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
      <input
        ref={inputRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKey}
        style={{
          flex: 1, fontSize: '.82rem', border: '1px solid #3b82f6',
          borderRadius: 4, padding: '2px 6px', outline: 'none',
          color: '#1e293b', minWidth: 0,
        }}
      />
      <button onClick={() => onSave(value.trim() || asset.originalName)} style={iconBtn('#16a34a')} title="Save">✓</button>
      <button onClick={onCancel} style={iconBtn('#94a3b8')} title="Cancel">✕</button>
    </div>
  );
}

export default function MediaLibraryClient() {
  const [assets,   setAssets]   = useState([]);
  const [total,    setTotal]    = useState(0);
  const [page,     setPage]     = useState(1);
  const [type,     setType]     = useState('all');
  const [loading,  setLoading]  = useState(false);
  const [copied,   setCopied]   = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [renaming, setRenaming] = useState(null); // key being renamed
  const [saving,   setSaving]   = useState(null); // key being saved

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/media?type=${type}&page=${page}&limit=50`);
      const data = await res.json();
      if (data.success) { setAssets(data.assets); setTotal(data.total); }
    } catch (err) {
      console.error('Failed to fetch assets:', err);
    } finally {
      setLoading(false);
    }
  }, [type, page]);

  useEffect(() => { fetchAssets(); }, [fetchAssets]);
  useEffect(() => { setPage(1); }, [type]);

  function handleUploaded(asset) {
    setAssets(a => [asset, ...a]);
    setTotal(t => t + 1);
  }

  async function handleDelete(asset) {
    if (!confirm(`Delete "${asset.originalName}"?\n\nThis cannot be undone.`)) return;
    setDeleting(asset.key);
    try {
      const res = await fetch(`/api/admin/media?key=${encodeURIComponent(asset.key)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setAssets(a => a.filter(x => x.key !== asset.key));
      setTotal(t => t - 1);
    } catch (err) {
      alert('Delete failed: ' + err.message);
    } finally {
      setDeleting(null);
    }
  }

  async function handleRename(asset, newName) {
    if (newName === asset.originalName) { setRenaming(null); return; }
    setSaving(asset.key);
    try {
      const res = await fetch('/api/admin/media', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: asset.key, originalName: newName }),
      });
      if (!res.ok) throw new Error('Rename failed');
      setAssets(a => a.map(x => x.key === asset.key ? { ...x, originalName: newName } : x));
    } catch (err) {
      alert('Rename failed: ' + err.message);
    } finally {
      setSaving(null);
      setRenaming(null);
    }
  }

  function copyUrl(asset) {
    navigator.clipboard.writeText(asset.url).then(() => {
      setCopied(asset.key);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  const totalPages = Math.ceil(total / 50);

  return (
    <div>
      <section style={{ marginBottom: 32 }}>
        <h2 style={sectionHead}>Upload Files</h2>
        <MediaUploader onUploaded={handleUploaded} />
      </section>

      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
          <h2 style={{ ...sectionHead, margin: 0 }}>
            Library {total > 0 && <span style={{ color: '#94a3b8', fontWeight: 400, fontSize: '.85rem' }}>({total} files)</span>}
          </h2>
          <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
            {['all','image','video'].map(t => (
              <button
                key={t}
                onClick={() => setType(t)}
                style={{
                  padding: '5px 14px', borderRadius: 6, border: '1px solid #e2e8f0',
                  background: type === t ? '#3b82f6' : '#fff',
                  color: type === t ? '#fff' : '#374151',
                  cursor: 'pointer', fontSize: '.82rem', fontWeight: 500,
                }}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading && <p style={{ color: '#94a3b8' }}>Loading…</p>}

        {!loading && assets.length === 0 && (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '48px 0' }}>No assets yet. Upload something above.</p>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {assets.map(asset => (
            <div key={asset.key} style={cardStyle}>
              {/* Preview */}
              <div style={{ height: 130, background: '#f1f5f9', borderRadius: 6, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {asset.type === 'image' ? (
                  <img src={asset.url} alt={asset.originalName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                ) : (
                  <span style={{ fontSize: '2.5rem' }}>🎬</span>
                )}
              </div>

              {/* Info */}
              <div style={{ padding: '10px 0 0' }}>
                {/* Filename — click to rename */}
                {renaming === asset.key ? (
                  <RenameField
                    asset={asset}
                    onSave={name => handleRename(asset, name)}
                    onCancel={() => setRenaming(null)}
                  />
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                    <p
                      style={{ margin: 0, fontWeight: 600, fontSize: '.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#1e293b', flex: 1, minWidth: 0 }}
                      title={asset.originalName}
                    >
                      {saving === asset.key ? '💾 Saving…' : asset.originalName}
                    </p>
                    <button
                      onClick={() => setRenaming(asset.key)}
                      style={iconBtn('#94a3b8')}
                      title="Rename"
                    >
                      ✏️
                    </button>
                  </div>
                )}

                <p style={{ margin: '0 0 8px', fontSize: '.75rem', color: '#64748b' }}>
                  {formatBytes(asset.size)} · {formatDate(asset.createdAt)}
                </p>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={() => copyUrl(asset)}
                    style={{ ...actionBtn, background: copied === asset.key ? '#16a34a' : '#3b82f6', flex: 1 }}
                  >
                    {copied === asset.key ? '✓ Copied' : 'Copy URL'}
                  </button>
                  <button
                    onClick={() => handleDelete(asset)}
                    disabled={deleting === asset.key}
                    style={{ ...actionBtn, background: '#ef4444', width: 36, flex: 'none' }}
                    title="Delete"
                    aria-label="Delete asset"
                  >
                    {deleting === asset.key ? '…' : '🗑'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={pageBtn}>← Prev</button>
            <span style={{ padding: '6px 12px', fontSize: '.85rem', color: '#64748b' }}>Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={pageBtn}>Next →</button>
          </div>
        )}
      </section>
    </div>
  );
}

const sectionHead = { fontSize: '1.1rem', fontWeight: 700, marginBottom: 12, color: '#0f172a' };

const cardStyle = {
  border: '1px solid #e2e8f0', borderRadius: 10, padding: 12,
  background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.06)',
};

const actionBtn = {
  padding: '6px 10px', color: '#fff', border: 'none', borderRadius: 6,
  cursor: 'pointer', fontSize: '.75rem', fontWeight: 600, transition: 'background .15s',
};

const pageBtn = {
  padding: '6px 14px', border: '1px solid #e2e8f0', borderRadius: 6,
  background: '#fff', cursor: 'pointer', fontSize: '.82rem',
};

function iconBtn(color) {
  return {
    background: color, color: '#fff', border: 'none', borderRadius: 4,
    width: 22, height: 22, cursor: 'pointer', fontSize: '.7rem',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, padding: 0,
  };
}
