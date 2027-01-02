import type { NextConfig } from 'next';

const DEFAULT_SITE_ORIGIN = 'https://portal-fasilkom-jayabaya.vercel.app';

// Ambil origin situs dari APP_URL / NEXT_PUBLIC_SITE_URL agar otomatis ikut berubah saat pindah ke server kampus
function resolveCorsOrigin(rawUrl?: string): string {
  const cleaned = (rawUrl ?? '').trim();
  if (!cleaned || cleaned.toUpperCase() === 'MY_APP_URL') {
    return DEFAULT_SITE_ORIGIN;
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
  } catch {
    // Abaikan format URL tidak valid dan kembali ke default aman
  }
  return DEFAULT_SITE_ORIGIN;
}

const rawAppUrl = process.env['APP_URL'] || process.env['NEXT_PUBLIC_SITE_URL'];
const SITE_ORIGIN = resolveCorsOrigin(rawAppUrl);
const isLocalhostOrigin =
  SITE_ORIGIN.startsWith('http://localhost') ||
  SITE_ORIGIN.startsWith('http://127.0.0.1');

// Aktifkan proteksi anti-framing ketat di SEMUA server produksi (Vercel, VPS kampus, Docker, PM2, Nginx).
// Saat dev lokal (NODE_ENV !== 'production'), pratinjau iframe tetap berjalan lancar.
// Set ALLOW_IFRAME_PREVIEW=true hanya jika secara sengaja ingin mengizinkan embed iframe.
const allowIframePreview = process.env['ALLOW_IFRAME_PREVIEW'] === 'true';
const isStrictProduction =
  !allowIframePreview &&
  (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production');

// Di mode produksi TIDAK memakai 'unsafe-eval'; hanya diizinkan saat dev lokal untuk debugging React
const scriptSrc =
  process.env.NODE_ENV === 'production'
    ? "script-src 'self' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";

// Font Google kini di-host mandiri melalui next/font/google sehingga tidak butuh fonts.googleapis.com / fonts.gstatic.com
const mainCspDirectives = [
  "default-src 'self'",
  scriptSrc,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https:",
  "frame-src 'self' https://maps.google.com https://www.google.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isStrictProduction ? ["frame-ancestors 'none'"] : []),
  ...(isStrictProduction && !isLocalhostOrigin
    ? ['upgrade-insecure-requests']
    : []),
].join('; ');

const uploadsCsp =
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; sandbox";

const devOriginHosts = new Set<string>(['localhost', '127.0.0.1']);
if (rawAppUrl && rawAppUrl !== 'MY_APP_URL') {
  try {
    devOriginHosts.add(new URL(rawAppUrl).hostname);
  } catch {
    // Abaikan jika APP_URL belum berformat URL valid
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  devIndicators: false,
  allowedDevOrigins: Array.from(devOriginHosts),
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['pg', 'firebase-admin'],
  async headers() {
    const globalSecurityHeaders = [
      { key: 'Content-Security-Policy', value: mainCspDirectives },
      ...(isStrictProduction ? [{ key: 'X-Frame-Options', value: 'DENY' }] : []),
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=()',
      },
      {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
      },
    ];

    const uploadsSecurityHeaders = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy', value: uploadsCsp },
    ];

    // Urutan penting: aturan umum /:path* diletakkan PERTAMA agar aturan spesifik di bawahnya menimpa header yang sama
    return [
      {
        source: '/:path*',
        headers: globalSecurityHeaders,
      },
      {
        source: '/api/((?!portal-data$).*)',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
      {
        source: '/sitemap.xml',
        headers: [{ key: 'Access-Control-Allow-Origin', value: SITE_ORIGIN }],
      },
      {
        source: '/uploads',
        headers: uploadsSecurityHeaders,
      },
      {
        source: '/uploads/:path*',
        headers: uploadsSecurityHeaders,
      },
    ];
  },
};

export default nextConfig;
