import { testimonial } from '@/data/partner';

export default function PartnerTestimonial() {
  return (
    <section className="ptest-section">
      <div className="ptest-inner">
        <span className="ptest-quote-mark">&ldquo;</span>
        <blockquote className="ptest-quote">{testimonial.quote}</blockquote>

        <div className="ptest-attribution">
          <div className="ptest-avatar">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </div>
          <div>
            <div className="ptest-name">{testimonial.name}</div>
            <div className="ptest-role">
              {testimonial.title}, {testimonial.institution}
            </div>
          </div>
        </div>

        <div className="ptest-stat">
          <div className="ptest-stat-value">{testimonial.stat.value}</div>
          <div className="ptest-stat-label">{testimonial.stat.label}</div>
        </div>
      </div>
    </section>
  );
}