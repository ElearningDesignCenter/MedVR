'use client';
/**
 * app/admin/settings/page.js
 */

import { useState, useEffect } from 'react';

const SETTING_FIELDS = [
  { section: 'Contact',
    fields: [
      { key: 'phone',        label: 'Phone Number',   placeholder: '+1 (555) 000-0000' },
      { key: 'email',        label: 'Contact Email',  placeholder: 'support@medvr.education' },
      { key: 'address',      label: 'Office Address', placeholder: '123 Main St, City, State' },
    ]
  },
  { section: 'CTA Banner',
    fields: [
      { key: 'cta_headline',  label: 'CTA Headline',   placeholder: 'Ready to transform clinical training?' },
      { key: 'cta_subtext',   label: 'CTA Subtext',    placeholder: 'Join 200+ institutions…' },
      { key: 'cta_btn_label', label: 'Button Label',   placeholder: 'Book a Demo' },
      { key: 'cta_btn_url',   label: 'Button URL',     placeholder: '/demo' },
    ]
  },
  { section: 'Social Media',
    fields: [
      { key: 'social_linkedin',  label: 'LinkedIn URL',  placeholder: 'https://linkedin.com/company/…' },
      { key: 'social_twitter',   label: 'Twitter / X',   placeholder: 'https://twitter.com/…' },
      { key: 'social_youtube',   label: 'YouTube',        placeholder: 'https://youtube.com/…' },
      { key: 'social_instagram', label: 'Instagram',      placeholder: 'https://instagram.com/…' },
    ]
  },
  { section: 'SEO Defaults',
    fields: [
      { key: 'seo_title',       label: 'Default Meta Title',       placeholder: 'MedVR Education | XR Healthcare Training' },
      { key: 'seo_description', label: 'Default Meta Description', placeholder: 'World\'s largest XR healthcare simulation library…', textarea: true },
    ]
  },
];

export default function SettingsAdminPage() {
  const [settings, setSettings] = useState({});
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [saved,    setSaved]    = useState(false);
  const [error,    setError]    = useState('');

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setSettings(data.settings);
        setLoading(false);
      });
  }, []);

  function setField(key, val) {
    setSettings((prev) => ({ ...prev, [key]: val }));
    setSaved(false);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);

    const res  = await fetch('/api/admin/settings', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(settings),
    });
    const data = await res.json();

    if (!data.success) {
      setError(data.error || 'Failed to save settings.');
    } else {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="admin-content" style={{ textAlign: 'center', paddingTop: '48px', color: '#6b7280' }}>
        <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '24px', display: 'block', marginBottom: '8px' }} />
        Loading settings…
      </div>
    );
  }

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Site Settings</h1>
          <p className="admin-page-sub">Global settings that appear across the site</p>
        </div>
        <button className="admin-btn admin-btn--primary" onClick={handleSave} disabled={saving}>
          {saving ? <><i className="fa-solid fa-spinner fa-spin" /> Saving…</> : saved ? <><i className="fa-solid fa-check" /> Saved!</> : 'Save Settings'}
        </button>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', padding: '12px 16px', color: '#b91c1c', fontSize: '13px', marginBottom: '20px' }}>
          <i className="fa-solid fa-circle-exclamation" style={{ marginRight: '8px' }} />{error}
        </div>
      )}

      {saved && (
        <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '12px 16px', color: '#166534', fontSize: '13px', marginBottom: '20px' }}>
          <i className="fa-solid fa-check-circle" style={{ marginRight: '8px' }} />Settings saved successfully.
        </div>
      )}

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {SETTING_FIELDS.map((group) => (
          <div key={group.section} className="admin-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0F2D52', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #f3f4f6' }}>
              {group.section}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {group.fields.map((field) => (
                <div key={field.key} className="admin-form-group" style={{ margin: 0 }}>
                  <label className="admin-label">{field.label}</label>
                  {field.textarea ? (
                    <textarea
                      className="admin-textarea"
                      rows={3}
                      placeholder={field.placeholder}
                      value={settings[field.key] || ''}
                      onChange={(e) => setField(field.key, e.target.value)}
                    />
                  ) : (
                    <input
                      className="admin-input"
                      placeholder={field.placeholder}
                      value={settings[field.key] || ''}
                      onChange={(e) => setField(field.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
            {saving ? <><i className="fa-solid fa-spinner fa-spin" /> Saving…</> : saved ? <><i className="fa-solid fa-check" /> Saved!</> : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}