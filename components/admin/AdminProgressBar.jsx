'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function AdminProgressBar() {
  const pathname  = usePathname();
  const barRef    = useRef(null);
  const timerRef  = useRef(null);
  const safetyRef = useRef(null);
  const prevPath  = useRef(pathname);
  const [blocking, setBlocking] = useState(false);

  // Complete bar when route finishes
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    if (prevPath.current !== pathname) {
      bar.style.transition = 'width 0.2s ease, opacity 0.3s ease';
      bar.style.width      = '100%';
      bar.style.opacity    = '1';
      setBlocking(false);
      clearTimeout(safetyRef.current);

      timerRef.current = setTimeout(() => {
        bar.style.opacity = '0';
        setTimeout(() => { bar.style.width = '0%'; }, 300);
      }, 200);

      prevPath.current = pathname;
    }

    return () => clearTimeout(timerRef.current);
  }, [pathname]);

  // Start bar + overlay on link click
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    function handleClick(e) {
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('#')) return;

      bar.style.transition = 'none';
      bar.style.width      = '0%';
      bar.style.opacity    = '1';
      setBlocking(true);

      requestAnimationFrame(() => {
        bar.style.transition = 'width 15s cubic-bezier(0.1, 0.05, 0, 1)';
        bar.style.width      = '85%';
      });

      // Safety: always clear overlay after 3 seconds no matter what
      clearTimeout(safetyRef.current);
      safetyRef.current = setTimeout(() => {
        setBlocking(false);
        bar.style.opacity = '0';
        setTimeout(() => { bar.style.width = '0%'; }, 300);
      }, 3000);
    }

    document.addEventListener('click', handleClick);
    return () => {
      document.removeEventListener('click', handleClick);
      clearTimeout(safetyRef.current);
    };
  }, []);

  return (
    <>
      <div
        ref={barRef}
        style={{
          position:      'fixed',
          top:           0,
          left:          0,
          height:        '3px',
          width:         '0%',
          background:    'linear-gradient(90deg, #1A6FA0, #6EC1E4)',
          zIndex:        9999,
          opacity:       0,
          borderRadius:  '0 2px 2px 0',
          boxShadow:     '0 0 8px rgba(110,193,228,0.6)',
          pointerEvents: 'none',
        }}
      />
      {blocking && (
        <div style={{
          position:   'fixed',
          inset:      0,
          zIndex:     9998,
          cursor:     'wait',
          background: 'transparent',
        }} />
      )}
    </>
  );
}