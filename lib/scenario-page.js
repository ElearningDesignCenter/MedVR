// lib/scenario-page.js

import { pageMetadata, metaDescription } from '@/lib/seo';
import { getScenarioBySlug } from '@/lib/scenarios';

/**
 * SEO <title> overrides for top-ranking scenarios.
 * Restores the keyword titles used on the old medvr.education pages.
 * Only the browser-tab <title> changes; the H1, breadcrumb and JSON-LD keep scenario.title.
 * A `seoTitle` field on the scenario record, if present, takes priority over this map.
 */
const SEO_TITLE_OVERRIDES = {
  'e-fast-for-trauma': 'E-FAST for Trauma Clinical Skills Training',
  'nrp-mr-sopa': 'NRP MR SOPA Neonatal Training',
  'phlebotomy-2': 'Phlebotomy Training for Venipuncture Skills',
};

/**
 * Metadata for a scenario detail URL.
 * Variant layouts pass index:false and still canonicalise to the public URL.
 */
export async function scenarioMetadata(slug, { index = true } = {}) {
  const scenario = await getScenarioBySlug(slug);
  if (!scenario) {
    return {
      title: { absolute: 'Scenario not found | MedVR Education' },
      robots: { index: false, follow: false },
    };
  }

  const seoTitle =
    (scenario.seoTitle && scenario.seoTitle.trim()) ||
    SEO_TITLE_OVERRIDES[scenario.slug] ||
    scenario.title;

  return pageMetadata({
    title: seoTitle,
    description: metaDescription(scenario.description || scenario.aboutCourse, scenario.title),
    path: `/simulation-library/${scenario.slug}`,
    image: scenario.image || scenario.bannerImage || undefined,
    noIndex: !index,
  });
}
