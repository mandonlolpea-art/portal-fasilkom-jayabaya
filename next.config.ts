import type { NextConfig } from 'next';

const devOriginHosts = new Set<string>(['localhost', '127.0.0.1']);
const appUrl = process.env['APP_URL'];
if (appUrl && appUrl !== 'MY_APP_URL') {
  try {
    devOriginHosts.add(new URL(appUrl).hostname);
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
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      {
        source: '/api/((?!portal-data$).*)',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
      {
        source: '/uploads/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'none'; sandbox",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
