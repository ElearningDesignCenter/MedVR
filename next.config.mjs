/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: true,
  // Trailing-slash canonicalisation is a single 301 in middleware, including legacy URLs.
  skipTrailingSlashRedirect: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'medvr.education' },
      { protocol: 'https', hostname: 'prismic-io.s3.amazonaws.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'cdn.sanity.io' },
      { protocol: 'https', hostname: 'pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev' },
    ],
  },
  async redirects() {
    return [
      {
        source: '/clinical-study',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/clinical-study/',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/research',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/research/',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/structure/:path*',
        destination: '/admin/studio/structure/:path*',
        permanent: false,
      },
      {
        source: '/intent/:path*',
        destination: '/admin/studio/intent/:path*',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;