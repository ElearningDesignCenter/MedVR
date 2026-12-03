import Link from 'next/link';
import { heroData, libraryStats, ctaData, categories } from '@/data/simulation-library';
import LibraryBrowser from '@/components/simulation-library/LibraryBrowser';
import CtaBand from '@/components/ui/CtaBand';
import JsonLd from '@/components/seo/JsonLd';
import { getScenariosCollection } from '@/lib/mongodb/collections';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import '@/styles/pages/simulation-library.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }) {
  const BASE_URL = 'https://medvr.education/simulation-library';

  const params = await searchParams;
  const rawPage = params?.page;
  const pageNum = rawPage ? parseInt(rawPage, 10) : 1;
  const isPage1 = !rawPage || pageNum <= 1 || isNaN(pageNum);

  const canonical = isPage1 ? BASE_URL : `${BASE_URL}?page=${pageNum}`;

  return pageMetadata({
    title: 'Simulation Library | 200+ Clinical VR Scenarios',
    description: '200+ NCLEX-aligned VR simulations across 18 clinical specialty categories.',
    path: '/simulation-library',
    canonical,
  });
}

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
    s.label === 'Clinical Scenarios' ? { ...s, value: `300+` } : s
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

const ITEMS_PER_PAGE = 9;

export default async function SimulationLibraryPage({ searchParams }) {
  // Read page number from URL for SSR
  const params = await searchParams;
  const rawPage = params?.page;
  const pageNum = rawPage ? Math.max(1, parseInt(rawPage, 10)) : 1;
  const skip = (pageNum - 1) * ITEMS_PER_PAGE;

  let categoriesWithCounts = categories.map(cat => ({ ...cat, count: 0 }));
  let initialScenarios = [];
  let initialTotalPages = 1;
  let totalResult = 0;

  try {
    const col = await getScenariosCollection();

    const [total, categoryCounts, initialScenariosDocs] = await Promise.all([
      col.countDocuments({ active: { $ne: false } }),
      col.aggregate([
        { $match: { active: { $ne: false } } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]).toArray(),
      col
        .find({ active: { $ne: false } })
        .sort({ id: -1 })
        .skip(skip)
        .limit(ITEMS_PER_PAGE)
        .toArray(),
    ]);

    totalResult = total;

    const countMap = {};
    categoryCounts.forEach(({ _id, count }) => { countMap[_id] = count; });

    categoriesWithCounts = categories.map(cat => ({
      ...cat,
      count: cat.id === 'all' ? totalResult : (countMap[cat.id] || 0),
    }));

    initialScenarios = initialScenariosDocs.map(({ _id, ...s }) => s);
    initialTotalPages = Math.ceil(totalResult / ITEMS_PER_PAGE);
  } catch (err) {
    console.error('[SimulationLibraryPage] MongoDB error:', err);
    // Falls through with empty defaults — LibraryBrowser will fetch via /api/scenarios
  }

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Simulation Library', path: '/simulation-library' },
      ])} />
      <Hero />
      <StatsBand total={totalResult} />
      <LibraryBrowser
        categoriesWithCounts={categoriesWithCounts}
        total={totalResult}
        initialScenarios={initialScenarios.length ? initialScenarios : null}
        initialPage={pageNum}
        initialTotalPages={initialTotalPages}
      />
      <CtaBand />
    </>
  );
}