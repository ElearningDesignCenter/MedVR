/**
 * Public scenario reads. Inactive scenarios (active: false) are excluded
 * from the website, sitemap, and static params. The admin API does not use this.
 */

import { unstable_cache } from 'next/cache';
import { getScenariosCollection } from '@/lib/mongodb/collections';

export const ACTIVE_SCENARIO_FILTER = { active: { $ne: false } };

const REVALIDATE_SECONDS = 3600;

function serialize(value) {
  if (value == null) return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object' && typeof value.toHexString === 'function') return value.toString();
  if (Array.isArray(value)) return value.map(serialize);
  if (typeof value === 'object') {
    const out = {};
    for (const [key, nested] of Object.entries(value)) out[key] = serialize(nested);
    return out;
  }
  return value;
}

function cleanScenario(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return serialize({ ...rest, _id: _id?.toString?.() ?? _id });
}

async function readScenarioBySlug(slug) {
  if (!slug) return null;
  const collection = await getScenariosCollection();
  const scenario = await collection.findOne({ slug, ...ACTIVE_SCENARIO_FILTER });
  return cleanScenario(scenario);
}

export const getScenarioBySlug = unstable_cache(
  readScenarioBySlug,
  ['scenario-by-slug'],
  { revalidate: REVALIDATE_SECONDS },
);

async function readActiveScenarioEntries() {
  const collection = await getScenariosCollection();
  const docs = await collection
    .find(ACTIVE_SCENARIO_FILTER, { projection: { slug: 1, updatedAt: 1, publishedAt: 1, createdAt: 1 } })
    .toArray();
  return docs
    .filter((doc) => doc.slug)
    .map((doc) => ({
      slug: doc.slug,
      updatedAt: (doc.updatedAt || doc.publishedAt || doc.createdAt || null),
    }))
    .map((doc) => ({
      slug: doc.slug,
      updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
    }));
}

const getCachedActiveScenarioEntries = unstable_cache(
  readActiveScenarioEntries,
  ['active-scenario-entries'],
  { revalidate: REVALIDATE_SECONDS },
);

export async function getActiveScenarioEntries() {
  try {
    return await getCachedActiveScenarioEntries();
  } catch (err) {
    console.error('[scenarios] Unable to list active scenarios:', err.message);
    return [];
  }
}

export async function getActiveScenarioSlugs() {
  const entries = await getActiveScenarioEntries();
  return entries.map((entry) => entry.slug);
}
