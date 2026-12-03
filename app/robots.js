import { headers } from 'next/headers';
import { isNonProductionHost, SITE_URL } from '@/lib/seo';

export default async function robots() {
  const headerList = await headers();
  const host = headerList.get('host') || '';

  if (isNonProductionHost(host)) {
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/',
          '/simulation-library/slug-a',
          '/simulation-library/slug-b',
          '/simulation-library/slug-c',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
