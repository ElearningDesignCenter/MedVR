'use client';

/**
 * components/partner/PartnerForm.jsx
 *
 * Partner application form.
 * POSTs to /api/contact and shows success / error states.
 */

import { useState } from 'react';
import { formFields } from '@/data/partner';

const INITIAL_STATE = {
  firstName: '', lastName: '', email: '', title: '',
  institution: '', institutionType: '', programSize: '', message: '',
};

export default function PartnerForm() {
  const [fields, setFields]     = useState(INITIAL_STATE);
  const [status, setStatus]     = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('');

  function handleChange(e) {
    setFields((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(fields),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Submission failed.');
      }

      setStatus('success');

    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  }

  /* ── Success state ────────────────────────────────────────── */
  if (status === 'success') {
    return (
      <section className="pf-section" id="partner-form">
        <div className="pf-inner">
          <div className="pf-card" style={{ textAlign: 'center', padding: '64px 48px' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
            <h2 className="pf-headline" style={{ marginBottom: 12 }}>Application Received</h2>
            <p className="pf-subheading">
              A MedVR Education solutions specialist will reach out within one business day.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const isLoading = status === 'loading';

  return (
    <section className="pf-section" id="partner-form">
      <div className="pf-inner">
        <div className="pf-header">
          <div className="pf-eyebrow">Apply Now</div>
          <h2 className="pf-headline">{formFields.heading}</h2>
          <p className="pf-subheading">{formFields.subheading}</p>
        </div>

        <div className="pf-layout">
          {/* Left - image panel */}
          <div className="pf-image-panel" aria-hidden="true" />

          {/* Right - form */}
          <div className="pf-card">
            <form onSubmit={handleSubmit} noValidate>

              <div className="pf-row">
                <div className="pf-field">
                  <label className="pf-label" htmlFor="firstName">First Name <span>*</span></label>
                  <input
                    id="firstName" name="firstName" type="text" required
                    className="pf-input" placeholder="Jane"
                    value={fields.firstName} onChange={handleChange}
                  />
                </div>
                <div className="pf-field">
                  <label className="pf-label" htmlFor="lastName">Last Name <span>*</span></label>
                  <input
                    id="lastName" name="lastName" type="text" required
                    className="pf-input" placeholder="Smith"
                    value={fields.lastName} onChange={handleChange}
                  />
                </div>
              </div>

              <div className="pf-row">
                <div className="pf-field">
                  <label className="pf-label" htmlFor="email">Work Email <span>*</span></label>
                  <input
                    id="email" name="email" type="email" required
                    className="pf-input" placeholder="jane@university.edu"
                    value={fields.email} onChange={handleChange}
                  />
                </div>
                <div className="pf-field">
                  <label className="pf-label" htmlFor="title">Job Title <span>*</span></label>
                  <input
                    id="title" name="title" type="text" required
                    className="pf-input" placeholder="Director of Nursing Education"
                    value={fields.title} onChange={handleChange}
                  />
                </div>
              </div>

              <div className="pf-field">
                <label className="pf-label" htmlFor="institution">Institution Name <span>*</span></label>
                <input
                  id="institution" name="institution" type="text" required
                  className="pf-input" placeholder="University of..."
                  value={fields.institution} onChange={handleChange}
                />
              </div>

              <div className="pf-row">
                <div className="pf-field">
                  <label className="pf-label" htmlFor="institutionType">Institution Type <span>*</span></label>
                  <div className="pf-select-wrap">
                    <select
                      id="institutionType" name="institutionType" required
                      className="pf-select"
                      value={fields.institutionType} onChange={handleChange}
                    >
                      <option value="">Select type…</option>
                      {formFields.institutionTypes.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="pf-field">
                  <label className="pf-label" htmlFor="programSize">Approximate Learner Count</label>
                  <div className="pf-select-wrap">
                    <select
                      id="programSize" name="programSize"
                      className="pf-select"
                      value={fields.programSize} onChange={handleChange}
                    >
                      <option value="">Select range…</option>
                      {formFields.programSizes.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="pf-field">
                <label className="pf-label" htmlFor="message">Tell Us About Your Program</label>
                <textarea
                  id="message" name="message"
                  className="pf-textarea" rows={4}
                  placeholder="What clinical specialties are most important? Any existing VR or simulation setup? What outcome are you trying to improve?"
                  value={fields.message} onChange={handleChange}
                />
              </div>

              {/* Error message */}
              {status === 'error' && (
                <div style={{
                  background: '#fef2f2', border: '1px solid #fca5a5',
                  borderRadius: 8, padding: '12px 16px',
                  color: '#b91c1c', fontSize: '0.9rem', marginBottom: 16,
                }}>
                  <i className="fa-solid fa-circle-exclamation" style={{ marginRight: 8 }} />
                  {errorMsg}
                </div>
              )}

              <button type="submit" className="pf-submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: 8 }} />
                    Sending…
                  </>
                ) : 'Submit Partnership Application →'}
              </button>
              <p className="pf-note">We respond within one business day.</p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
