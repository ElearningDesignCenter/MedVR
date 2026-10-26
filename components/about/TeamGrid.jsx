'use client';
// components/about/TeamGrid.jsx
import { useState } from 'react';
import Image from 'next/image';

export default function TeamGrid({ members }) {
  const [active, setActive] = useState(null);

  const member = active !== null ? members[active] : null;

  return (
    <>
      <div className="tg-grid">
        {members.map((m, i) => (
          <button
            key={m.id}
            className="tg-card"
            onClick={() => setActive(i)}
            aria-label={`Read bio for ${m.name}`}
          >
            <div className="tg-img-wrap">
              <Image
                src={m.image}
                alt={m.name}
                fill
                className="tg-img"
                sizes="160px"
              />
            </div>
            <div className="tg-info">
              <span className="tg-name">{m.name}</span>
              <span className="tg-title">{m.title}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Modal */}
      {member && (
        <div
          className="tg-modal-backdrop"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${member.name} bio`}
        >
          <div className="tg-modal" onClick={(e) => e.stopPropagation()}>
            <button className="tg-modal-close" onClick={() => setActive(null)} aria-label="Close">✕</button>
            <div className="tg-modal-header">
              <div className="tg-modal-img-wrap">
                <Image src={member.image} alt={member.name} fill className="tg-modal-img" sizes="120px" />
              </div>
              <div>
                <h3 className="tg-modal-name">{member.name}</h3>
                <p className="tg-modal-title">{member.title}</p>
              </div>
            </div>
            <div className="tg-modal-bio">
              {member.bio.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            {/* Prev / Next */}
            <div className="tg-modal-nav">
              <button
                className="tg-modal-nav-btn"
                onClick={() => setActive((active - 1 + members.length) % members.length)}
              >← Previous</button>
              <button
                className="tg-modal-nav-btn"
                onClick={() => setActive((active + 1) % members.length)}
              >Next →</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}