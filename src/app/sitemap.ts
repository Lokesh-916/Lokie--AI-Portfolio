import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/content/site';
import { WORLDS } from '@/content/worlds';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', ...WORLDS.map((w) => `/${w.id}`)].map((path) => ({ url: SITE_URL + path }));
}
