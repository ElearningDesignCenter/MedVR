'use client';

import { useState } from 'react';

export default function FaqAccordion({ items }) {
  const [openIndex, setOpenIndex] = useState(null);

  function toggle(i) {
    setOpenIndex(openIndex === i ? null : i);
  }

  return (
    <div className="faq-list">
      {items.map((item, i) => (
        <div className={`faq-item${openIndex === i ? ' open' : ''}`} key={i}>
          <button
            className="faq-q"
            onClick={() => toggle(i)}
            aria-expanded={openIndex === i}
            aria-controls={`faq-a-${i}`}
          >
            {item.q}
            <i className="fa-solid fa-chevron-down faq-chevron" />
          </button>
          <div className="faq-a" id={`faq-a-${i}`} role="region">
            <p>{item.a}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
