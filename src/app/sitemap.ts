import type { MetadataRoute } from 'next';
import { getActors, getCategories, getCountries, getMovies } from '@/lib/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3005';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/danh-sach/phim-le',
    '/danh-sach/phim-bo',
    '/danh-sach/chieu-rap',
    '/danh-sach/hoat-hinh',
    '/danh-sach/phim-moi',
    '/dien-vien',
    '/tim-kiem',
    '/dieu-khoan',
    '/chinh-sach',
    '/khieu-nai-ban-quyen',
    '/vip',
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: 'daily',
    priority: path === '' ? 1 : 0.8,
  }));

  const [categories, countries, moviesRes, actorsRes] = await Promise.all([
    getCategories().catch(() => []),
    getCountries().catch(() => []),
    getMovies({ page: 1, limit: 100, sort: '-updatedAt' }).catch(() => ({ items: [] })),
    getActors({ page: 1, limit: 100 }).catch(() => ({ items: [] })),
  ]);

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/the-loai/${c.slug}`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const countryRoutes: MetadataRoute.Sitemap = countries.map((c) => ({
    url: `${SITE_URL}/quoc-gia/${c.slug}`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const movieRoutes: MetadataRoute.Sitemap = (moviesRes.items || [])
    .filter((m) => Boolean(m.slug))
    .map((m) => ({
      url: `${SITE_URL}/phim/${m.slug}`,
      lastModified: m.updatedAt ? new Date(m.updatedAt) : undefined,
      changeFrequency: 'weekly',
      priority: 0.9,
    }));

  const actorRoutes: MetadataRoute.Sitemap = (actorsRes.items || [])
    .filter((a) => Boolean(a.slug || a._id))
    .map((a) => ({
      url: `${SITE_URL}/dien-vien/${a.slug || a._id}`,
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

  return [...staticRoutes, ...categoryRoutes, ...countryRoutes, ...movieRoutes, ...actorRoutes];
}
