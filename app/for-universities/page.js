import Link from 'next/link';
import {
  heroData,
  outcomesData,
  problemsData,
  solutionsData,
  howItWorksData,
  accreditationData,
  assessmentData,
  integrationsData,
  faqData,

} from '@/data/for-universities';
import Testimonials from '@/components/home/Testimonials';
import Stats from '@/components/home/Stats';
import FaqAccordion from '@/components/for-universities/FaqAccordion';
import CtaBand from '@/components/ui/CtaBand';
import '@/styles/pages/for-universities.css';

export const metadata = {
  title: 'For Universities | VR Simulation for Nursing & Health Sciences',
  description:
    '250+ NCLEX-aligned VR simulations for nursing programs. Integrates with Canvas, Blackboard, Moodle. AI-scored debriefs. Trusted by 50+ institutions.',
};

/* ─────────────────────────────────────────────────────────────
   HERO
   ───────────────────────────────────────────────────────────── */
function Hero() {
  return (
    <section className="uni-hero">

      {/* Background video */}
      <video
        className="hero-bg-video"
        autoPlay
        muted
        loop
        playsInline
        poster="/university-hospital-hero-poster.jpg"
      >
        <source src="/university-hospital-hero.mp4" type="video/mp4" />
        <source src="/university-hospital-hero.webm" type="video/webm" />
      </video>

      <div className="hero-2col">
        <div>
          <div className="hero-eyebrow">{heroData.eyebrow}</div>
          <h1 className="hero-h1">
            {heroData.headline}
            <br />
            <strong>{heroData.headlineAccent}</strong>
          </h1>
          <p className="hero-desc">{heroData.description}</p>
          <div className="hero-ctas">
            <Link href={heroData.primaryCta.href} className="btn btn-blue">
              <i className={`fa-solid ${heroData.primaryCta.icon}`} /> {heroData.primaryCta.label}
            </Link>
            {/* <Link href={heroData.secondaryCta.href} className="btn btn-outline-w">
              <i className={`fa-solid ${heroData.secondaryCta.icon}`} /> {heroData.secondaryCta.label}
            </Link> */}
          </div>
        </div>

        <div className="outcomes-card reveal from-r">
          <div className="oc-title">
            <i className="fa-solid fa-chart-bar" style={{ color: 'var(--teal-400)' }} />
            {outcomesData.title}
          </div>
          <div className="oc-grid">
            {outcomesData.stats.map((s, i) => (
              <div className="oc-item" key={i}>
                <div className="oc-num">{s.value}</div>
                <div className="oc-lbl">{s.label}</div>
              </div>
            ))}
          </div>
          {/* <div className="oc-source">
            <i className="fa-solid fa-flask" /> {outcomesData.source}
          </div> */}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   PROBLEM STRIP
   ───────────────────────────────────────────────────────────── */
function ProblemStrip() {
  return (
    <section className="problem-strip">
      <div className="inner">
        <div className="sec-header center reveal">
          <span className="sec-label">{problemsData.label}</span>
        </div>
        <div className="problem-grid">
          {problemsData.items.map((item, i) => (
            <div className="problem-card reveal" key={i} style={{ transitionDelay: `${i * 0.08}s` }}>
              <div className="problem-icon">
                <i className={`fa-solid ${item.icon}`} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
        <div className="problem-closing reveal">{problemsData.closingLine}</div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   SOLUTIONS
   ───────────────────────────────────────────────────────────── */
function Solutions() {
  const card = solutionsData.cards[0];
  return (
    <section className="section">
      <div className="inner">
        <div className="sec-header reveal">
          <span className="sec-label">{solutionsData.label}</span>
          <h2 className="sec-h2">{solutionsData.headline}</h2>
        </div>
        <div className="sol-2col">
          <div className="sol-left reveal from-l">
            <p className="sol-desc">{solutionsData.description}</p>
            <div className="sol-img-placeholder">
              <img src="/for-universities1.webp" alt="Solution Image" loading="lazy" />
            </div>
          </div>
          <div className={`seg-card reveal from-r`}>
            <div className={`seg-head${card.dark ? ' dark' : ''}`}>
              <div className={`seg-icon${card.dark ? ' n' : ''}`}>
                <i className={`fa-solid ${card.icon}`} />
              </div>
              <div className="seg-subtitle">{card.subtitle}</div>
              <h3 className={card.dark ? 'w' : ''}>{card.title}</h3>
              <p className={card.dark ? 'w' : ''}>{card.description}</p>
            </div>
            <div className="seg-body">
              <ul className="use-list">
                {card.features.map((f, j) => (
                  <li key={j}>
                    <i className="fa-solid fa-circle-check" /> {f}
                  </li>
                ))}
              </ul>
              <Link href={card.link.href} className="seg-link">
                {card.link.label} <i className="fa-solid fa-arrow-right" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   HOW IT WORKS
   ───────────────────────────────────────────────────────────── */
function HowItWorks() {
  return (
    <section className="section hiw-section">
      <div className="inner">
        <div className="sec-header center reveal">
          <span className="sec-label">{howItWorksData.label}</span>
          <h2 className="sec-h2">{howItWorksData.headline}</h2>
        </div>
        <div className="hiw-grid">
          {howItWorksData.steps.map((step, i) => (
            <div className="hiw-step reveal" key={i} style={{ transitionDelay: `${i * 0.1}s` }}>
              <div className="hiw-num">STEP {step.number}</div>
              <div className="hiw-icon">
                <i className={`fa-solid ${step.icon}`} />
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
        <div className="hiw-footnote reveal">
          <i className="fa-solid fa-circle-check" /> {howItWorksData.footnote}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   ACCREDITATION
   ───────────────────────────────────────────────────────────── */
function Accreditation() {
  return (
    <section className="section bg-g">
      <div className="inner">
        <div className="two-col">
          <div className="ft reveal from-l">
            <span className="sec-label">{accreditationData.label}</span>
            <h2>{accreditationData.headline}</h2>
            <p>{accreditationData.description}</p>

            <ul className="check-list">
              {accreditationData.features.map((f, i) => (
                <li key={i}>
                  <i className="fa-solid fa-circle-check" /> {f}
                </li>
              ))}
            </ul>
            <Link href={accreditationData.link.href} className="link-more">
              {accreditationData.link.label} <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>

          <div className="reveal from-r">
            <div className="vis-panel">
              <div className="vis-header">
                <div className="macdot r" />
                <div className="macdot y" />
                <div className="macdot g" />
                <span className="vis-title">Scenario Alignment - NCLEX Next-Gen</span>
              </div>
              <div className="vis-body">
                <div className="nclex-box">
                  <h4>
                    <i className="fa-solid fa-map" style={{ color: 'var(--blue)' }} />
                    NCLEX Next-Gen Clinical Judgment Mapping
                  </h4>
                  <div className="nclex-grid">
                    {accreditationData.nclexLayers.map((layer, i) => (
                      <div className="nclex-item" key={i}>
                        <div className="nclex-badge">{layer.badge}</div>
                        <p>{layer.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ padding: '14px 0 0' }}>
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: 'var(--gray-400)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      marginBottom: '10px',
                    }}
                  >
                    Also Aligned To
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                    {accreditationData.alsoAligned.map((tag, i) => (
                      <span className={`chip ${i < 2 ? 'chip-blue' : 'chip-green'}`} key={i}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   ASSESSMENT
   ───────────────────────────────────────────────────────────── */
function Assessment() {
  const report = assessmentData.sampleReport;
  const colorMap = { green: 'var(--green)', blue: 'var(--blue)', amber: '#e0a020' };

  return (
    <section className="section">
      <div className="inner">
        <div className="two-col flip">
          <div className="ft reveal from-r">
            <span className="sec-label">{assessmentData.label}</span>
            <h2>{assessmentData.headline}</h2>
            <p>{assessmentData.description}</p>
            <ul className="check-list">
              {assessmentData.features.map((f, i) => (
                <li key={i}>
                  <i className="fa-solid fa-circle-check" /> {f}
                </li>
              ))}
            </ul>
            <Link href={assessmentData.link.href} className="link-more">
              {assessmentData.link.label} <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>

          <div className="reveal from-l">
            <div className="vis-panel">
              <div className="vis-header">
                <div className="macdot r" />
                <div className="macdot y" />
                <div className="macdot g" />
                <span className="vis-title">Debriefing Report - Scenario Complete</span>
              </div>
              <div className="vis-body">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '16px',
                  }}
                >
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--navy)' }}>
                    <i className="fa-solid fa-file-medical" style={{ color: 'var(--blue)', marginRight: '6px' }} />
                    {report.scenario}
                  </span>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      background: 'var(--green-lt)',
                      color: '#1e7a2e',
                      padding: '4px 12px',
                      borderRadius: '100px',
                    }}
                  >
                    {report.overallScore}
                  </span>
                </div>

                {report.scores.map((s, i) => (
                  <div className="score-row" key={i}>
                    <span className="score-name">{s.name}</span>
                    <div className="score-bar">
                      <div
                        className={`score-fill${s.color === 'green' ? ' g' : ''}`}
                        style={{
                          width: `${s.percent}%`,
                          ...(s.color === 'amber' ? { background: colorMap.amber } : {}),
                        }}
                      />
                    </div>
                    <span className="score-val">{s.value.toFixed(1)}</span>
                  </div>
                ))}

                <div className="debrief-ai">
                  <div className="debrief-ai-label">
                    <i className="fa-solid fa-robot" /> AI Feedback
                  </div>
                  <p>{report.aiFeedback}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   INTEGRATIONS
   ───────────────────────────────────────────────────────────── */
function Integrations() {
  return (
    <section className="section bg-g integrations-section">
      <div className="inner">
        <div className="sec-header center reveal">
          <span className="sec-label">{integrationsData.label}</span>
          <h2 className="sec-h2">{integrationsData.headline}</h2>
          <p className="sec-desc">{integrationsData.description}</p>
        </div>
        <div className="integ-grid">
          {integrationsData.items.map((item, i) => (
            <div className="integ-item reveal" key={i} style={{ transitionDelay: `${i * 0.07}s` }}>
              <div className="integ-icon">
                <i className={`fa-solid ${item.icon}`} />
              </div>
              <div className="integ-name">{item.name}</div>
              <div className="integ-desc">{item.desc}</div>
              <div className="integ-badge">
                <i className="fa-solid fa-check" style={{ fontSize: '9px', marginRight: '3px' }} />
                {item.badge}
              </div>
            </div>
          ))}
        </div>
        {/* <div className="integ-footnote">
          {integrationsData.footnote}{' '}
          <Link href="#">
            Full integration list <i className="fa-solid fa-arrow-right" style={{ fontSize: '11px' }} />
          </Link>
        </div> */}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   FAQ
   ───────────────────────────────────────────────────────────── */
function Faq() {
  return (
    <section className="section">
      <div className="inner">
        <div className="sec-header center reveal">
          <span className="sec-label">{faqData.label}</span>
          <h2 className="sec-h2">{faqData.headline}</h2>
        </div>
        <FaqAccordion items={faqData.items} />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   PAGE EXPORT
   ───────────────────────────────────────────────────────────── */
export default function ForUniversitiesPage() {
  return (
    <>
      {/* <AudienceSwitcher /> */}
      <Hero />
      <ProblemStrip />
      <Solutions />
      <HowItWorks />
      <Accreditation />
      <Assessment />
      <Testimonials />
      <Stats />
      <Integrations />
      <Faq />
      <CtaBand />
    </>
  );
}
