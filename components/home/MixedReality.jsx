import Link from 'next/link';
import { media } from '@/data/home';

export default function MixedReality() {
  return (
    <section className="section">
      <div className="inner">
        <div className="two-col">
          <div className="ft reveal from-l">
            <span className="sec-label">Mixed Reality</span>
            <h2>Practice With Real Tools in Your Hands</h2>
            <p>
              For skills that need real hands-on movement - like inserting a line or handling
              equipment - students see the real room around them while the patient and monitors
              appear in VR.
            </p>
            <ul className="check-list">
              <li>
                <i className="fa-solid fa-circle-check" aria-hidden="true" />
                Best for procedural skills that need physical equipment
              </li>
              <li>
                <i className="fa-solid fa-circle-check" aria-hidden="true" />
                Works with Meta Quest 3
              </li>
            </ul>
            <Link href="https://calendly.com/m-laduke/30min" className="link-more">
              See it in action <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>

          <div className="reveal from-r">
            <div className="video-embed-wrap">
              <iframe
                src={media.mixedRealityVimeo}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                title="MedVR Education Mixed Reality Features"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
