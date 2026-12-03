import Link from 'next/link';
import VideoPlayer from './VideoPlayer';
import Testimonials from '@/components/home/Testimonials';
import Stats from '@/components/home/Stats';
import FaqAccordion from '@/components/for-universities/FaqAccordion';
import CtaBand from '@/components/ui/CtaBand';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import '@/styles/pages/ai-humans.css';

export const metadata = pageMetadata({
  title: 'AI-Humans | AI-Based Patient Assessment',
  description:
    "Create lifelike virtual patient encounters in minutes. MedVR Education's AI-Humans platform lets faculty build, publish, and assess no-code AI patient simulations across VR and web - with real-time debriefing.",
  path: '/ai-humans',
});

/* ─────────────────────────────────────────────────────────────
   DATA - updated per Website_Feedback_AI_Humans_.csv
   ───────────────────────────────────────────────────────────── */

const heroData = {
  eyebrow: 'AI-Powered Patient Simulation',
  headline: 'Create a Virtual Patient',
  headlineAccent: 'in Minutes.',
  description:
    "Complete a simple educator-friendly template, and MedVR Education generates an interactive virtual patient conversation aligned with your learning objectives.",
  primaryCta: { href: '/contact', label: 'Book a Demo', icon: 'fa-calendar' },
  secondaryCta: { href: '/simulation-library', label: 'Explore Library', icon: 'fa-book-open' },
  stats: [
    { value: 'Minutes', label: 'Create a complete virtual patient case' },
    { value: 'Guided Authoring', label: 'No programming or AI prompting required' },
    { value: 'Custom Assessments', label: 'Build rubrics, learning objectives, and feedback' },
    { value: 'Unlimited Practice', label: 'Learners engage in realistic patient conversations anytime' },
  ],
};

const problemsData = {
  label: 'Built for Modern Patient Assessment Training',
  items: [
    {
      icon: 'fa-user-plus',
      title: 'Expand Patient Interaction Opportunities',
      description:
        'Give learners access to realistic virtual patient encounters that reinforce clinical reasoning, communication, and assessment skills beyond scheduled clinical experiences.',
    },
    {
      icon: 'fa-clock',
      title: 'Support Faculty Efficiency',
      description:
        'Create and deploy virtual patient cases in minutes, allowing educators to provide more high-quality practice without increasing administrative workload.',
    },
    {
      icon: 'fa-chart-bar',
      title: 'Deliver Consistent Feedback',
      description:
        'Standardized assessments, customizable rubrics, and AI-assisted feedback help provide every learner with meaningful, objective performance insights.',
    },
    {
      icon: 'fa-globe',
      title: 'Practice Anytime, Anywhere',
      description:
        'Learners can engage with virtual patients whenever they need additional practice, preparing for clinical rotations, simulations, and competency assessments at their own pace.',
    },
  ],
  closingLine:
    'MedVR Education empowers educators to expand patient assessment training with scalable, flexible virtual patient experiences that complement existing curriculum.',
};

const avatarFeature = {
  label: 'Expressive AI Avatars',
  headline: 'Realistic Virtual Patients That Enhance Learning',
  description:
    "MedVR Education's AI-Humans create natural, engaging patient conversations that help learners develop communication, clinical reasoning, and patient assessment skills. Responsive avatars react to the learner's questions and clinical decisions, creating authentic interactions that build confidence through practice.",
  features: [
    'Real-time conversations that adapt to learner responses and clinical decisions',
    'Natural facial expressions, lip-sync, and conversational pacing for immersive interactions',
    'Diverse virtual patients representing a wide range of backgrounds and clinical presentations',
    'Customizable patient cases designed to align with your learning objectives and curriculum',
  ],
  link: { href: '/contact', label: 'See avatars in action' },
  icon: 'fa-face-smile', badge: 'Latest avatar tech',
  img: '/assets/medvr/uploads/2024-09-Expression-Avatar.webp',
  imgAlt: 'AI avatar with expressive facial emotions',
};

