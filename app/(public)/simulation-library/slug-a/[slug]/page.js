/**
 * Layout A — "Magazine Split" (fixed)
 * CSS: simulation-detail-la.css
 */
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import '@/styles/pages/simulation-detail-a.css';

function SimulationDetail({ s }) {
  const amenities = [
    s.simulationType && { icon: 'https://medvr.education/wp-content/uploads/2023/08/Sim-type-40.png', label: 'Simulation Type', value: s.simulationType },
    s.duration && { icon: 'https://medvr.education/wp-content/uploads/2023/08/Duration.png', label: 'Duration', value: s.duration },
    s.ageGroup && { icon: 'https://medvr.education/wp-content/uploads/2023/08/Age-group.png', label: 'Patient Age Group', value: s.ageGroup },
    s.targetAudience && { icon: 'https://medvr.education/wp-content/uploads/2023/08/Target-audience.png', label: 'Target Audience', value: s.targetAudience },
    ...(s.extraAmenities || []).map(a => ({ icon: 'https://medvr.education/wp-content/uploads/2023/11/exam40x40.png', label: a.title, value: a.value })),
  ].filter(Boolean);

  const PILLARS = [
    { label: 'Train', icon: 'fa-graduation-cap' },
    { label: 'Perform', icon: 'fa-person-running' },
    { label: 'Assess', icon: 'fa-clipboard-check' },
    { label: 'Debrief', icon: 'fa-comments' },
  ];

  const hasCustomize = s.customizationOptions?.length > 0;
  const hasFeatures = s.tagBoxItems?.length > 0;
  const hasCoreSkills = s.coreSkills?.length > 0;
  const hasTraining = s.trainingDescription || s.trainingFeatures?.length > 0;
  const hasAssessment = s.assessmentDescription || s.assessmentFeatures?.length > 0;

  // data-count drives CSS grid columns
  const skillCount = s.coreSkills?.length || 0;
  const skillDataCount = skillCount === 1 ? '1'
    : skillCount === 2 ? '2'
      : skillCount === 3 ? '3'
        : '4';

  return (
    <div className="la">

      {/* ── Hero: full-width video with title overlay ─────── */}
      <section className="la-hero">
        {s.videoUrl
          ? <video className="la-hero-media" src={s.videoUrl} autoPlay muted loop playsInline />
          : s.image
            ? <img className="la-hero-media" src={s.image} alt={s.title} />
            : <div className="la-hero-media" style={{ background: 'linear-gradient(135deg,#0F2D52,#1A6FA0)' }} />
        }
        <div className="la-hero-scrim" />
        <div className="la-hero-body">
          <p className="la-hero-cat">Clinical Simulation</p>
          <h1 className="la-hero-title">{s.title}</h1>
        </div>
        <div className="la-hero-scroll">
          Scroll <i className="fa-solid fa-arrow-down" />
        </div>
      </section>

      {/* ── Meta bar ─────────────────────────────────────── */}
      {/* ── Meta bar ─────────────────────────────────────────── */}
      <div className="la-meta">
        <div className="la-meta-inner">
          <div className="la-amenities-row">
            {amenities.map((a, i) => (
              <div key={i} className="la-chip">
                {a.icon && <img src={a.icon} alt="" className="la-chip-icon" />}
                <div style={{ minWidth: 0 }}>
                  <div className="la-chip-label">{a.label}</div>
                  <div className="la-chip-value">{a.value}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="la-pillars-row">
            {PILLARS.map(p => (
              <div key={p.label} className="la-pillar">
                <i className={`fa-solid ${p.icon}`} /><span>{p.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── About ────────────────────────────────────────── */}
      {(s.aboutCourse || s.objectives?.length > 0) && (
        <section className="la-about">
          <div className="la-inner">
            {s.aboutCourse && (
              <div className="la-about-text">
                <p className="la-label">About This Course</p>
                <h2 className="la-heading">What you'll experience</h2>
                {s.aboutCourse.split('\n\n').filter(p => p.trim()).map((para, i) => (
                  <p key={i} className="la-body">{para.trim()}</p>
                ))}
              </div>
            )}

            {/* Full-width cinematic banner */}
            {s.image && (
              <div className="la-about-banner">
                <img src={s.image} alt={s.title} />
              </div>
            )}

            {s.objectives?.length > 0 && (
              <>
                <p className="la-label">Learning Objectives</p>
                <div className="la-objectives-grid">
                  {s.objectives.map((obj, i) => (
                    <div key={i} className="la-obj-item">
                      <i className="fa-regular fa-circle-check" /><span>{obj}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {s.references?.length > 0 && (
              <div className="la-references">
                <p className="la-ref-title">References</p>
                <ul>{s.references.map((r, i) => <li key={i}>{r}</li>)}</ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Customize ────────────────────────────────────── */}
      {hasCustomize && (
        <section className="la-customize">
          <div className="la-inner">
            <div className="la-customize-grid">
              {s.customSectionImage && (
                <div className="la-customize-img">
                  <img src={s.customSectionImage} alt="Customization" />
                </div>
              )}
              <div>
                <p className="la-label">Tailored to You</p>
                <h2 className="la-heading">Customize Your Program</h2>
                {s.customizationDescription && <p className="la-body">{s.customizationDescription}</p>}
                <ul className="la-check-list">
                  {s.customizationOptions.map((opt, i) => (
                    <li key={i}><i className="fa-regular fa-circle-check" /><span>{opt}</span></li>
                  ))}
                </ul>
                <p className="la-footnote">Additional customization options available to meet your specific training needs.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Features ─────────────────────────────────────── */}
      {hasFeatures && (
        <section className="la-features">
          <div className="la-inner">
            <div className="la-features-grid">
              {s.tagBoxItems.map((f, i) => (
                <div key={i} className="la-feature-item">
                  {f.image && <img src={f.image} alt={f.text} />}
                  <span>{f.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Core Skills: responsive grid by count ────────── */}
      {hasCoreSkills && (
        <section className="la-skills">
          <div className="la-inner">
            <div className="la-skills-header">
              <p className="la-label">What you'll practice</p>
              <h2 className="la-heading">Core Skills Training</h2>
            </div>
            {/* data-count tells CSS how many columns to use */}
            <div className="la-skills-grid" data-count={skillDataCount}>
              {s.coreSkills.map((skill, i) => (
                <div key={i} className="la-skill-card">
                  {skill.image && (
                    <div className="la-skill-card-img">
                      <img src={skill.image} alt={skill.title} />
                    </div>
                  )}
                  <div className="la-skill-card-body">
                    <div className="la-skill-card-title">{skill.title}</div>
                    <div className="la-skill-card-desc">{skill.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Training: side-by-side ───────────────────────── */}
      {hasTraining && (
        <section className="la-training">
          <div className="la-training-grid">
            <div className="la-training-copy">
              <p className="la-label">How it works</p>
              <h2 className="la-heading">Training</h2>
              {s.trainingDescription && (
                <p className="la-body">{s.trainingDescription}</p>
              )}
              {s.trainingFeatures?.length > 0 && (
                <ul className="la-arrow-list">
                  {s.trainingFeatures.map((f, i) => (
                    <li key={i}><i className="fa-solid fa-circle-arrow-right" /><span>{f}</span></li>
                  ))}
                </ul>
              )}
            </div>
            {s.trainingImage && (
              <div className="la-training-img">
                <img src={s.trainingImage} alt="Training" />
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Assessment: image left, text right ───────────── */}
      {hasAssessment && (
        <section className="la-assessment">
          <div className="la-assessment-grid">
            {s.assessmentImage && (
              <div className="la-assessment-img">
                <img src={s.assessmentImage} alt="Assessment" />
              </div>
            )}
            <div className="la-assessment-copy">
              <p className="la-label">Measure progress</p>
              <h2 className="la-heading">Assessment</h2>
              {s.assessmentDescription && (
                <p className="la-body">{s.assessmentDescription}</p>
              )}
              {s.assessmentFeatures?.length > 0 && (
                <ul className="la-arrow-list">
                  {s.assessmentFeatures.map((f, i) => (
                    <li key={i}><i className="fa-solid fa-circle-arrow-right" /><span>{f}</span></li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="la-cta">
        <div className="la-inner">
          <p className="la-label" style={{ justifyContent: 'center', display: 'flex' }}>Get started</p>
          <h2 className="la-heading" style={{ textAlign: 'center' }}>Ready to transform clinical training?</h2>
          <p className="la-cta-sub">Book a demo to see {s.title} and our full simulation library in action.</p>
          <div className="la-cta-btns">
            <Link href="/demo" className="la-btn-primary">
              <i className="fa-solid fa-calendar" /> Book a Demo
            </Link>
            <Link href="/simulation-library" className="la-btn-ghost">
              <i className="fa-solid fa-arrow-left" /> Back to Library
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}

export default function Page({ params }) {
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
      <Link href="/simulation-library" style={{ marginTop: '20px', display: 'inline-flex' }}>← Back to Library</Link>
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