import { fetchSanity } from '@/lib/sanity/fetch';
import { SITEMAP_POSTS_QUERY } from '@/lib/sanity/queries';
import { getActiveScenarioEntries } from '@/lib/scenarios';
import { SITE_URL, STATIC_ROUTES } from '@/lib/seo';

export const revalidate = 3600;

function entry(path, { lastModified, changeFrequency, priority } = {}) {
  const item = {
    url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  };
  if (lastModified) item.lastModified = new Date(lastModified);
  return item;
}

export default async function sitemap() {
  const staticEntries = STATIC_ROUTES.map((route) => entry(route.path, route));

  let scenarioEntries = [];
  try {
    const scenarios = await getActiveScenarioEntries();
    scenarioEntries = scenarios.map((scenario) => entry(`/simulation-library/${scenario.slug}`, {
      lastModified: scenario.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));
  } catch (err) {
    console.error('[sitemap] scenarios', err.message);
  }

  let postEntries = [];
  try {
    const posts = await fetchSanity(SITEMAP_POSTS_QUERY);
    postEntries = (posts || []).map((post) => entry(`/blog/${post.slug}`, {
      lastModified: post.updatedAt || post.publishedAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    }));
  } catch (err) {
    console.error('[sitemap] posts', err.message);
  }

  return [...staticEntries, ...scenarioEntries, ...postEntries];
}
