import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3005';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/tai-khoan', '/auth/callback'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