const voiceFeature = {
  label: 'AI Voice Engine',
  headline: "Natural AI Voices for Realistic Patient Interactions",
  description:
    "MedVR Education's AI-Humans use natural-sounding AI voices to create realistic patient interactions that strengthen communication, clinical reasoning, and interpersonal skills. Voices respond fluidly throughout each conversation, helping learners practice patient-centered communication in a wide range of clinical scenarios.",
  features: [
    'Natural speech with realistic pacing, tone, and conversational flow',
    'Voices that reflect the context and emotion of each patient interaction',
    'Supports challenging conversations, routine assessments, and high-acuity encounters',
    'Creates immersive communication experiences that reinforce empathy and clinical decision-making',
  ],
  link: { href: '/contact', label: 'Hear the difference' },
  icon: 'fa-waveform-lines', badge: 'AI-generated live',
  img: '/assets/medvr/uploads/2024-09-AI-voice-thumb2.webp',
  imgAlt: 'AI voice engine for realistic patient simulation',
};

const multilingualFeature = {
  label: 'Multilingual Learning',
  headline: 'One Platform. Multiple Languages.',
  description:
    "Expand access to high-quality patient communication training with multilingual virtual patient interactions. MedVR Education's AI-Humans allows learners to engage with the same patient cases in their preferred language, supporting diverse learner populations and global education programs.",
  features: [
    'Multilingual virtual patient conversations',
    'Consistent learning objectives and assessment criteria across supported languages',
    'Supports diverse cohorts, international programs, and multilingual learners',
    'Additional languages available upon request',
  ],
  link: { href: '/contact', label: 'Request a Language' },
  icon: 'fa-language', badge: 'Global-ready',
  img: '/assets/medvr/uploads/2024-11-AI-humans-multilingual.webp',
  imgAlt: 'AI-Humans multilingual patient simulation',
};

const assessmentData = {
  label: 'AI-Powered Assessment and Feedback',
  headline: 'Objective Evaluation That Reinforces Learning',
  description:
    "MedVR Education's AI-Humans evaluates learner interactions against educator-defined rubrics, providing immediate scoring and personalized feedback at the end of each encounter. Learners receive clear guidance on their performance, while educators gain consistent, objective insights that support assessment, remediation, and competency development.",
  features: [
    'Rubric-based evaluation aligned with your learning objectives',
    'Immediate scores and personalized feedback following every patient encounter',
    'Assess clinical reasoning, communication, professionalism, and other custom competencies',
    'Standardized evaluations that support learner growth and educator decision-making',
  ],
  link: { href: '/contact', label: 'See a sample report' },
  sampleReport: {
    scenario: 'Chest Discomfort with Activity - Male, 58',
    overallScore: '87% - Proficient',
    scores: [
      { name: 'Clinical Reasoning', percent: 92, value: 9.2, color: 'green' },
      { name: 'History Taking', percent: 88, value: 8.8, color: 'green' },
      { name: 'Communication', percent: 80, value: 8.0, color: 'blue' },
      { name: 'Safety Awareness', percent: 74, value: 7.4, color: 'amber' },
    ],
    aiFeedback:
      "Strong clinical questioning around cardiac risk factors. Consider probing medication adherence earlier in the encounter and following up on the patient's exertion threshold before concluding the history.",
  },
};

const authoringData = {
  label: 'No-Code Authoring Platform',
  headline: 'Build Any Patient Case in 10 Minutes',
  description:
    "Subject-matter experts - not developers - build AI-Humans cases using MedVR ED's web-based authoring tool. Define the patient backstory, train the AI on expected responses, set rubric criteria, and publish directly to VR or web.",
  steps: [
    {
      number: '01', icon: 'fa-user-pen',
      title: 'Define the Patient',
      description: 'Enter chief complaint, history, demographics, and emotional disposition. The AI learns the character from your inputs.',
    },
    {
      number: '02', icon: 'fa-sliders',
      title: 'Set the Rubric',
      description: 'Choose which clinical competencies to assess - history-taking, communication, safety, diagnostic reasoning - and weight them.',
    },
    {
      number: '03', icon: 'fa-rocket',
      title: 'Deploy Across Learning Environments',
      description: 'Publish virtual patient scenarios for browser-based learning, with optional deployment to VR through MedVR Education. LMS integration is available to support your existing educational workflows.',
    },
  ],
  footnote: 'Average faculty case creation time: under 10 minutes. No IT team required.',
};

