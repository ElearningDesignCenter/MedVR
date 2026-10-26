/**
 * app/(public)/simulation-library/[slug]/page.js
 * Redesigned — same data contract, new structure & CSS
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import '@/styles/pages/simulation-detail.css';   // still points to your CSS file

/* ── Icon map for core-skills sidebar ───────────────────── */
const SKILL_ICONS = [
  'fa-stethoscope',
  'fa-heart-pulse',
  'fa-syringe',
  'fa-kit-medical',
  'fa-lungs',
  'fa-brain',
  'fa-bone',
  'fa-microscope',
];

/* ── Main component ──────────────────────────────────────── */
function SimulationDetail({ s }) {
  const [activeSkill, setActiveSkill] = useState(0);

  /* Build amenities from the same data fields */
  const amenities = [
    s.simulationType && { icon: 'https://medvr.education/wp-content/uploads/2023/08/Sim-type-40.png', label: 'Simulation Type', value: s.simulationType },
    s.duration && { icon: 'https://medvr.education/wp-content/uploads/2023/08/Duration.png', label: 'Duration', value: s.duration },
    s.ageGroup && { icon: 'https://medvr.education/wp-content/uploads/2023/08/Age-group.png', label: 'Patient Age Group', value: s.ageGroup },
    s.targetAudience && { icon: 'https://medvr.education/wp-content/uploads/2023/08/Target-audience.png', label: 'Target Audience', value: s.targetAudience },
    ...(s.extraAmenities || []).map(a => ({
      icon: 'https://medvr.education/wp-content/uploads/2023/11/exam40x40.png',
      label: a.title,
      value: a.value,
    })),
  ].filter(Boolean);

  const hasCustomize = s.customizationOptions?.length > 0;
  const hasFeatures = s.tagBoxItems?.length > 0;
  const hasCoreSkills = s.coreSkills?.length > 0;
  const hasTraining = s.trainingDescription || s.trainingFeatures?.length > 0;
  const hasAssessment = s.assessmentDescription || s.assessmentFeatures?.length > 0;

  return (
    <div className="sd2">

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="sd2-hero">
        {s.videoUrl ? (
          <video className="sd2-hero-media" src={s.videoUrl} autoPlay muted loop playsInline />
        ) : s.image ? (
          <img className="sd2-hero-media" src={s.image} alt={s.title} />
        ) : (
          <div className="sd2-hero-media" style={{ background: 'linear-gradient(135deg,#0F2D52,#1A6FA0)' }} />
        )}
        <div className="sd2-hero-scrim" />

        <div className="sd2-hero-body">
          <p className="sd2-hero-eyebrow">Clinical Simulation</p>
          <h1 className="sd2-hero-title">{s.title}</h1>
        </div>

        <div className="sd2-hero-scroll">
          Scroll <i className="fa-solid fa-arrow-down" />
        </div>
      </section>

      {/* ── Meta bar — floating white card ───────────────────── */}
      <div className="sd2-meta">
        <div className="sd2-meta-card">

          {/* Amenities — white bg, navy values */}
          <div className="sd2-amenities-row">
            {amenities.map((a, i) => (
              <div key={i} className="sd2-amenity">
                {a.icon && <img src={a.icon} alt="" className="sd2-amenity-icon" />}
                <div style={{ minWidth: 0 }}>
                  <div className="sd2-amenity-label">{a.label}</div>
                  <div className="sd2-amenity-value">{a.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Pillars — navy band at bottom of card */}
          <div className="sd2-pillars-row">
            {[
              { label: 'Train', icon: 'fa-graduation-cap' },
              { label: 'Perform', icon: 'fa-person-running' },
              { label: 'Assess', icon: 'fa-clipboard-check' },
              { label: 'Debrief', icon: 'fa-comments' },
            ].map(p => (
              <div key={p.label} className="sd2-pillar">
                <i className={`fa-solid ${p.icon}`} />
                <span>{p.label}</span>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ── About + Objectives ───────────────────────────── */}
      {(s.aboutCourse || s.objectives?.length > 0) && (
        <section className="sd2-about">
          <div className="sd2-inner">
            <div className="sd2-about-grid">

              {/* left: text */}
              <div>
                {s.aboutCourse && (
                  <>
                    <p className="sd2-label">About This Course</p>
                    <h2 className="sd2-heading">What you'll experience</h2>
                    {s.aboutCourse.split('\n\n').filter(p => p.trim()).map((para, i) => (
                      <p key={i} className="sd2-body">{para.trim()}</p>
                    ))}
                  </>
                )}

                {s.objectives?.length > 0 && (
                  <div className="sd2-objectives">
                    <p className="sd2-label">Learning Objectives</p>
                    <ul className="sd2-objectives-list">
                      {s.objectives.map((obj, i) => (
                        <li key={i}>
                          <i className="fa-regular fa-circle-check" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* right: image + references */}
              <div className="sd2-about-right">
                {s.image && (
                  <div className="sd2-about-img">
                    <img src={s.image} alt={s.title} />
                  </div>
                )}
                {s.references?.length > 0 && (
                  <div className="sd2-references">
                    <p className="sd2-ref-title">References</p>
                    <ul>
                      {s.references.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                )}
              </div>

            </div>
          </div>
        </section>
      )}

      {/* ── Core Skills — sidebar tab layout ─────────────── */}
      {hasCoreSkills && (
        <section className="sd2-skills">
          <div className="sd2-inner">
            <div className="sd2-skills-section-header">
              <p className="sd2-label">What you'll practice</p>
              <h2 className="sd2-heading">Core Skills Training</h2>
            </div>

            <div className="sd2-skills-layout">
              {/* sidebar */}
              <nav className="sd2-skills-nav" aria-label="Core skills">
                {s.coreSkills.map((skill, i) => (
                  <button
                    key={i}
                    className={`sd2-skills-tab${activeSkill === i ? ' active' : ''}`}
                    onClick={() => setActiveSkill(i)}
                  >
                    <i className={`fa-solid ${SKILL_ICONS[i % SKILL_ICONS.length]}`} />
                    {skill.title}
                  </button>
                ))}
              </nav>

              {/* panel */}
              {s.coreSkills[activeSkill] && (
                <div className="sd2-skill-panel">
                  {s.coreSkills[activeSkill].image && (
                    <div className="sd2-skill-panel-img">
                      <img src={s.coreSkills[activeSkill].image} alt={s.coreSkills[activeSkill].title} />
                    </div>
                  )}
                  <div className="sd2-skill-panel-text">
                    <p className="sd2-label">Core Skill</p>
                    <h3 className="sd2-skill-name">{s.coreSkills[activeSkill].title}</h3>
                    {s.coreSkills[activeSkill].description
                      .split('\n')
                      .filter(l => l.trim())
                      .map((line, j) => (
                        <p key={j} className="sd2-body" style={{ marginBottom: 0 }}>{line}</p>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Customization ────────────────────────────────── */}
      {hasCustomize && (
        <section className="sd2-customize">
          <div className="sd2-inner">
            <div className="sd2-customize-grid">

              {s.customSectionImage && (
                <div className="sd2-customize-img">
                  <img src={s.customSectionImage} alt="Customization" />
                </div>
              )}

              <div>
                <p className="sd2-label">Tailored to You</p>
                <h2 className="sd2-heading">Customize Your Program</h2>
                {s.customizationDescription && (
                  <p className="sd2-body">{s.customizationDescription}</p>
                )}
                <ul className="sd2-check-list">
                  {s.customizationOptions.map((opt, i) => (
                    <li key={i}>
                      <i className="fa-regular fa-circle-check" />
                      <span>{opt}</span>
                    </li>
                  ))}
                </ul>
                <p className="sd2-footnote">
                  Additional customization options are available and can be developed to meet your specific training needs.
                </p>

                {/* ── Inline feature icons ── */}
                {hasFeatures && (
                  <div className="sd2-customize-features">
                    {s.tagBoxItems.map((f, i) => (
                      <div key={i} className="sd2-feature-item">
                        {f.image && <img src={f.image} alt={f.text} />}
                        <span>{f.text}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        </section>
      )}

      {/* ── Training ─────────────────────────────────────── */}
      {hasTraining && (
        <section className="sd2-training">
          <div className="sd2-training-grid">
            <div className="sd2-training-copy">
              {/* inner div sits above the ghost "01" pseudo-element */}
              <div className="sd2-training-inner">
                <p className="sd2-label">How it works</p>
                <h2 className="sd2-heading">Training</h2>
                {s.trainingDescription && (
                  <p className="sd2-body">{s.trainingDescription}</p>
                )}
                {s.trainingFeatures?.length > 0 && (
                  <ul className="sd2-arrow-list">
                    {s.trainingFeatures.map((f, i) => (
                      <li key={i}><i className="fa-solid fa-circle-arrow-right" /><span>{f}</span></li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            {s.trainingImage && (
              <div className="sd2-training-img">
                <img src={s.trainingImage} alt="Training" />
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Assessment ───────────────────────────────────── */}
      {hasAssessment && (
        <section className="sd2-assessment">
          <div className="sd2-assessment-grid">
            {s.assessmentImage && (
              <div className="sd2-assessment-img">
                <img src={s.assessmentImage} alt="Assessment" />
              </div>
            )}
            <div className="sd2-assessment-copy">
              {/* inner div sits above the ghost "02" pseudo-element */}
              <div className="sd2-assessment-inner">
                <p className="sd2-label">Measure progress</p>
                <h2 className="sd2-heading">Assessment</h2>
                {s.assessmentDescription && (
                  <p className="sd2-body">{s.assessmentDescription}</p>
                )}
                {s.assessmentFeatures?.length > 0 && (
                  <ul className="sd2-arrow-list">
                    {s.assessmentFeatures.map((f, i) => (
                      <li key={i}><i className="fa-solid fa-circle-arrow-right" /><span>{f}</span></li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="sd2-cta">
        <div className="sd2-inner">
          <p className="sd2-label" style={{ justifyContent: 'center', display: 'flex' }}>Get started</p>
          <h2 className="sd2-heading" style={{ textAlign: 'center', fontSize: '34px' }}>
            Ready to transform clinical training?
          </h2>
          <p className="sd2-cta-sub">
            Book a demo to see {s.title} and our full simulation library in action.
          </p>
          <div className="sd2-cta-btns">
            <Link href="/demo" className="sd2-btn-primary">
              <i className="fa-solid fa-calendar" /> Book a Demo
            </Link>
            <Link href="/simulation-library" className="sd2-btn-ghost">
              <i className="fa-solid fa-arrow-left" /> Back to Library
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}

/* ── Route wrapper ───────────────────────────────────────── */
export default function SimulationDetailPage({ params }) {
  const [scenario, setScenario] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    params.then(({ slug }) => {
      fetch(`/api/scenarios/by-slug?slug=${slug}`)
        .then(r => r.json())
        .then(data => {
          if (data.success && data.scenario) setScenario(data.scenario);
          else setNotFound(true);
        })
        .catch(() => setNotFound(true));
    });
  }, [params]);

  if (notFound) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <h1 style={{ fontSize: '28px', color: '#0F2D52' }}>Scenario not found</h1>
      <Link href="/simulation-library" style={{ marginTop: '20px', display: 'inline-flex' }}>
        ← Back to Library
      </Link>
    </div>
  );

  if (!scenario) return (
    <div style={{ textAlign: 'center', padding: '80px 24px', color: '#6b7280' }}>
      <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '32px', display: 'block', marginBottom: '12px' }} />
      Loading…
    </div>
  );

  return <SimulationDetail s={scenario} />;
}