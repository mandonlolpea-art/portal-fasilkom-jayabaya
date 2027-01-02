import type { Metadata, Viewport } from 'next';
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Lora,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import type { ReactNode } from 'react';
import '../index.css';
import { resolveSiteUrl } from '../utils/siteUrl.ts';

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const fontVariables = [
  bricolageGrotesque.variable,
  plusJakartaSans.variable,
  lora.variable,
  jetbrainsMono.variable,
].join(' ');

const SITE_URL = resolveSiteUrl(process.env['APP_URL']);

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0e296b',
};

const GOOGLE_SITE_VERIFICATION = process.env['GOOGLE_SITE_VERIFICATION']?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/',
  },
  ...(GOOGLE_SITE_VERIFICATION
    ? { verification: { google: GOOGLE_SITE_VERIFICATION } }
    : {}),
  title: {
    default: 'Fakultas Ilmu Komputer — Universitas Jayabaya',
    template: '%s | FASILKOM Universitas Jayabaya',
  },
  description:
    'Website dummy Fakultas Ilmu Komputer (FASILKOM) Universitas Jayabaya — Program Studi S1 Sistem Informasi, berita akademik, kalender akademik, dosen, riset, alumni, dan layanan mahasiswa.',
  keywords: [
    'Fakultas Ilmu Komputer',
    'FASILKOM',
    'Universitas Jayabaya',
    'S1 Sistem Informasi',
    'Kampus Pulomas',
    'Jakarta Timur',
    'Akreditasi Unggul',
  ],
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: SITE_URL,
    siteName: 'FASILKOM Universitas Jayabaya',
    title: 'Fakultas Ilmu Komputer — Universitas Jayabaya',
    description:
      'Website dummy Fakultas Ilmu Komputer Universitas Jayabaya dengan informasi program studi, berita akademik, agenda fakultas, tautan pendaftaran mahasiswa baru, dan sistem manajemen artikel.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fakultas Ilmu Komputer — Universitas Jayabaya',
    description:
      'Website dummy Fakultas Ilmu Komputer Universitas Jayabaya — Program Studi S1 Sistem Informasi.',
  },
  icons: {
    icon: '/images/logo-unjaya.png',
    apple: '/images/logo-unjaya.png',
  },
};

// Metadata terstruktur statis Schema.org (aman tanpa input pengguna)
const UNIVERSITY_JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'CollegeOrUniversity',
  name: 'Fakultas Ilmu Komputer Universitas Jayabaya',
  alternateName: 'FASILKOM Unjaya',
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo-unjaya.png`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Jl. Pulomas Selatan Kav. 23',
    addressLocality: 'Jakarta Timur',
    postalCode: '13210',
    addressCountry: 'ID',
  },
  parentOrganization: {
    '@type': 'CollegeOrUniversity',
    name: 'Universitas Jayabaya',
  },
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={fontVariables}>
      <head>
        <script
          type="application/ld+json"
          // Aman: seluruh isi berasal dari konstanta statis terverifikasi
          dangerouslySetInnerHTML={{ __html: UNIVERSITY_JSON_LD }}
        />
      </head>
      <body className="bg-white text-slate-800 antialiased selection:bg-blue-700 selection:text-white">
        {children}
      </body>
    </html>
  );
}
