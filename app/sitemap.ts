export const dynamic = 'force-dynamic';

import { MetadataRoute } from 'next';

const BASE_URL = 'https://hajelahospital.com';

interface IDynamicSlug {
  slug: string;
  updatedAt?: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    '',
    '/about',
    '/departments',
    '/doctors',
    '/services',
    '/awards',
    '/gallery/event',
    '/gallery/videos',
    '/gallery/news-events',
    '/contact',
    '/appointment',
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  // 2. Fetch Dynamic Services Slugs
  let serviceRoutes: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${BASE_URL}/api/services`, { cache: 'no-store' });
    if (res.ok) {
      const data: IDynamicSlug[] = await res.json();
      serviceRoutes = data.map((item) => ({
        url: `${BASE_URL}/services/${item.slug}`,
        lastModified: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }));
    }
  } catch (error) {
    console.error('Failed to parse services map tokens:', error);
  }

  // 3. Fetch Dynamic Doctors Slugs
  let doctorRoutes: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${BASE_URL}/api/doctors`, { cache: 'no-store' });
    if (res.ok) {
      const data: IDynamicSlug[] = await res.json();
      doctorRoutes = data.map((item) => ({
        url: `${BASE_URL}/doctors/${item.slug}`,
        lastModified: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }));
    }
  } catch (error) {
    console.error('Failed to parse doctors map tokens:', error);
  }

  return [...staticRoutes, ...serviceRoutes, ...doctorRoutes];
}