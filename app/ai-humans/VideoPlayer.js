'use client';
import { useState } from 'react';
import { createPortal } from 'react-dom';

export default function VideoPlayer({ src, img, imgAlt }) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: 'relative' }}>
      {open && createPortal(
        <div onClick={() => setOpen(false)} style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div onClick={e => e.stopPropagation()} style={{ width: '90%', maxWidth: '900px', position: 'relative' }}>
            <button onClick={() => setOpen(false)} style={{
              position: 'absolute', top: '-40px', right: 0,
              background: 'none', border: 'none', color: '#fff', fontSize: '28px', cursor: 'pointer',
            }}>✕</button>
            <iframe src={src} frameBorder="0" allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen style={{ width: '100%', aspectRatio: '16/9' }} />
          </div>
        </div>,
        document.body
      )}
      <img src={img} alt={imgAlt} loading="lazy" className="aih-feat-img" style={{ display: 'block', width: '100%' }} />
      <div onClick={() => setOpen(true)} style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '64px', height: '64px',
        backgroundColor: '#1e6fd9', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,0.3)', zIndex: 2,
      }}>
        <i className="fa-solid fa-play" style={{ color: '#fff', fontSize: '22px', marginLeft: '4px' }} />
      </div>
    </div>
  );
}