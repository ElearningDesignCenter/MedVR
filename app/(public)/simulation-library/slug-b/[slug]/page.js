/**
 * Layout B — "Timeline / Overlay"
 * CSS class prefix: lb-
 * Import: simulation-detail-lb.css
 */
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import '@/styles/pages/simulation-detail-b.css';

const SKILL_ICONS = ['fa-stethoscope','fa-heart-pulse','fa-syringe','fa-kit-medical','fa-lungs','fa-brain','fa-bone','fa-microscope'];

function SimulationDetail({ s }) {
  const [openSkill, setOpenSkill] = useState(0);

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

  return (
    <div className="lb">

      {/* Hero with meta overlay at bottom */}
      <section className="lb-hero">
        {s.videoUrl ? <video className="lb-hero-media" src={s.videoUrl} autoPlay muted loop playsInline /> : s.image ? <img className="lb-hero-media" src={s.image} alt={s.title} /> : null}
        <div className="lb-hero-scrim" />
        <div className="lb-hero-body">
          <p className="lb-hero-cat">Clinical Simulation</p>
          <h1 className="lb-hero-title">{s.title}</h1>
        </div>

        {/* Meta overlay integrated into hero */}
        <div className="lb-meta-overlay">
          <div className="lb-meta-inner">
            {amenities.map((a,i) => (
              <div key={i} className="lb-amenity">
                {a.icon && <img src={a.icon} alt="" className="lb-amenity-icon" />}
                <div>
                  <div className="lb-amenity-label">{a.label}</div>
                  <div className="lb-amenity-value">{a.value}</div>
                </div>
              </div>
            ))}
            <div className="lb-pillars">
              {PILLARS.map(p => (
                <div key={p.label} className="lb-pillar">
                  <i className={`fa-solid ${p.icon}`} /><span>{p.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About: 3-column with number marker */}
      {(s.aboutCourse || s.objectives?.length > 0) && (
        <section className="lb-about">
          <div className="lb-inner">
            <div className="lb-about-3col">
              <div className="lb-about-num">01</div>
              <div>
                {s.aboutCourse && (
                  <>
                    <p className="lb-label">About This Course</p>
                    <h2 className="lb-heading">What you'll experience</h2>
                    {s.aboutCourse.split('\n\n').filter(p=>p.trim()).map((para,i) => <p key={i} className="lb-body">{para.trim()}</p>)}
                  </>
                )}
                {s.objectives?.length > 0 && (
                  <div className="lb-objectives">
                    <p className="lb-label">Learning Objectives</p>
                    <ul className="lb-objectives-list">
                      {s.objectives.map((obj,i) => <li key={i}><i className="fa-regular fa-circle-check" /><span>{obj}</span></li>)}
                    </ul>
                  </div>
                )}
                {s.references?.length > 0 && (
                  <div className="lb-references">
                    <p className="lb-ref-title">References</p>
                    <ul>{s.references.map((r,i) => <li key={i}>{r}</li>)}</ul>
                  </div>
                )}
              </div>
              {s.image && <div className="lb-about-img"><img src={s.image} alt={s.title} /></div>}
            </div>
          </div>
        </section>
      )}

      {/* Customize */}
      {hasCustomize && (
        <section className="lb-customize">
          <div className="lb-inner">
            <div className="lb-customize-grid">
              {s.customSectionImage && <div className="lb-customize-img"><img src={s.customSectionImage} alt="Customization" /></div>}
              <div>
                <p className="lb-label">Tailored to You</p>
                <h2 className="lb-heading">Customize Your Program</h2>
                {s.customizationDescription && <p className="lb-body">{s.customizationDescription}</p>}
                <ul className="lb-check-list">
                  {s.customizationOptions.map((opt,i) => <li key={i}><i className="fa-regular fa-circle-check" /><span>{opt}</span></li>)}
                </ul>
                <p className="lb-footnote">Additional customization options available.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      {hasFeatures && (
        <section className="lb-features">
          <div className="lb-inner">
            <div className="lb-features-grid">
              {s.tagBoxItems.map((f,i) => <div key={i} className="lb-feature-item">{f.image && <img src={f.image} alt={f.text} />}<span>{f.text}</span></div>)}
            </div>
          </div>
        </section>
      )}

      {/* Skills: accordion */}
      {hasCoreSkills && (
        <section className="lb-skills">
          <div className="lb-inner">
            <div className="lb-skills-header">
              <p className="lb-label">What you'll practice</p>
              <h2 className="lb-heading">Core Skills Training</h2>
            </div>
            <div className="lb-accordion">
              {s.coreSkills.map((skill,i) => (
                <div key={i} className={`lb-acc-item${openSkill===i?' open':''}`}>
                  <button className="lb-acc-trigger" onClick={() => setOpenSkill(openSkill===i ? -1 : i)}>
                    <div className="lb-acc-trigger-left">
                      <i className={`fa-solid ${SKILL_ICONS[i%SKILL_ICONS.length]} lb-acc-icon`} />
                      <span className="lb-acc-title">{skill.title}</span>
                    </div>
                    <i className="fa-solid fa-chevron-down lb-acc-chevron" />
                  </button>
                  <div className="lb-acc-body">
                    {skill.image && <div className="lb-acc-img"><img src={skill.image} alt={skill.title} /></div>}
                    <div className="lb-acc-text">
                      <p className="lb-acc-desc">{skill.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Training: text over full-bleed image */}
      {hasTraining && (
        <section className="lb-training">
          {s.trainingImage && <img className="lb-training-bg" src={s.trainingImage} alt="Training" />}
          <div className="lb-training-scrim" />
          <div className="lb-training-content">
            <p className="lb-label">How it works</p>
            <h2 className="lb-heading">Training</h2>
            {s.trainingDescription && <p className="lb-body">{s.trainingDescription}</p>}
            {s.trainingFeatures?.length > 0 && (
              <ul className="lb-arrow-list">
                {s.trainingFeatures.map((f,i) => <li key={i}><i className="fa-solid fa-circle-arrow-right" /><span>{f}</span></li>)}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Assessment: text over image, right-aligned */}
      {hasAssessment && (
        <section className="lb-assessment">
          {s.assessmentImage && <img className="lb-assessment-bg" src={s.assessmentImage} alt="Assessment" />}
          <div className="lb-assessment-scrim" />
          <div className="lb-assessment-content">
            <p className="lb-label">Measure progress</p>
            <h2 className="lb-heading">Assessment</h2>
            {s.assessmentDescription && <p className="lb-body">{s.assessmentDescription}</p>}
            {s.assessmentFeatures?.length > 0 && (
              <ul className="lb-arrow-list">
                {s.assessmentFeatures.map((f,i) => <li key={i}><i className="fa-solid fa-circle-arrow-right" /><span>{f}</span></li>)}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="lb-cta">
        <div className="lb-inner">
          <p className="lb-label" style={{justifyContent:'center',display:'flex'}}>Get started</p>
          <h2 className="lb-heading" style={{textAlign:'center'}}>Ready to transform clinical training?</h2>
          <p className="lb-cta-sub">Book a demo to see {s.title} and our full simulation library in action.</p>
          <div className="lb-cta-btns">
            <Link href="/demo" className="lb-btn-primary"><i className="fa-solid fa-calendar" /> Book a Demo</Link>
            <Link href="/simulation-library" className="lb-btn-ghost"><i className="fa-solid fa-arrow-left" /> Back to Library</Link>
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