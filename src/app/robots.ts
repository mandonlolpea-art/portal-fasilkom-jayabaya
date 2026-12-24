import type { MetadataRoute } from 'next';
import { resolveSiteUrl } from '../utils/siteUrl.ts';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = resolveSiteUrl(process.env['APP_URL']);
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/uploads/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
