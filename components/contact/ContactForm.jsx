'use client';

import { useState } from 'react';

const INITIAL = {
  firstName: '',
  lastName: '',
  email: '',
  institution: '',
  message: '',
};

export default function ContactForm() {
  const [fields, setFields] = useState(INITIAL);
  const [status, setStatus] = useState('idle');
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
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, type: 'general' }),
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

  if (status === 'success') {
    return (
      <div className="ct-success">
        <h2>Message received</h2>
        <p>A member of the MedVR Education team will reply within one business day.</p>
      </div>
    );
  }

  const isLoading = status === 'loading';

  return (
    <form className="ct-form" onSubmit={handleSubmit} noValidate>
      <div className="ct-row">
        <label className="ct-field">
          <span>First name <i>*</i></span>
          <input name="firstName" required autoComplete="given-name" value={fields.firstName} onChange={handleChange} />
        </label>
        <label className="ct-field">
          <span>Last name <i>*</i></span>
          <input name="lastName" required autoComplete="family-name" value={fields.lastName} onChange={handleChange} />
        </label>
      </div>
      <label className="ct-field">
        <span>Email <i>*</i></span>
        <input name="email" type="email" required autoComplete="email" value={fields.email} onChange={handleChange} />
      </label>
      <label className="ct-field">
        <span>Organization</span>
        <input name="institution" autoComplete="organization" value={fields.institution} onChange={handleChange} />
      </label>
      <label className="ct-field">
        <span>How can we help? <i>*</i></span>
        <textarea name="message" required rows={5} value={fields.message} onChange={handleChange} />
      </label>
      {status === 'error' && <p className="ct-error">{errorMsg}</p>}
      <button type="submit" className="btn btn-blue" disabled={isLoading}>
        {isLoading ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
