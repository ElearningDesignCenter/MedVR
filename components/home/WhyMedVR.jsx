import Link from 'next/link';
import SectionHeader from '@/components/ui/SectionHeader';
import { whyCards } from '@/data/home';

export default function WhyMedVR() {
  return (
    <section className="section bg-g">
      <div className="inner">
        <SectionHeader
          reveal
          label="Why Educators Choose MedVR Education"
          title="Built Around One Goal"
          description="Confident students. Capable clinicians. Every part of MedVR Education is designed to get your learners there."
        />
        <div className="why-grid">
          {whyCards.map((card) => (
            <article
              className={`why-card reveal ${card.reveal}`.trim()}
              key={card.title}
              style={card.delay ? { transitionDelay: card.delay } : undefined}
            >
              <div className="why-img-wrap">
                <img src={card.img} alt={card.alt} loading="lazy" />
              </div>
              <div className="why-card-body">
                <div className="why-icon">
                  <i className={`fa-solid ${card.icon}`} aria-hidden="true" />
                </div>
                <h3>{card.title}</h3>
                <p className="why-eyebrow">{card.eyebrow}</p>
                <p>{card.body}</p>
                <Link href={card.href} className="link-more">
                  Learn more <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