const platformFeaturesData = {
  label: 'Platform Capabilities',
  headline: 'Everything Educators Need to Create, Assess, and Scale',
  items: [
    { icon: 'fa-book-open', name: 'Extensive Case Library', desc: 'Access a growing library of ready-to-use virtual patient cases and create custom cases for your program.' },
    { icon: 'fa-vr-cardboard', name: 'VR + Web', desc: 'Same case, any device - Meta Quest, desktop browser, or mobile.' },
    { icon: 'fa-microphone-lines', name: 'Realistic AI Voices', desc: 'Context-aware voices generated live - not pre-recorded clips.' },
    { icon: 'fa-face-grin-tears', name: 'Natural Expressions', desc: 'Adaptive facial animation responds to conversational dynamics.' },
    { icon: 'fa-code-branch', name: 'No-Code Authoring', desc: 'Faculty build cases in a visual web interface - zero coding.' },
    { icon: 'fa-clipboard-list', name: 'Custom Rubrics', desc: "Map criteria to your program's specific competencies." },
    { icon: 'fa-scroll', name: 'Conversation Logs', desc: 'Full transcript of every learner encounter for instructor review.' },
    { icon: 'fa-graduation-cap', name: 'LMS Compatible', desc: 'Supports SCORM and xAPI to integrate with your existing LMS workflows.' },
  ],
};

const casesData = {
  label: 'Ready-Made Case Library',
  headline: '40+ AI Patient Cases. Ready on Day One.',
  description:
    'MedVR Education ships a growing library of pre-built AI-Humans cases across specialties - so programs can assign practice immediately while faculty build their own custom encounters.',
  categories: [
    { icon: 'fa-heart-pulse', name: 'Cardiology', count: '6 cases' },
    { icon: 'fa-brain', name: 'Mental Health', count: '9 cases' },
    { icon: 'fa-lungs', name: 'Respiratory', count: '4 cases' },
    { icon: 'fa-child', name: 'Pediatrics', count: '5 cases' },
    { icon: 'fa-person-pregnant', name: 'Perinatal', count: '3 cases' },
    { icon: 'fa-bone', name: 'Musculoskeletal', count: '4 cases' },
    { icon: 'fa-stomach', name: 'Gastrointestinal', count: '4 cases' },
    { icon: 'fa-eye', name: 'Neurological', count: '5 cases' },
  ],
};

// NOTE: Testimonials / Stats section removed per feedback -
// "This is already in the For Universities/Hospitals sections. We don't need it here"

const faqData = {
  label: 'Common Questions',
  headline: 'What Programs Ask Before Getting Started',
  items: [
    {
      q: 'Do we need VR headsets to use AI-Humans?',
      a: 'No. Every AI-Humans case runs in a standard web browser. VR adds immersion, but learners can complete the full encounter from any desktop or mobile device.',
    },
    {
      q: 'How long does it take to build a patient case?',
      a: "Most faculty create their first case in under 10 minutes. No coding needed - you define the patient's history and the AI does the rest.",
    },
    {
      q: 'Can we customize the assessment rubrics?',
      a: 'Yes. Every case has a fully configurable rubric. You can weight clinical reasoning, communication, safety, and any custom competency.',
    },
    {
      q: 'Does AI-Humans integrate with our LMS?',
      a: "Yes. MedVR Education's AI-Humans supports SCORM and can integrate with learning management systems using xAPI. This allows learner activity and completion data to be incorporated into your existing educational workflows.",
    },
    // "Is the AI trained on real medical content?" - REMOVED per feedback
    {
      q: 'What languages are supported?',
      a: 'Currently English, Spanish, French, German, Russian, and Mandarin. More languages are added regularly - contact us to request one.',
    },
  ],
};

/* ─────────────────────────────────────────────────────────────
   HERO
   ───────────────────────────────────────────────────────────── */
