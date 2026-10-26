import Link from 'next/link';
import { media } from '@/data/home';

const points = [
  'Aligned to NCLEX Next-Gen Clinical Judgment Model',
  'NLN, QSEN, and AACN Essentials mapped per scenario',
  'Reduces performance time of clinical practices',
  'New scenarios added monthly with clinical faculty',
];

export default function NursingCurriculum() {
  return (
    <section className="section bg-g">
      <div className="inner">
        <div className="two-col">
          <div className="ft reveal from-l">
            <span className="sec-label">XR Nursing Curriculum</span>
            <h2>A Library Built Around Nursing Education Standards</h2>
            <p>
              MedVR ED&apos;s vast and dynamically growing nursing skills library serves as a rich
              repository of training modules aligned with the nursing curriculum followed by
              universities and training institutes worldwide.
            </p>
            <ul className="check-list">
              {points.map((point) => (
                <li key={point}>
                  <i className="fa-solid fa-circle-check" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <Link href="/simulation-library" className="link-more">
              View the Curriculum <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>

          <div className="reveal from-r">
            <div className="feat-img-wrap">
              <img
                src={media.curriculumShot}
                alt="XR nursing curriculum in use"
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
