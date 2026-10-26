import Link from 'next/link';
import { heroTrustPills, previewCategories, previewStats, media } from '@/data/home';

export default function Hero() {
  return (
    <section className="hero">
      <video className="hero-video" autoPlay muted loop playsInline aria-hidden="true">
        <source src={media.heroVideo} type="video/mp4" />
      </video>
      <div className="hero-overlay" />

      <div className="hero-inner">
        <div>
          <div className="hero-eyebrow">For Nursing &amp; Health Science Programs</div>
          <h1>
            Practice-Ready Clinicians. <strong>Before Day One.</strong>
          </h1>
          <p className="hero-sub">
            Give every student unlimited, hands-on practice with real clinical scenarios, so they
            walk into rotation confident, not guessing.
          </p>
          <div className="hero-actions">
            <Link href="https://calendly.com/m-laduke/30min" className="btn btn-blue">
              Book a Demo <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
            <Link href="/simulation-library" className="btn btn-outline-w">
              Explore Library
            </Link>
          </div>
          <div className="hero-trust">
            <span className="trust-label">Trusted by</span>
            <div className="trust-pills">
              {heroTrustPills.map((name) => (
                <span className="trust-pill" key={name}>{name}</span>
              ))}
            </div>
          </div>
        </div>

        <PlatformPreview />
      </div>
    </section>
  );
}

/** Decorative product mock shown beside the hero copy. */
function PlatformPreview() {
  return (
    <div className="platform-card reveal from-r" aria-hidden="true">
      <div className="pc-header">
        <span className="macdot r" />
        <span className="macdot y" />
        <span className="macdot g" />
        <div className="pc-tabs">
          <span className="pc-tab active">Library</span>
        </div>
      </div>
      <div className="pc-body">
        <div className="mini-lib-label">Simulation Library - 208 Scenarios</div>
        <div className="mini-grid">
          {previewCategories.map((cat) => (
            <div className={`mini-item ${cat.tone}`} key={cat.name}>
              <div className={`mini-thumb ${cat.tone}`}>
                <i className={`fa-solid ${cat.icon}`} />
              </div>
              <div className="mini-name">{cat.name}</div>
            </div>
          ))}
        </div>
        <div className="pc-stats">
          {previewStats.map((s) => (
            <div className="pc-stat" key={s.label}>
              <div className="pc-stat-num">{s.num}</div>
              <div className="pc-stat-lbl">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
