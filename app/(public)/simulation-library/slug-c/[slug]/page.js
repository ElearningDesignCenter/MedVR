/**
 * Layout C — "Card Editorial"
 * CSS class prefix: lc-
 * Import: simulation-detail-lc.css
 */
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import '@/styles/pages/simulation-detail-c.css';

function SimulationDetail({ s }) {
  const amenities = [
    s.simulationType && { icon:'https://medvr.education/wp-content/uploads/2023/08/Sim-type-40.png',     label:'Simulation Type',   value:s.simulationType },
    s.duration       && { icon:'https://medvr.education/wp-content/uploads/2023/08/Duration.png',        label:'Duration',          value:s.duration },
    s.ageGroup       && { icon:'https://medvr.education/wp-content/uploads/2023/08/Age-group.png',       label:'Patient Age Group', value:s.ageGroup },
    s.targetAudience && { icon:'https://medvr.education/wp-content/uploads/2023/08/Target-audience.png', label:'Target Audience',   value:s.targetAudience },
    ...(s.extraAmenities||[]).map(a=>({ icon:'https://medvr.education/wp-content/uploads/2023/11/exam40x40.png', label:a.title, value:a.value })),
  ].filter(Boolean);

  const PILLARS = [
    {label:'Train',icon:'fa-graduation-cap'},{label:'Perform',icon:'fa-person-running'},
    {label:'Assess',icon:'fa-clipboard-check'},{label:'Debrief',icon:'fa-comments'},
  ];

  const hasCustomize  = s.customizationOptions?.length > 0;
  const hasFeatures   = s.tagBoxItems?.length > 0;
  const hasCoreSkills = s.coreSkills?.length > 0;
  const hasTraining   = s.trainingDescription || s.trainingFeatures?.length > 0;
  const hasAssessment = s.assessmentDescription || s.assessmentFeatures?.length > 0;

  const skillCount = s.coreSkills?.length || 0;
  const skillDataCount = skillCount === 1 ? '1'
    : skillCount === 2 ? '2'
    : skillCount === 3 ? '3'
    : '4';

  return (
    <div className="lc">

      {/* Hero: 100vw cover, title bottom overlay */}
      <section className="lc-hero">
        {s.videoUrl
          ? <video className="lc-hero-media" src={s.videoUrl} autoPlay muted loop playsInline />
          : s.image
            ? <img className="lc-hero-media" src={s.image} alt={s.title} />
            : <div className="lc-hero-media" style={{background:'linear-gradient(135deg,#0F2D52,#1A6FA0)'}} />
        }
        <div className="lc-hero-scrim" />
        <div className="lc-hero-body">
          <p className="lc-hero-cat">Clinical Simulation</p>
          <h1 className="lc-hero-title">{s.title}</h1>
        </div>
      </section>

      {/* Floating meta card overlapping hero */}
      <div className="lc-meta-wrap">
        <div className="lc-meta-card">
          <div className="lc-amenities-row">
            {amenities.map((a,i) => (
              <div key={i} className="lc-amenity">
                {a.icon && <img src={a.icon} alt="" className="lc-amenity-icon" />}
                <div style={{minWidth:0}}>
                  <div className="lc-amenity-label">{a.label}</div>
                  <div className="lc-amenity-value">{a.value}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="lc-pillars-row">
            {PILLARS.map(p => (
              <div key={p.label} className="lc-pillar">
                <i className={`fa-solid ${p.icon}`} /><span>{p.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* About: 2/3 text + 1/3 objectives card */}
      {(s.aboutCourse || s.objectives?.length > 0) && (
        <section className="lc-about">
          <div className="lc-inner">
            <div className="lc-about-grid">
              <div>
                {s.aboutCourse && (
                  <>
                    <p className="lc-label">About This Course</p>
                    <h2 className="lc-heading">What you'll experience</h2>
                    {s.aboutCourse.split('\n\n').filter(p=>p.trim()).map((para,i) => <p key={i} className="lc-body">{para.trim()}</p>)}
                  </>
                )}
                {s.references?.length > 0 && (
                  <div className="lc-references">
                    <p className="lc-ref-title">References</p>
                    <ul>{s.references.map((r,i) => <li key={i}>{r}</li>)}</ul>
                  </div>
                )}
              </div>

              {/* Right: objectives card only */}
              {s.objectives?.length > 0 && (
                <div className="lc-objectives-card">
                  <div className="lc-objectives-card-header">
                    <p className="lc-label">Learning Objectives</p>
                    <p className="lc-objectives-card-title">What you'll learn</p>
                  </div>
                  <ul className="lc-objectives-list">
                    {s.objectives.map((obj,i) => (
                      <li key={i}><i className="fa-regular fa-circle-check" /><span>{obj}</span></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Cinematic image strip */}
          {s.image && (
            <div className="lc-image-strip">
              <img src={s.image} alt={s.title} />
            </div>
          )}
        </section>
      )}

      {/* Customize */}
      {hasCustomize && (
        <section className="lc-customize">
          <div className="lc-inner">
            <div className="lc-customize-grid">
              {s.customSectionImage && <div className="lc-customize-img"><img src={s.customSectionImage} alt="Customization" /></div>}
              <div>
                <p className="lc-label">Tailored to You</p>
                <h2 className="lc-heading">Customize Your Program</h2>
                {s.customizationDescription && <p className="lc-body">{s.customizationDescription}</p>}
                <ul className="lc-check-list">
                  {s.customizationOptions.map((opt,i) => <li key={i}><i className="fa-regular fa-circle-check" /><span>{opt}</span></li>)}
                </ul>
                <p className="lc-footnote">Additional customization options available.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      {hasFeatures && (
        <section className="lc-features">
          <div className="lc-inner">
            <div className="lc-features-grid">
              {s.tagBoxItems.map((f,i) => <div key={i} className="lc-feature-item">{f.image && <img src={f.image} alt={f.text} />}<span>{f.text}</span></div>)}
            </div>
          </div>
        </section>
      )}

      {/* Skills: 3-col card grid, all visible at once */}
      {hasCoreSkills && (
        <section className="lc-skills">
          <div className="lc-inner">
            <div className="lc-skills-header">
              <p className="lc-label">What you'll practice</p>
              <h2 className="lc-heading">Core Skills Training</h2>
            </div>
            <div className="lc-skills-grid" data-count={skillDataCount}>
              {s.coreSkills.map((skill,i) => (
                <div key={i} className="lc-skill-card">
                  {skill.image && <div className="lc-skill-card-img"><img src={skill.image} alt={skill.title} /></div>}
                  <div className="lc-skill-card-body">
                    <div className="lc-skill-card-title">{skill.title}</div>
                    <div className="lc-skill-card-desc">{skill.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Training: full-bleed alternating with large section number */}
      {hasTraining && (
        <section className="lc-training">
          <div className="lc-section-grid">
            <div className="lc-section-copy">
              <div className="lc-section-num">01</div>
              <div className="lc-section-copy-inner">
                <p className="lc-label">How it works</p>
                <h2 className="lc-heading">Training</h2>
                {s.trainingDescription && <p className="lc-body">{s.trainingDescription}</p>}
                {s.trainingFeatures?.length > 0 && (
                  <ul className="lc-arrow-list">
                    {s.trainingFeatures.map((f,i) => <li key={i}><i className="fa-solid fa-circle-arrow-right" /><span>{f}</span></li>)}
                  </ul>
                )}
              </div>
            </div>
            {s.trainingImage && <div className="lc-section-img"><img src={s.trainingImage} alt="Training" /></div>}
          </div>
        </section>
      )}

      {/* Assessment: image first, number 02 */}
      {hasAssessment && (
        <section className="lc-assessment">
          <div className="lc-section-grid">
            {s.assessmentImage && <div className="lc-section-img"><img src={s.assessmentImage} alt="Assessment" /></div>}
            <div className="lc-section-copy">
              <div className="lc-section-num">02</div>
              <div className="lc-section-copy-inner">
                <p className="lc-label">Measure progress</p>
                <h2 className="lc-heading">Assessment</h2>
                {s.assessmentDescription && <p className="lc-body">{s.assessmentDescription}</p>}
                {s.assessmentFeatures?.length > 0 && (
                  <ul className="lc-arrow-list">
                    {s.assessmentFeatures.map((f,i) => <li key={i}><i className="fa-solid fa-circle-arrow-right" /><span>{f}</span></li>)}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="lc-cta">
        <div className="lc-inner">
          <p className="lc-label" style={{justifyContent:'center',display:'flex'}}>Get started</p>
          <h2 className="lc-heading" style={{textAlign:'center'}}>Ready to transform clinical training?</h2>
          <p className="lc-cta-sub">Book a demo to see {s.title} and our full simulation library in action.</p>
          <div className="lc-cta-btns">
            <Link href="/demo" className="lc-btn-primary"><i className="fa-solid fa-calendar" /> Book a Demo</Link>
            <Link href="/simulation-library" className="lc-btn-ghost"><i className="fa-solid fa-arrow-left" /> Back to Library</Link>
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
      fetch(`/api/scenarios/by-slug?slug=${slug}`).then(r=>r.json())
        .then(data => { if (data.success && data.scenario) setScenario(data.scenario); else setNotFound(true); })
        .catch(() => setNotFound(true));
    });
  }, [params]);
  if (notFound) return <div style={{textAlign:'center',padding:'80px 24px'}}><h1>Scenario not found</h1><Link href="/simulation-library">← Back</Link></div>;
  if (!scenario) return <div style={{textAlign:'center',padding:'80px 24px',color:'#6b7280'}}><i className="fa-solid fa-spinner fa-spin" style={{fontSize:'32px',display:'block',marginBottom:'12px'}} />Loading…</div>;
  return <SimulationDetail s={scenario} />;
}