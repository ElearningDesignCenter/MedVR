import Link from 'next/link';
import { heroData, libraryStats, ctaData, categories } from '@/data/simulation-library';
import LibraryBrowser from '@/components/simulation-library/LibraryBrowser';
import CtaBand from '@/components/ui/CtaBand';
import { getScenariosCollection } from '@/lib/mongodb/collections';
import '@/styles/pages/simulation-library.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Simulation Library | 200+ Clinical VR Scenarios',
  description: '200+ NCLEX-aligned VR simulations across 18 clinical specialty categories.',
};

function Hero() {
  return (
    <section className="simlibrary-hero">
      <div className="inner">
        <div className="hero-eyebrow">{heroData.eyebrow}</div>
        <h1>
          {heroData.headline}
          <br />
          <strong>{heroData.headlineAccent}</strong>
        </h1>
        <p className="hero-desc">{heroData.description}</p>
        <div className="hero-ctas">
          <Link href={heroData.primaryCta.href} className="btn btn-blue">
            <i className={`fa-solid ${heroData.primaryCta.icon}`} /> {heroData.primaryCta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

function StatsBand({ total }) {
  const stats = libraryStats.map(s =>
    s.label?.toLowerCase().includes('scenario') ? { ...s, value: `${total}+` } : s
  );
  return (
    <div className="lib-stats-band">
      <div className="lib-stats-inner">
        {stats.map((s, i) => (
          <div className="lib-stat" key={i}>
            <div className="lib-stat-val">{s.value}</div>
            <div className="lib-stat-lbl">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function SimulationLibraryPage() {
  const col = await getScenariosCollection();

  // Get total and per-category counts in one aggregation
  const [totalResult, categoryCounts] = await Promise.all([
    col.countDocuments({ active: { $ne: false } }),
    col.aggregate([
      { $match: { active: { $ne: false } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]).toArray(),
  ]);

  // Build a map: category slug → count
  const countMap = {};
  categoryCounts.forEach(({ _id, count }) => { countMap[_id] = count; });

  // Merge real counts into categories from data file
  const categoriesWithCounts = categories.map(cat => ({
    ...cat,
    count: cat.id === 'all' ? totalResult : (countMap[cat.id] || 0),
  }));

  return (
    <>
      <Hero />
      <StatsBand total={totalResult} />
      <LibraryBrowser categoriesWithCounts={categoriesWithCounts} total={totalResult} />
      <CtaBand />
    </>
  );
}