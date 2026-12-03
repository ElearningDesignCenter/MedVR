// app/the-medvr-education-platform/page.js
import Image from 'next/image';
import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import '@/styles/pages/xr-platform.css';

export const metadata = pageMetadata({
  title: 'MedVR Education XR Platform | Manage XR Healthcare Training',
  description:
    'Globally manage XR programs in one step. Select, manage, deploy, debrief, and integrate - all from one platform.',
  path: '/xr-platform',
  image: '/images/xr-platform/medVR-library.webp',
});

const HOW_IT_WORKS = [
  {
    icon: '/assets/medvr/uploads/2023-08-select-64.webp',
    title: 'Select',
    body: 'From a range of options, select the XR program best suited to your organization.',
  },
  {
    icon: '/assets/medvr/uploads/2023-08-manage.webp',
    title: 'Manage',
    body: 'Manage and modify content permissions to specific users, groups and organizations.',
  },
  {
    icon: '/assets/medvr/uploads/2023-08-deploy.webp',
    title: 'Deploy',
    body: 'Remotely and wirelessly deploy XR content globally to any headset.',
  },
  {
    icon: '/assets/medvr/uploads/2023-08-debriefing.webp',
    title: 'Debriefing',
    body: 'View and analyze training performance data at a deeper level.',
  },
  {
    icon: '/assets/medvr/uploads/2023-08-integration.webp',
    title: 'Integrate',
    body: 'Integrate data with any LMS using our API.',
  },
];

const FEATURES = [
  {
    icon: '/assets/medvr/uploads/2023-08-manage.webp',
    title: 'User Management',
    bullets: [
      'Easily manage and report rollups by assigning users to organization units',
      'Use emails or unique usernames',
      'Add External Id to map users back to LMS or corporate user registry',
      'Create role-based permissions for students, training manager, admin',
    ],
  },
  {
    icon: '/assets/medvr/uploads/2023-08-content-management.webp',
    title: 'Content Management',
    bullets: [
      'Over-the-air delivery of training content to headset',
      'No sideloading or content juggling',
      'Curated content for specific user access',
      'Monitor progress and skill development by assigning courses and due dates',
    ],
  },
  {
    icon: '/assets/medvr/uploads/2023-08-platform-login.webp',
    title: 'Platform Login Options',
    bullets: [
      'Login with MedVR Education credentials',
      'Authenticate using OAuth 2.0',
      'IDP integration',
    ],
  },
  {
    icon: '/assets/medvr/uploads/2023-08-analytics-and-reporting.webp',
    title: 'Analytics Reporting',
    bullets: [
      'User and Module Based Reporting',
      'In-depth session debriefing',
      'AI-based conversation log review',
      'Active user statistics',
      'Advanced reporting',
    ],
  },
  {
    icon: '/assets/medvr/uploads/2023-08-API-integration.webp',
    title: 'API Integration',
    bullets: [
      'Integrate with LMS',
      'Custom API integration',
      'xAPI/TinCan connection',
      'LTI integration',
      'User data synchronization',
    ],
  },
];

const BENEFITS = [
  { label: 'Reduced Turnaround Time', icon: '⚡' },
  { label: 'Increased Learner Engagement', icon: '📈' },
  { label: 'Minimized Training Time', icon: '⏱️' },
  { label: 'Increased ROI', icon: '💰' },
  { label: 'Reduced Training Cost', icon: '💡' },
];

