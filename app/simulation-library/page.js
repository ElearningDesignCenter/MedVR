import Link from 'next/link';
import { heroData, libraryStats, categories } from '@/data/simulation-library';
import LibraryBrowser from '@/components/simulation-library/LibraryBrowser';
import CtaBand from '@/components/ui/CtaBand';
import JsonLd from '@/components/seo/JsonLd';
import { getLibraryPage, getCategoryCounts } from '@/lib/scenarios/library';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import '@/styles/pages/simulation-library.css';

// No `force-dynamic`: the page still renders per request (it reads searchParams),
// but the MongoDB reads are cached for 5 minutes in lib/scenarios/library.js.

const str = (v) => (typeof v === 'string' ? v : '');

function readFilters(params) {
  const p = parseInt(str(params?.page), 10);
  return {
    category:   str(params?.category) || 'all',
    difficulty: str(params?.difficulty) || 'all',
    search:     str(params?.search).trim().slice(0, 100),
    page:       Number.isFinite(p) && p > 1 ? p : 1,
  };
}

export async function generateMetadata({ searchParams }) {
  const BASE_URL = 'https://medvr.education/simulation-library';
  const { page } = readFilters(await searchParams);
  const canonical = page <= 1 ? BASE_URL : `${BASE_URL}?page=${page}`;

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

function StatsBand() {
  const stats = libraryStats.map((s) =>
    s.label === 'Clinical Scenarios' ? { ...s, value: '300+' } : s,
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

export default async function SimulationLibraryPage({ searchParams }) {
  const filters = readFilters(await searchParams);

  let data = { scenarios: [], total: 0, totalPages: 1 };
  let counts = {};
  let failed = false;

  try {
    [data, counts] = await Promise.all([
      getLibraryPage(filters.category, filters.difficulty, filters.search, filters.page),
      getCategoryCounts(),
    ]);
  } catch (err) {
    console.error('[SimulationLibraryPage] MongoDB error:', err);
    failed = true;
  }

  const categoriesWithCounts = categories.map((cat) => ({ ...cat, count: counts[cat.id] || 0 }));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Simulation Library', path: '/simulation-library' },
      ])} />
      <Hero />
      <StatsBand />
      <LibraryBrowser
        categoriesWithCounts={categoriesWithCounts}
        scenarios={data.scenarios}
        total={data.total}
        totalPages={data.totalPages}
        category={filters.category}
        difficulty={filters.difficulty}
        search={filters.search}
        page={filters.page}
        failed={failed}
      />
      <CtaBand />
    </>
  );
}
