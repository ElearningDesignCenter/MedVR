/**
 * app/admin/studio/[[...tool]]/page.js
 * Embeds the full Sanity Studio inside the Next.js app.
 * Protected by the admin auth middleware.
 */

'use client';

import { NextStudio } from 'next-sanity/studio';
import config from '@/sanity.config';

export const dynamic = 'force-dynamic';

export default function StudioPage() {
  return <NextStudio config={config} />;
}