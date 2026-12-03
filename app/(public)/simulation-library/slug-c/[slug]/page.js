import { notFound } from 'next/navigation';
import LayoutC from '@/components/simulation/LayoutC';
import { getActiveScenarioSlugs, getScenarioBySlug } from '@/lib/scenarios';
import { scenarioMetadata } from '@/lib/scenario-page';

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getActiveScenarioSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return scenarioMetadata(slug, { index: false });
}

export default async function LayoutCPage({ params }) {
  const { slug } = await params;
  const scenario = await getScenarioBySlug(slug);
  if (!scenario) notFound();
  return <LayoutC s={scenario} />;
}
