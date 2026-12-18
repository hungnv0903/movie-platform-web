import type { MetadataRoute } from 'next';
import { getCategories, getCountries } from '@/lib/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001';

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

  const [categories, countries] = await Promise.all([
    getCategories().catch(() => []),
    getCountries().catch(() => []),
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

  return [...staticRoutes, ...categoryRoutes, ...countryRoutes];
}
