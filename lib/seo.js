/**
 * Shared SEO helpers. Safe to import from middleware (no database clients).
 */

import { siteConfig } from '@/data/site';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url || 'https://medvr.education').replace(/\/$/, '');

export const DEFAULT_OG_IMAGE = {
  url: '/og-default.jpg',
  width: 1200,
  height: 676,
  alt: 'MedVR Education XR healthcare simulation',
};

/** Static marketing routes included in the sitemap. */
export const STATIC_ROUTES = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/simulation-library', changeFrequency: 'daily', priority: 0.9 },
  { path: '/for-universities', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/for-hospitals', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/ai-humans', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/xr-platform', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/why-train-with-vr-simulations', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/clinical-simulations-in-vr', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/virtual-reality-medical-simulation', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/blog', changeFrequency: 'daily', priority: 0.7 },
  { path: '/about-us', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/partner-with-us', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/contact', changeFrequency: 'yearly', priority: 0.5 },
];

/**
 * Hosts that must not be indexed. Production (medvr.education) stays indexable.
 * @param {string} host
 */
export function isNonProductionHost(host = '') {
  const hostname = String(host).split(':')[0].trim().toLowerCase();
  if (!hostname) return true;
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') return true;
  if (hostname.endsWith('.vercel.app')) return true;
  if (hostname === 'staging' || hostname.startsWith('staging.')) return true;
  return false;
}

export function absoluteUrl(path = '/') {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Collapse whitespace and cap a meta description near 160 characters. */
export function metaDescription(text, fallback = siteConfig.description) {
  const raw = String(text || fallback || '').replace(/\s+/g, ' ').trim();
  if (!raw) return siteConfig.description;
  if (raw.length <= 160) return raw;
  const cut = raw.slice(0, 157);
  const word = cut.replace(/\s+\S*$/, '');
  return `${word || cut}…`;
}

/**
 * Page metadata with a canonical URL on the production host.
 * Titles are absolute so the root template does not append the brand twice.
 * Robots are left unset so the root layout can noindex non-production hosts.
 */
export function pageMetadata({
  title,
  description,
  path,
  canonical,
  image,
  type = 'website',
  noIndex = false,
  publishedTime,
}) {
  const descriptionText = metaDescription(description);
  const branded = /medvr education/i.test(title)
    ? title
    : `${title} | ${siteConfig.name}`;
  const images = image
    ? [{ url: image, alt: title }]
    : [DEFAULT_OG_IMAGE];

  return {
    title: { absolute: branded },
    description: descriptionText,
    alternates: { canonical: canonical || path },
    openGraph: {
      title: branded,
      description: descriptionText,
      url: canonical || path,
      siteName: siteConfig.name,
      type,
      images,
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: branded,
      description: descriptionText,
      images: images.map((img) => (typeof img === 'string' ? img : img.url)),
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: SITE_URL,
    logo: absoluteUrl('/logos/brand-nav.webp'),
    email: siteConfig.contact.email,
    telephone: '+1-517-213-9447',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '3750 Market St',
      addressLocality: 'Philadelphia',
      addressRegion: 'PA',
      postalCode: '19104',
      addressCountry: 'US',
    },
    sameAs: ['https://www.linkedin.com/company/medvreducation/'],
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: SITE_URL,
    description: siteConfig.description,
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: SITE_URL,
    },
  };
}

/**
 * @param {{ name: string, path: string }[]} items
 */
export function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function isoDuration(value) {
  if (!value || typeof value !== 'string') return undefined;
  const match = value.match(/(\d+)\s*(hour|hr|minute|min|second|sec)/i);
  if (!match) return undefined;
  const unit = match[2].toLowerCase();
  if (unit.startsWith('h')) return `PT${match[1]}H`;
  if (unit.startsWith('s')) return `PT${match[1]}S`;
  return `PT${match[1]}M`;
}

/** schema.org Course for a simulation scenario. */
export function courseJsonLd(scenario) {
  const path = `/simulation-library/${scenario.slug}`;
  const description = metaDescription(scenario.description || scenario.aboutCourse, scenario.title);
  const image = scenario.image || scenario.bannerImage;
  const duration = isoDuration(scenario.duration);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: scenario.title,
    description,
    url: absoluteUrl(path),
    inLanguage: 'en',
    provider: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: SITE_URL,
    },
  };
  if (image) data.image = absoluteUrl(image);
  if (scenario.difficulty) data.educationalLevel = scenario.difficulty;
  if (duration) data.timeRequired = duration;
  if (scenario.objectives?.length) data.teaches = scenario.objectives;
  if (scenario.category) data.about = scenario.category;
  return data;
}

export function blogPostingJsonLd(post, imageUrl) {
  const slug = post.slug?.current || post.slug;
  const authorName = post.author?.name || siteConfig.name;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: metaDescription(post.seo?.metaDescription || post.excerpt, post.title),
    url: absoluteUrl(`/blog/${slug}`),
    mainEntityOfPage: absoluteUrl(`/blog/${slug}`),
    datePublished: post.publishedAt,
    dateModified: post._updatedAt || post.publishedAt,
    inLanguage: 'en',
    author: {
      '@type': post.author?.name ? 'Person' : 'Organization',
      name: authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl('/logos/brand-nav.webp'),
      },
    },
  };
  if (imageUrl) data.image = [imageUrl];
  if (post.category?.title) data.articleSection = post.category.title;
  return data;
}
