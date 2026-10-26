import Link from 'next/link';
import { media } from '@/data/home';

const points = [
  '40+ electrophysiology simulation scenarios',
  'Board preparation and new fellow orientation',
  'Available to HRS members globally',
];

export default function HrsVideo() {
  return (
    <section className="section bg-navy">
      <div className="inner">
        <div className="two-col flip">
          <div className="ft reveal from-r">
            <span className="sec-label">Heart Rhythm Society Partnership</span>
            <h2 className="light">Watch VR in Action</h2>
            <p className="light">
              Heart Rhythm Society has partnered with MedVR Education to develop immersive virtual
              reality training - giving healthcare professionals worldwide the freedom to explore
              electrophysiology, advance their skills, and maximize their potential.
            </p>
            <ul className="check-list">
              {points.map((point) => (
                <li className="light" key={point}>
                  <i className="fa-solid fa-circle-check" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <Link href="/research" className="link-more light">
              View Case Study <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>

          <div className="reveal from-l">
            <div className="video-embed-wrap">
              <video controls poster={media.hrsPoster} preload="none">
                <source src={media.hrsVideo} type="video/mp4" />
                Your browser does not support video playback.
              </video>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