// Platform screenshot sections - pulled from the 4 uploaded screenshots
// REPLACE the entire DEEP_DIVES array
const DEEP_DIVES = [
  {
    eyebrow: 'Login Activity',
    title: 'Complete Session Tracking & Login Activity',
    body: 'Monitor every learner session across your organization. Filter by date range and department, see real-time login status, track which modules were accessed, and export detailed reports - all from one centralized dashboard.',
    bullets: [
      'Date-range filtering with department segmentation',
      'Real-time login status per session',
      'Module-level tracking per user',
      'Paginated results across thousands of sessions',
    ],
    image: '/images/xr-platform/login-activity.png',
    screenshotAlt: 'Login Activity dashboard showing 6,359 sessions recorded',
    accent: 'blue',
  },
  {
    eyebrow: 'Debriefing',
    title: 'In-Depth Session Debriefing',
    body: 'After every simulation, get a structured debrief with correct steps, missed steps, scores, and participant breakdown. Export to PDF for documentation, accreditation, or clinical competency records.',
    bullets: [
      'Correct vs. incorrect step breakdown with timestamps',
      'Individual performance data in multiplayer sessions',
      'Score displayed as percentage with step count',
      'PDF export for competency documentation',
    ],
    image: '/images/xr-platform/debriefing.png',
    screenshotAlt: 'Debriefing screen showing ST Elevation scenario with 90% score',
    accent: 'green',
    flip: true,
  },
  {
    eyebrow: 'Patient Assessment',
    title: 'Detailed AI Conversation Logs',
    body: 'Every interaction between learners and AI virtual patients is captured in a structured conversation log. Review questions asked, patient responses, and individual contribution in group sessions.',
    bullets: [
      'Full Q&A transcript with timestamps',
      'Per-learner conversation breakdown in multiplayer',
      'Analysis of diagnostic question quality',
      'Integrated directly into the debriefing report',
    ],
    image: '/images/xr-platform/patient-assessment.png',
    screenshotAlt: 'Patient Assessment conversation log showing learner-patient dialogue',
    accent: 'blue',
  },
  {
    eyebrow: 'Platform Access',
    title: 'Sign In from Any Headset, Anywhere in the World',
    body: 'Learners and administrators access the platform directly from a VR headset or browser. No sideloading, no IT setup - just credentials and an internet connection.',
    bullets: [
      'Login with MedVR Education credentials or SSO',
      'OAuth 2.0 and IDP integration',
      'Works on Meta Quest, Vive, PC, and browser',
      'Account lockout protection after failed attempts',
    ],
    image: '/images/xr-platform/platform-login.png',
    screenshotAlt: 'MedVR Education platform login screen with SSO option',
    accent: 'green',
    flip: true,
  },
];

