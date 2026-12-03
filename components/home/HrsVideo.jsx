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
              Heart Rhythm Society has partnered with MedVR Education to develop immersive virtual reality training to provide health care professionals around the world the freedom to explore electrophysiology, advance their skills, and maximize their potential. MedVR Education is on the path to building the world’s largest XR healthcare library focusing on clinical and interprofessional skills. The aim is to build a comprehensive VR simulation library that will cover the whole gamut of healthcare/medical education. The mission is to develop and build a well-trained, strong, and confident healthcare workforce that is ready to face real-world challenges and partnering with HRS is a significant step towards achieving this goal.
            </p>
            {/* <ul className="check-list">
              {points.map((point) => (
                <li className="light" key={point}>
                  <i className="fa-solid fa-circle-check" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul> */}
          </div>

          <div className="reveal from-l">
            <div className="video-embed-wrap">
              <video controls preload="metadata">
                <source src={`${media.hrsVideo}#t=0.001`} type="video/mp4" />
                Your browser does not support video playback.
              </video>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
