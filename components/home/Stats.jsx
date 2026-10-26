import Link from 'next/link';
import { stats } from '@/data/home';

export default function Stats() {
  return (
    <div className="stats-row">
      <div className="stats-inner">
        {stats.map((stat, i) => (
          <div
            className="stat-item reveal"
            key={stat.label}
            style={i ? { transitionDelay: `${i * 0.09}s` } : undefined}
          >
            <div className="stat-num">
              {stat.num}<sup>{stat.sup}</sup>
            </div>
            <div className="stat-lbl">{stat.label}</div>
            <div className="stat-sub">{stat.sub}</div>
          </div>
        ))}
      </div>
      <p className="proof-line reveal">
        <i className="fa-solid fa-quote-left" style={{ marginRight: 8, opacity: 0.5 }} aria-hidden="true" />
        In Parkview Health&apos;s 2024 clinical study, new hires reached proficiency 2.4&times; faster
        than with traditional orientation.
        <Link href="/research" className="link-more" style={{ marginLeft: 6 }}>
          View the study <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </Link>
      </p>
    </div>
  );
}
