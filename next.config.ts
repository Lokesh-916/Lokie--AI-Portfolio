import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The project was renamed
  redirects: async () => [{ source: '/work/placement-feed', destination: '/work/first-light', permanent: true }],
  // Film frames keep their names, so browsers hold them for a day and refresh them quietly after that
  headers: async () => [{ source: '/:dir(ride|lokie|load)/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] }],
};

export default nextConfig;
