import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The project was renamed
  redirects: async () => [{ source: '/work/placement-feed', destination: '/work/first-light', permanent: true }],
  // Film frames only change when they are rendered again, so browsers may keep them for a month
  headers: async () => [{ source: '/film/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] }],
};

export default nextConfig;
