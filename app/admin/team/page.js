'use client';
/**
 * app/admin/team/page.js
 */

import { useState, useEffect } from 'react';

const EMPTY = { name: '', role: '', bio: '', email: '', linkedin: '', photo: '', order: 99, active: true };

export default function TeamAdminPage() {
  const [members,  setMembers]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(null); // null | 'new' | member object
  const [form,     setForm]     = useState(EMPTY);
  const [saving,   setSaving]   = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error,    setError]    = useState('');

  async function fetchMembers() {
    setLoading(true);
    const res  = await fetch('/api/admin/team');
    const data = await res.json();
    if (data.success) setMembers(data.members);
    setLoading(false);
  }

  useEffect(() => { fetchMembers(); }, []);

  function openNew() {
    setForm(EMPTY);
    setError('');
    setModal('new');
  }

  function openEdit(member) {
    setForm({ ...member });
    setError('');
    setModal(member);
  }

  function closeModal() {
    setModal(null);
    setError('');
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    const isEdit = modal !== 'new';
    const res = await fetch('/api/admin/team', {
      method:  isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(isEdit ? { ...form, _id: modal._id } : form),
    });
    const data = await res.json();

    if (!data.success) {
      setError(data.error || 'Failed to save.');
      setSaving(false);
      return;
    }

    await fetchMembers();
    closeModal();
    setSaving(false);
  }

  async function handleDelete(_id, name) {
    if (!confirm(`Delete ${name}? This cannot be undone.`)) return;
    setDeleting(_id);
    await fetch('/api/admin/team', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id }),
    });
    setMembers((prev) => prev.filter((m) => m._id !== _id));
    setDeleting(null);
  }

  function setField(key, val) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Team</h1>
          <p className="admin-page-sub">Manage About Us page team members</p>
        </div>
        <button className="admin-btn admin-btn--primary" onClick={openNew}>
          <i className="fa-solid fa-plus" /> Add Member
        </button>
      </div>

      {/* Team grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
          <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '24px', display: 'block', marginBottom: '8px' }} />
          Loading team…
        </div>
      ) : members.length === 0 ? (
        <div className="admin-card">
          <div className="admin-empty">
            <i className="fa-solid fa-users" />
            <h3>No team members yet</h3>
            <p>Add your first team member to display on the About Us page.</p>
            <button className="admin-btn admin-btn--blue" onClick={openNew} style={{ marginTop: '12px' }}>Add Member</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {members.map((member) => (
            <div key={member._id} className="admin-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', gap: '14px', marginBottom: '14px' }}>
                {/* Photo */}
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', overflow: 'hidden', background: '#eaf5fb', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {member.photo ? (
                    <img src={member.photo} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <i className="fa-solid fa-user" style={{ color: '#1A6FA0', fontSize: '20px' }} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: '#0F2D52' }}>{member.name}</div>
                  <div style={{ fontSize: '13px', color: '#1A6FA0', fontWeight: 500 }}>{member.role}</div>
                  <span className={`admin-badge ${member.active !== false ? 'admin-badge--active' : 'admin-badge--inactive'}`} style={{ marginTop: '4px', display: 'inline-flex' }}>
                    {member.active !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              {member.bio && (
                <p style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.5, marginBottom: '12px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {member.bio}
                </p>
              )}

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {member.email && (
                  <a href={`mailto:${member.email}`} className="admin-btn admin-btn--outline admin-btn--sm admin-btn--icon" title={member.email}>
                    <i className="fa-solid fa-envelope" />
                  </a>
                )}
                {member.linkedin && (
                  <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn--outline admin-btn--sm admin-btn--icon" title="LinkedIn">
                    <i className="fa-brands fa-linkedin" />
                  </a>
                )}
                <button className="admin-btn admin-btn--outline admin-btn--sm" onClick={() => openEdit(member)}>
                  <i className="fa-solid fa-pen" /> Edit
                </button>
                <button
                  className="admin-btn admin-btn--danger admin-btn--sm admin-btn--icon"
                  onClick={() => handleDelete(member._id, member.name)}
                  disabled={deleting === member._id}
                >
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal !== null && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '560px', maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0F2D52' }}>
                {modal === 'new' ? 'Add Team Member' : `Edit - ${modal.name}`}
              </h2>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#6b7280' }}>
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {error && (
                <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', padding: '10px 14px', color: '#b91c1c', fontSize: '13px' }}>
                  {error}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Name *</label>
                  <input className="admin-input" required value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="John Smith" />
                </div>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Role *</label>
                  <input className="admin-input" required value={form.role} onChange={(e) => setField('role', e.target.value)} placeholder="Clinical Director" />
                </div>
              </div>

              <div className="admin-form-group" style={{ margin: 0 }}>
                <label className="admin-label">Bio</label>
                <textarea className="admin-textarea" rows={3} value={form.bio} onChange={(e) => setField('bio', e.target.value)} placeholder="Short biography…" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Email</label>
                  <input className="admin-input" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="john@medvr.education" />
                </div>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">LinkedIn URL</label>
                  <input className="admin-input" value={form.linkedin} onChange={(e) => setField('linkedin', e.target.value)} placeholder="https://linkedin.com/in/…" />
                </div>
              </div>

              <div className="admin-form-group" style={{ margin: 0 }}>
                <label className="admin-label">Photo URL</label>
                <input className="admin-input" value={form.photo} onChange={(e) => setField('photo', e.target.value)} placeholder="https://…/photo.jpg" />
                {form.photo && (
                  <img src={form.photo} alt="Preview" style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', marginTop: '8px' }} />
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Sort Order</label>
                  <input className="admin-input" type="number" value={form.order} onChange={(e) => setField('order', parseInt(e.target.value))} />
                </div>
                <div className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">Status</label>
                  <select className="admin-form-select" value={form.active ? 'active' : 'inactive'} onChange={(e) => setField('active', e.target.value === 'active')}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' }}>
                <button type="button" className="admin-btn admin-btn--outline" onClick={closeModal}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
                  {saving ? <><i className="fa-solid fa-spinner fa-spin" /> Saving…</> : modal === 'new' ? 'Add Member' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}