import type { MetadataRoute } from 'next';
import { resolveSiteUrl } from '../utils/siteUrl.ts';

const PUBLIC_PATHS = [
  '/',
  '/profil',
  '/prodi/sistem-informasi',
  '/artikel',
  '/kalender-akademik',
  '/proker',
  '/rapat',
  '/dosen',
  '/alumni',
  '/beasiswa',
  '/ormawa',
  '/layanan',
  '/galeri',
  '/penelitian',
  '/kontak',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = resolveSiteUrl(process.env['APP_URL']);
  const lastModified = new Date();
  return PUBLIC_PATHS.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === '/' || route === '/artikel' ? 'weekly' : 'monthly',
    priority: route === '/' ? 1 : 0.8,
  }));
}
