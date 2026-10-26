import { partnerLogos } from '@/data/site';

export default function Partners() {
  // The track is duplicated so the CSS marquee can loop seamlessly at -50%.
  const track = [...partnerLogos, ...partnerLogos];

  return (
    <div className="partners">
      <div className="partners-inner">
        <span className="partners-label">Institutional Partners</span>
      </div>
      <div className="partners-scroll-wrap">
        <div className="partners-track">
          {track.map((logo, i) => (
            <div className="ps-item" key={`${logo.alt}-${i}`}>
              <img src={logo.src} alt={i < partnerLogos.length ? logo.alt : ''} loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
