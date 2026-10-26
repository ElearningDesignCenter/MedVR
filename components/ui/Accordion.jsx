'use client';

import { useState } from 'react';

/**
 * Replaces the FAQ-accordion half of the old assets/js/main.js.
 * Only one item is open at a time, matching the original behaviour.
 *
 * @param {{items: {q: string, a: string}[]}} props
 */
export default function Accordion({ items = [] }) {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div className="faq-list">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div className={`faq-item${isOpen ? ' open' : ''}`} key={item.q}>
            <button
              type="button"
              className="faq-q"
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${i}`}
              onClick={() => setOpenIndex(isOpen ? null : i)}
            >
              <span>{item.q}</span>
              <i className="fa-solid fa-chevron-down" aria-hidden="true" />
            </button>
            <div className="faq-a" id={`faq-panel-${i}`} role="region" hidden={!isOpen}>
              <p>{item.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
