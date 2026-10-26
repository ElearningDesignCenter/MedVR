import Link from 'next/link';
import { media } from '@/data/home';

export default function AiHumansFeature() {
  return (
    <section className="section">
      <div className="inner">
        <div className="two-col">
          <div className="ft reveal from-l">
            <span className="sec-label">AI-Humans</span>
            <h2>Build a Virtual Patient in Minutes - Not Months</h2>
            <p>
              Type a description of the patient case you want, and AI-Humans creates a realistic
              conversation for your students to practice on. No production team, no coding, no waiting.
            </p>
            <ul className="check-list">
              <li>
                <i className="fa-solid fa-circle-check" aria-hidden="true" />
                Ready in under 10 minutes - no technical skills needed
              </li>
              <li>
                <i className="fa-solid fa-circle-check" aria-hidden="true" />
                Use it in a headset, on a browser, or on a laptop
              </li>
            </ul>
            <Link href="/ai-humans" className="link-more">
              See AI-Humans in action <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>

          <div className="reveal from-r">
            <div className="feat-img-wrap">
              <img
                src={media.aiHumansShot}
                alt="AI-Humans virtual patient interaction"
                loading="lazy"
                className="feat-img"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
