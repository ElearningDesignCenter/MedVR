/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'medvr.education' },
      { protocol: 'https', hostname: 'prismic-io.s3.amazonaws.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'cdn.sanity.io' },
    ],
  },
  async redirects() {
    return [
      {
        source: '/demo',
        destination: 'https://calendly.com/m-laduke/30min',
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