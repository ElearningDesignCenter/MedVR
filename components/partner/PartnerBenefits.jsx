import { benefits } from '@/data/partner';

export default function PartnerBenefits() {
  return (
    <section className="pb-section">
      <div className="pb-inner">
        <div className="pb-header">
          <div className="pb-eyebrow">What You Get</div>
          <h2 className="pb-headline">Everything Your Program Needs - Built In</h2>
        </div>

        <div className="pb-grid">
          {benefits.map((b) => (
            <div className="pb-card" key={b.title}>
              <span className="pb-card-icon">{b.icon}</span>
              <h3 className="pb-card-title">{b.title}</h3>
              <p className="pb-card-body">{b.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
