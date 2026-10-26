import { heroData } from '@/data/partner';

export default function PartnerHero() {
  return (
    <section className="ph-section">
      <div className="ph-inner">
        {/* Left - text */}
        <div>
          <div className="ph-eyebrow">{heroData.eyebrow}</div>
          <h1 className="ph-headline">
            Bring <em>Clinical Simulation</em> to Your Institution
          </h1>
          <p className="ph-subhead">{heroData.subhead}</p>
          <div className="ph-ctas">
            <a href={heroData.ctaPrimary.href} className="ph-cta-primary">
              {heroData.ctaPrimary.label} →
            </a>
          </div>
        </div>

        {/* Right - stats card */}
        <div className="ph-stats-card">
          <div className="ph-stats-card-label">PARTNER OUTCOMES</div>
          <div className="ph-stats-grid">
            {heroData.stats.map((s) => (
              <div className="ph-stat" key={s.label}>
                <div className="ph-stat-value">
                  <span>{s.value}</span>
                </div>
                <div className="ph-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
