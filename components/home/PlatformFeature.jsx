import { media } from '@/data/home';

const integrations = [
  { label: 'Canvas LMS', tone: 'chip-blue' },
  { label: 'Blackboard', tone: 'chip-blue' },
  { label: 'Moodle', tone: 'chip-blue' },
  { label: 'SSO Ready', tone: 'chip-green' },
];

export default function PlatformFeature() {
  return (
    <section className="section bg-g">
      <div className="inner">
        <div className="two-col flip">
          <div className="ft reveal from-r">
            <span className="sec-label">For Program Directors</span>
            <h2>Know Exactly Who&apos;s Trained, and How Well</h2>
            <p>
              One simple dashboard for your whole program. Assign work, see who&apos;s done it, and
              pull the records your accreditation team needs - without chasing spreadsheets.
            </p>
            <ul className="check-list">
              <li>
                <i className="fa-solid fa-circle-check" aria-hidden="true" />
                Works with Canvas, Blackboard, Moodle, and HealthStream
              </li>
              <li>
                <i className="fa-solid fa-circle-check" aria-hidden="true" />
                Single sign-on - students log in with their school account
              </li>
            </ul>
            <div className="chip-row">
              {integrations.map((item) => (
                <span className={`chip ${item.tone}`} key={item.label} style={{ fontSize: 12 }}>
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          <div className="reveal from-l">
            <div className="feat-img-wrap">
              <img
                src={media.dashboardShot}
                alt="MedVR ED XR management platform dashboard"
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
