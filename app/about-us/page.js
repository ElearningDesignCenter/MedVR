// app/about-us/page.js
import Image from 'next/image';
import Link from 'next/link';
import TeamGrid from '@/components/about/TeamGrid';
import { getTeamCollection } from '@/lib/mongodb/collections';
import { beliefs } from '@/data/about';
import '@/styles/pages/about.css';

export const revalidate = 60;

export const metadata = {
  title: 'About MedVR Education | VR Healthcare Innovators',
  description: 'About MedVR Education and its team. Know about our shared beliefs.',
};

export default async function AboutPage() {
  // Fetch active team members from MongoDB sorted by order
  const collection   = await getTeamCollection();
  const teamMembers  = await collection
    .find({ active: { $ne: false } })
    .sort({ order: 1 })
    .toArray();

  // Normalize _id to string so it can be passed to client component
  const members = teamMembers.map(({ _id, ...m }) => ({
    ...m,
    id: m.id ?? _id.toString(),
    // Support both 'photo' (admin) and 'image' (legacy) fields
    image: m.photo ?? m.image ?? '',
    // Support both 'role' (admin) and 'title' (legacy) fields
    title: m.role  ?? m.title ?? '',
  }));

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="ab-hero">
        <div className="ab-hero-img-wrap">
          <Image
            src="https://medvr.education/wp-content/uploads/2021/06/aboutBanner-v7.jpeg"
            alt="MedVR Education team"
            fill priority
            className="ab-hero-img"
            sizes="100vw"
          />
          <div className="ab-hero-overlay" />
        </div>
        <div className="ab-hero-inner">
          <div className="ab-hero-eyebrow">About Us</div>
          <h1 className="ab-hero-title">We create experiences,<br />more than just trainings!</h1>
          <p className="ab-hero-sub">
            MedVR Education is building the world's largest AI- and XR-powered healthcare
            simulation library - helping institutions train smarter, safer, and at scale.
          </p>
          <Link href="/partner-with-us#partner-form" className="btn btn-blue">
            Partner With Us →
          </Link>
        </div>
      </section>

      {/* ── Mission strip ─────────────────────────────────── */}
      <section className="ab-mission">
        <div className="ab-mission-inner">
          <div className="ab-mission-stat">
            <span className="ab-mission-stat-value">50+</span>
            <span className="ab-mission-stat-label">Partner Institutions</span>
          </div>
          <div className="ab-mission-divider" />
          <div className="ab-mission-stat">
            <span className="ab-mission-stat-value">208+</span>
            <span className="ab-mission-stat-label">Clinical Scenarios</span>
          </div>
          <div className="ab-mission-divider" />
          <div className="ab-mission-stat">
            <span className="ab-mission-stat-value">18</span>
            <span className="ab-mission-stat-label">Clinical Specialties</span>
          </div>
          <div className="ab-mission-divider" />
          <div className="ab-mission-stat">
            <span className="ab-mission-stat-value">94%</span>
            <span className="ab-mission-stat-label">Learner Satisfaction</span>
          </div>
        </div>
      </section>

      {/* ── Team ──────────────────────────────────────────── */}
      <section className="ab-team">
        <div className="ab-team-inner">
          <div className="ab-section-header">
            <div className="ab-eyebrow">The People Behind the Platform</div>
            <h2 className="ab-section-title">Meet Our Team</h2>
            <p className="ab-section-sub">
              Clinicians, educators, and technologists united by one goal - making healthcare
              training more effective, accessible, and human.
            </p>
          </div>
          <TeamGrid members={members} />
        </div>
      </section>

      {/* ── Beliefs ───────────────────────────────────────── */}
      <section className="ab-beliefs">
        <video
          className="ab-beliefs-video"
          src="https://prismic-io.s3.amazonaws.com/elearningwebsite/599198c8-0940-4fef-b39d-a13bc207e79b_vr+dev+4.mp4"
          autoPlay muted loop playsInline
        />
        <div className="ab-beliefs-overlay" />
        <div className="ab-beliefs-inner">
          <div className="ab-section-header">
            <div className="ab-eyebrow ab-eyebrow--light">What Drives Us</div>
            <h2 className="ab-section-title ab-section-title--light">Our Shared Beliefs</h2>
          </div>
          <div className="ab-beliefs-grid">
            {beliefs.map((b) => (
              <div key={b.title} className="ab-belief-card">
                <div className="ab-belief-icon">{b.icon}</div>
                <h3 className="ab-belief-title">{b.title}</h3>
                <p className="ab-belief-body">{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA band ──────────────────────────────────────── */}
      <section className="ab-cta-band">
        <div className="ab-cta-band-inner">
          <h2 className="ab-cta-band-title">
            Would you like to experience our clinical simulations in VR?
          </h2>
          <p className="ab-cta-band-sub">
            Help us with your details and we will schedule a demo.
          </p>
          <Link href="/partner-with-us#partner-form" className="ab-cta-band-btn">
            Schedule a Demo →
          </Link>
        </div>
      </section>
    </>
  );
}