function Hero() {
  return (
    <section className="aih-hero">
      <div className="aih-hero-bg" aria-hidden="true" />
      <div className="aih-hero-inner">
        <div>
          <p className="aih-eyebrow">{heroData.eyebrow}</p>
          <h1 className="aih-h1">
            {heroData.headline}<br />
            <strong>{heroData.headlineAccent}</strong>
          </h1>
          <p className="aih-desc">{heroData.description}</p>
          <div className="aih-ctas">
            <Link href={heroData.primaryCta.href} className="btn btn-blue">
              <i className={`fa-solid ${heroData.primaryCta.icon}`} /> {heroData.primaryCta.label}
            </Link>
            <Link href={heroData.secondaryCta.href} className="btn btn-outline-w">
              <i className={`fa-solid ${heroData.secondaryCta.icon}`} /> {heroData.secondaryCta.label}
            </Link>
          </div>
        </div>

        <div className="outcomes-card reveal from-r">
          <div className="oc-title">
            <i className="fa-solid fa-chart-bar" style={{ color: 'var(--teal-400)' }} />
            AI-Humans at a Glance
          </div>
          <div className="oc-grid">
            {heroData.stats.map((s, i) => (
              <div className="oc-item" key={i}>
                <div className="oc-num">{s.value}</div>
                <div className="oc-lbl">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   PROBLEM STRIP - blue-lt
   ───────────────────────────────────────────────────────────── */
function ProblemStrip() {
  return (
    <section className="aih-problem-strip">
      <div className="inner">
        <div className="sec-header center reveal">
          <span className="sec-label">{problemsData.label}</span>
        </div>
        <div className="aih-problem-grid">
          {problemsData.items.map((item, i) => (
            <div className="problem-card reveal" key={i} style={{ transitionDelay: `${i * 0.08}s` }}>
              <div className="problem-head">
                <div className="problem-icon">
                  <i className={`fa-solid ${item.icon}`} />
                </div>
                <h3>{item.title}</h3>
              </div>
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
   AVATAR FEATURE - dark navy
   ───────────────────────────────────────────────────────────── */
function AvatarFeature() {
  const f = avatarFeature;
  return (
    <section className="aih-feature-dark">
      <div className="inner">
        <div className="two-col">
          <div className="ft reveal from-l">
            <span className="sec-label">{f.label}</span>
            <h2>{f.headline}</h2>
            <p>{f.description}</p>
            <ul className="check-list">
              {f.features.map((item, i) => (
                <li key={i}><i className="fa-solid fa-circle-check" /> {item}</li>
              ))}
            </ul>
            <Link href={f.link.href} className="link-more">{f.link.label} <i className="fa-solid fa-arrow-right" /></Link>
          </div>
          <div className="reveal from-r">
            <div className="aih-feat-panel" style={{ position: 'relative' }}>
              <div className="aih-feat-panel-head">
                <i className={`fa-solid ${f.icon}`} /> {f.badge}
              </div>
              <VideoPlayer
                src="https://player.vimeo.com/video/1006484547?autoplay=1"
                img={f.img}
                imgAlt={f.imgAlt}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   VOICE FEATURE - white
   ───────────────────────────────────────────────────────────── */
function VoiceFeature() {
  const f = voiceFeature;
  return (
    <section className="section">
      <div className="inner">
        <div className="two-col flip">
          <div className="ft reveal from-r">
            <span className="sec-label">{f.label}</span>
            <h2>{f.headline}</h2>
            <p>{f.description}</p>
            <ul className="check-list">
              {f.features.map((item, i) => (
                <li key={i}><i className="fa-solid fa-circle-check" /> {item}</li>
              ))}
            </ul>
            <Link href={f.link.href} className="link-more">{f.link.label} <i className="fa-solid fa-arrow-right" /></Link>
          </div>
          <div className="reveal from-l">
            <div className="aih-feat-panel light" style={{ position: 'relative' }}>
              <div className="aih-feat-panel-head">
                <i className={`fa-solid ${f.icon}`} style={{ color: 'var(--blue)' }} /> {f.badge}
              </div>
              <VideoPlayer
                src="https://player.vimeo.com/video/1006496300?autoplay=1"
                img={f.img}
                imgAlt={f.imgAlt}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
/* ─────────────────────────────────────────────────────────────
   MULTILINGUAL FEATURE - blue-lt
   ───────────────────────────────────────────────────────────── */
function MultilingualFeature() {
  const f = multilingualFeature;
  return (
    <section className="section aih-section-bluelt">
      <div className="inner">
        <div className="two-col">
          <div className="ft reveal from-l">
            <span className="sec-label">{f.label}</span>
            <h2>{f.headline}</h2>
            <p>{f.description}</p>
            <ul className="check-list">
              {f.features.map((item, i) => (
                <li key={i}><i className="fa-solid fa-circle-check" /> {item}</li>
              ))}
            </ul>
            <Link href={f.link.href} className="link-more">{f.link.label} <i className="fa-solid fa-arrow-right" /></Link>
          </div>
          <div className="reveal from-r">
            <div className="aih-feat-panel light" style={{ position: 'relative' }}>
              <div className="aih-feat-panel-head">
                <i className={`fa-solid ${f.icon}`} style={{ color: 'var(--blue)' }} /> {f.badge}
              </div>
              <VideoPlayer
                src="https://player.vimeo.com/video/1034472129?autoplay=1"
                img={f.img}
                imgAlt={f.imgAlt}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
/* ─────────────────────────────────────────────────────────────
   ASSESSMENT - white + vis-panel
   ───────────────────────────────────────────────────────────── */
function Assessment() {
  const report = assessmentData.sampleReport;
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
                <li key={i}><i className="fa-solid fa-circle-check" /> {f}</li>
              ))}
            </ul>
            <Link href={assessmentData.link.href} className="link-more">
              {assessmentData.link.label} <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>
          <div className="reveal from-l">
  <img src="/assets/medvr/uploads/2024-09-WEB_VR.webp" alt="AI-Humans assessment report" loading="lazy" className="aih-feat-img" />
</div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   AUTHORING STEPS - dark navy
   ───────────────────────────────────────────────────────────── */
function Authoring() {
  return (
    <section className="aih-authoring-section">
      <div className="inner">
        <div className="sec-header center reveal">
          <span className="sec-label">{authoringData.label}</span>
          <h2 className="sec-h2">{authoringData.headline}</h2>
          <p className="aih-authoring-sub">{authoringData.description}</p>
        </div>
        <div className="aih-steps-grid">
          {authoringData.steps.map((step, i) => (
            <div className="aih-step-card reveal" key={i} style={{ transitionDelay: `${i * 0.1}s` }}>
              <div className="aih-step-num">STEP {step.number}</div>
              <div className="aih-step-icon">
                <i className={`fa-solid ${step.icon}`} />
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
        <div className="aih-step-footnote reveal">
          <i className="fa-solid fa-circle-check" /> {authoringData.footnote}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   PLATFORM FEATURES - navy bg, fully self-contained cards
   Uses .aih-cap-* classes exclusively - zero dependency on
   shared integ-* classes that could be overridden elsewhere.
   ───────────────────────────────────────────────────────────── */
function PlatformFeatures() {
  return (
    <section className="aih-platform-section">
      <div className="inner">
        <div className="sec-header center reveal">
          <span className="sec-label">{platformFeaturesData.label}</span>
          <h2 className="sec-h2">{platformFeaturesData.headline}</h2>
        </div>
        <div className="aih-cap-grid">
          {platformFeaturesData.items.map((item, i) => (
            <div className="aih-cap-card reveal" key={i} style={{ transitionDelay: `${i * 0.07}s` }}>
              <div className="aih-cap-icon">
                <i className={`fa-solid ${item.icon}`} />
              </div>
              <div className="aih-cap-name">{item.name}</div>
              <div className="aih-cap-desc">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   CASE LIBRARY - gray-50
   ───────────────────────────────────────────────────────────── */
function CaseLibrary() {
  return (
    <section className="section bg-g">
      <div className="inner">
        <div className="sec-header center reveal">
          <span className="sec-label">{casesData.label}</span>
          <h2 className="sec-h2">{casesData.headline}</h2>
          <p className="sec-desc">{casesData.description}</p>
        </div>
        {/* <div className="aih-cases-grid">
          {casesData.categories.map((cat, i) => (
            <div className="aih-case-card reveal" key={i} style={{ transitionDelay: `${i * 0.06}s` }}>
              <div className="aih-case-icon">
                <i className={`fa-solid ${cat.icon}`} />
              </div>
              <div className="aih-case-name">{cat.name}</div>
              <span className="aih-case-count">
                <i className="fa-solid fa-check" style={{ fontSize: '9px' }} /> {cat.count}
              </span>
            </div>
          ))}
        </div> */}
        <div style={{ textAlign: 'center', marginTop: '32px' }}>
          <Link href="/simulation-library" className="btn btn-blue">
            <i className="fa-solid fa-book-open" /> Browse Full Library
          </Link>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="section aih-faq-section">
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
export default function AiHumansPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'AI-Humans', path: '/ai-humans' },
      ])} />
      <Hero />
      <ProblemStrip />
      <AvatarFeature />
      <VoiceFeature />
      <MultilingualFeature />
      <Assessment />
      <Authoring />
      <PlatformFeatures />
      <CaseLibrary />
      <Faq />
      <CtaBand />
    </>
  );
}