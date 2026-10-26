import { xrFeatures, media } from '@/data/home';

export default function XrFeatures() {
  return (
    <section className="xr-features-section">
      <img className="xrf-bg" src={media.xrBackdrop} alt="" aria-hidden="true" loading="lazy" />
      <div className="xrf-overlay" />

      <div className="xrf-inner">
        <h2 className="xrf-title">Designed to Fit Real Classrooms and Real Budgets</h2>
        <div className="xrf-grid">
          {xrFeatures.map((item, i) => (
            <div
              className="xrf-item reveal"
              key={item.title}
              style={i ? { transitionDelay: `${i * 0.07}s` } : undefined}
            >
              <div className="xrf-icon-ring">
                <img className="icon-img" src={item.icon} alt="" aria-hidden="true" loading="lazy" />
              </div>
              <h4>{item.title}</h4>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
