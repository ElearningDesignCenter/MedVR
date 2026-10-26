import Link from 'next/link';
import { partnerTypes } from '@/data/partner';

export default function PartnerTypes() {
  return (
    <section className="pt-section">
      <div className="pt-inner">
        <div className="pt-header">
          <div className="pt-eyebrow">Partnership Options</div>
          <h2 className="pt-headline">Find the Right Partnership Model</h2>
          <p className="pt-desc">
            MedVR Education works with universities, hospitals, and distributors - each with
            a partnership structure designed for their unique goals.
          </p>
        </div>

        <div className="pt-cards">
          {partnerTypes.map((type) => (
            <div className="pt-card" key={type.id} data-accent={type.accent}>
              <span className="pt-card-icon">{type.icon}</span>
              <h3 className="pt-card-title">{type.title}</h3>
              <p className="pt-card-desc">{type.description}</p>
              <ul className="pt-card-bullets">
                {type.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <div className="pt-card-footer">
                <Link href={type.href} className="pt-card-cta">
                  {type.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
