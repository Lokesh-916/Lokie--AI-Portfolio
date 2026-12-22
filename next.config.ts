import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The project was renamed
  redirects: async () => [{ source: '/work/placement-feed', destination: '/work/first-light', permanent: true }],
};

export default nextConfig;
