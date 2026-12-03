// app/layout.js

import { headers } from 'next/headers';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ScrollReveal from '@/components/ui/ScrollReveal';
import JsonLd from '@/components/seo/JsonLd';
import { siteConfig } from '@/data/site';
import { GoogleAnalytics } from '@next/third-parties/google';
import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  isNonProductionHost,
  organizationJsonLd,
  websiteJsonLd,
} from '@/lib/seo';
import '@/styles/global.css';

export async function generateMetadata() {
  const headerList = await headers();
  const host = headerList.get('host') || '';
  const noindex = isNonProductionHost(host);

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${siteConfig.name} | ${siteConfig.tagline}`,
      template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.description,
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.name, url: SITE_URL }],
    robots: noindex
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : { index: true, follow: true },
    openGraph: {
      title: `${siteConfig.name} | ${siteConfig.tagline}`,
      description: siteConfig.description,
      url: SITE_URL,
      siteName: siteConfig.name,
      type: 'website',
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${siteConfig.name} | ${siteConfig.tagline}`,
      description: siteConfig.description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0F2D52',
};

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const pathname = headersList.get('x-invoke-path') || headersList.get('x-pathname') || '';
  const isAdmin = pathname.startsWith('/admin');

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Merriweather:ital,wght@0,400;0,700;1,400&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body>
        {isAdmin ? (
          children
        ) : (
          <>
            <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
            <Navbar />
            <main id="main">{children}</main>
            <Footer />
            <ScrollReveal />
          </>
        )}
         <GoogleAnalytics gaId="G-PCEMTE9SYD" />
      </body>
    </html>
  );
}