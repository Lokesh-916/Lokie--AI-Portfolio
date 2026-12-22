import type { MetadataRoute } from 'next';
import { PROJECTS } from '@/content/projects';
import { SITE_URL } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/work', '/experience', '/education', '/about', '/chat', '/contact', ...PROJECTS.map((p) => `/work/${p.slug}`)];
  return pages.map((path) => ({ url: SITE_URL + path }));
}
