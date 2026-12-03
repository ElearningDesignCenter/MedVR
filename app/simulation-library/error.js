'use client';

export default function SimulationLibraryError({ error, reset }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>
        Something went wrong loading the library
      </h2>
      <p style={{ color: '#666', marginBottom: '24px' }}>
        Our scenario database had a hiccup. Please try again.
      </p>
      <button
        onClick={reset}
        style={{
          background: '#0F2D52', color: '#fff',
          border: 'none', borderRadius: '6px',
          padding: '12px 28px', fontSize: '15px', cursor: 'pointer',
        }}
      >
        Try again
      </button>
    </div>
  );
}