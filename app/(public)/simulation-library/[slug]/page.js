// app/(public)/simulation-library/[slug]/page.js
import { notFound } from 'next/navigation';
import SimulationDetail from '@/components/simulation/SimulationDetail';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, courseJsonLd } from '@/lib/seo';
import { getActiveScenarioSlugs, getScenarioBySlug } from '@/lib/scenarios';
import { scenarioMetadata } from '@/lib/scenario-page';

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getActiveScenarioSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return scenarioMetadata(slug);
}

export default async function SimulationDetailPage({ params }) {
  const { slug } = await params;
  const scenario = await getScenarioBySlug(slug);
  if (!scenario) notFound();

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Simulation Library', path: '/simulation-library' },
            { name: scenario.title, path: `/simulation-library/${scenario.slug}` },
          ]),
          courseJsonLd(scenario),
        ]}
      />
      <SimulationDetail s={scenario} />
    </>
  );
}