export default function XRPlatformPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'XR Platform', path: '/xr-platform' },
      ])} />
      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="xp-hero">
        <div className="xp-hero-img-wrap">
          <Image
            src="/assets/medvr/uploads/2023-08-XR-platform-banner.webp"
            alt="Learner practicing VR nursing skills on the MedVR Education XR Platform"
            fill
            priority
            className="xp-hero-img"
            sizes="100vw"
          />
          <div className="xp-hero-overlay" />
        </div>
        <div className="xp-hero-inner">
          <div className="xp-hero-eyebrow">XR Platform</div>
          <h1 className="xp-hero-title">
            Globally Manage XR Programs<br />
            <em>in One Step</em>
          </h1>
          <p className="xp-hero-sub">
            Select, manage, deploy, debrief, and integrate - MedVR Education's end-to-end
            XR training platform gives your organization complete control over every learner,
            every headset, every session.
          </p>
          <div className="xp-hero-ctas">
            <Link href="/partner-with-us#partner-form" className="btn btn-blue">
              Get a Demo →
            </Link>
            <a href="https://platform.medvr.education/signin" className="xp-cta-secondary" target="_blank" rel="noopener noreferrer">
              Login to Platform →
            </a>
          </div>
        </div>
      </section>

      {/* ── How it works: 5-step strip ────────────────────── */}
      <section className="xp-steps-section">
        <div className="xp-steps-inner">
          <div className="xp-section-header">
            <div className="xp-eyebrow">End-to-End Workflow</div>
            <h2 className="xp-section-title">With MedVR Education's XR Platform, you can:</h2>
          </div>
          <div className="xp-steps-grid">
            {HOW_IT_WORKS.map((step, i) => (
              <div className="xp-step-card" key={step.title}>
                <div className="xp-step-num">{String(i + 1).padStart(2, '0')}</div>
                <div className="xp-step-icon-wrap">
                  <Image src={step.icon} alt={step.title} width={56} height={56} className="xp-step-icon" />
                </div>
                <h3 className="xp-step-title">{step.title}</h3>
                <p className="xp-step-body">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Process diagram ───────────────────────────────── */}
      <section className="xp-process">
        <div className="xp-process-inner">
          <div className="xp-section-header">
            <div className="xp-eyebrow xp-eyebrow--light">How It Works</div>
            <h2 className="xp-section-title xp-section-title--light">The XR Training Process</h2>
          </div>
          <div className="xp-process-img-wrap">
            <Image
              src="/assets/medvr/uploads/2023-08-XR-Process.webp"
              alt="XR Training Process diagram"
              fill
              className="xp-process-img"
              sizes="(max-width: 900px) 100vw, 900px"
            />
          </div>
        </div>
      </section>

      {/* ── Features grid ─────────────────────────────────── */}
      <section className="xp-features">
        <div className="xp-features-inner">
          <div className="xp-section-header">
            <div className="xp-eyebrow">Platform Capabilities</div>
            <h2 className="xp-section-title">What You Get from the MedVR Education XR Platform</h2>
          </div>
          <div className="xp-features-grid">
            {FEATURES.map((f) => (
              <div className="xp-feature-card" key={f.title}>
                <div className="xp-feature-icon-wrap">
                  <Image src={f.icon} alt={f.title} width={48} height={48} className="xp-feature-icon" />
                </div>
                <h3 className="xp-feature-title">{f.title}</h3>
                <ul className="xp-feature-bullets">
                  {f.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Deep-dive sections with platform screenshots ───── */}
      {DEEP_DIVES.map((section, i) => (
        <section key={section.title} className={`xp-deep ${section.flip ? 'xp-deep--flip' : ''} ${i % 2 === 0 ? 'xp-deep--white' : 'xp-deep--gray'}`}>
          <div className="xp-deep-inner">
            <div className="xp-deep-text">
              <div className={`xp-eyebrow ${section.accent === 'green' ? 'xp-eyebrow--green' : ''}`}>{section.eyebrow}</div>
              <h2 className="xp-deep-title">{section.title}</h2>
              <p className="xp-deep-body">{section.body}</p>
              <ul className="xp-deep-bullets">
                {section.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </div>
            <div className="xp-deep-img-wrap">
              <Image
                src={section.image}
                alt={section.screenshotAlt}
                fill
                className="xp-deep-img"
              />
            </div>
          </div>
        </section>
      ))}

      {/* ── Library section ───────────────────────────────── */}
      <section className="xp-library">
        <div className="xp-library-inner">
          <div className="xp-library-text">
            <div className="xp-eyebrow">Content Library</div>
            <h2 className="xp-deep-title">Access a Vast Range of XR Training Content</h2>
            <p className="xp-deep-body">
              Welcome to MedVR Education! We're at the forefront of creating the biggest library
              for healthcare XR simulation training. Dive into a wide range of XR training content
              covering all aspects of healthcare - from emergency scenarios to critical care and
              essential medical skills.
            </p>
            <p className="xp-deep-body">
              Our library is always growing and evolving, reflecting our dedication to keeping up
              with the latest in medical education. You have the freedom to pick and choose the
              solutions that best match what you're looking for.
            </p>
            <Link href="/simulation-library" className="xp-cta-primary xp-cta-primary--navy">
              Explore the Library →
            </Link>
          </div>
          <div className="xp-library-img-wrap">
            <Image
              src="/assets/medvr/uploads/2023-08-medVR-library.webp"
              alt="MedVR Education XR simulation library"
              fill
              className="xp-deep-img"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      {/* ── Manage unlimited programs ──────────────────────── */}
      <section className="xp-deep xp-deep--flip xp-deep--gray">
        <div className="xp-deep-inner">
          <div className="xp-deep-text">
            <div className="xp-eyebrow">Program Management</div>
            <h2 className="xp-deep-title">Manage Unlimited Programs with One Platform</h2>
            <p className="xp-deep-body">
              Step into the future of training management with our cutting-edge XR platform.
              Crafted to elevate organizational training endeavors, this platform boasts an
              intuitive interface coupled with advanced functionalities, empowering you to
              seamlessly conceive, tailor, and launch an extensive array of training programs -
              all united within a singular, centralized hub.
            </p>
            <p className="xp-deep-body">
              Be it the immersive realms of virtual reality (VR), the enriching overlays of
              augmented reality (AR), or the dynamic fusion of mixed reality (MR) content,
              our platform stands ready to embrace diverse XR technologies.
            </p>
          </div>
          <div className="xp-deep-img-wrap">
            <Image
              src="/assets/medvr/uploads/2023-08-manage-program-v2.webp"
              alt="Manage unlimited XR training programs"
              fill
              className="xp-deep-img"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      {/* ── OTA Deploy ────────────────────────────────────── */}
      <section className="xp-deep xp-deep--white">
        <div className="xp-deep-inner">
          <div className="xp-deep-text">
            <div className="xp-eyebrow">Remote Deployment</div>
            <h2 className="xp-deep-title">Deploy Content Remotely to Any Headset Around the World</h2>
            <p className="xp-deep-body">
              The wireless feature of MedVR Education's content enables users to access training
              content from any part of the world by simply logging in to the platform from a
              headset. With no sideloading hassle, all that users require are a headset, login
              credentials and an internet connection.
            </p>
            <p className="xp-deep-body">
              Our over-the-air (OTA) deployment system ensures that you're always equipped with
              the latest version of our training content - no manual downloads, no version drift.
            </p>
          </div>
          <div className="xp-deep-img-wrap">
            <Image
              src="/assets/medvr/uploads/2023-08-Deploy-remotely-v2.webp"
              alt="Remote OTA headset deployment"
              fill
              className="xp-deep-img"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      {/* ── LMS Integration ───────────────────────────────── */}
      <section className="xp-deep xp-deep--flip xp-deep--gray">
        <div className="xp-deep-inner">
          <div className="xp-deep-text">
            <div className="xp-eyebrow">LMS Integration</div>
            <h2 className="xp-deep-title">MedVR Education's API Allows LMS Integration of All Programs</h2>
            <p className="xp-deep-body">
              Recognizing the significance of a holistic perspective on your organization's
              training endeavors, MedVR Education offers a robust API that seamlessly integrates
              with your current Learning Management System (LMS), combining all training data
              originating from the MedVR Education platform.
            </p>
            <ul className="xp-deep-bullets">
              <li>Integrate with any LMS</li>
              <li>xAPI/TinCan and LTI connection</li>
              <li>Custom API integration</li>
              <li>User data synchronization</li>
            </ul>
          </div>
          <div className="xp-deep-img-wrap">
            <Image
              src="/assets/medvr/uploads/2023-08-LMS-integration-v2.webp"
              alt="LMS Integration with MedVR Education API"
              fill
              className="xp-deep-img"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      {/* ── Benefits strip ────────────────────────────────── */}
      <section className="xp-benefits">
        <div className="xp-benefits-inner">
          <div className="xp-section-header">
            <div className="xp-eyebrow xp-eyebrow--light">Why VR Training</div>
            <h2 className="xp-section-title xp-section-title--light">
              MedVR Education Allows Enterprises to Reap the Benefits of VR Training
            </h2>
          </div>
          <div className="xp-benefits-grid">
            {BENEFITS.map((b) => (
              <div className="xp-benefit-card" key={b.label}>
                <div className="xp-benefit-icon">{b.icon}</div>
                <div className="xp-benefit-label">{b.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ CTA ───────────────────────────────────────── */}
      <section className="xp-faq-cta">
        <div className="xp-faq-cta-inner">
          <h2 className="xp-faq-cta-title">Got any questions?</h2>
          <p className="xp-faq-cta-sub">Browse our frequently asked questions or contact us directly.</p>
          <div className="xp-faq-cta-btns">
            <Link href="/for-universities#faq" className="btn btn-blue">Frequently Asked Questions →</Link>
            <Link href="/partner-with-us#partner-form" className="btn btn-outline">Contact Us →</Link>
          </div>
        </div>
      </section>
    </>
  );
}