import type { Metadata } from 'next';
import { PortalClientApp } from '@/components/PortalClientApp';
import { getPublicPortalData } from '@/db/portalRepo';
import { ensureSeeded } from '@/db/seed';
import type { PublicPortalData } from '@/types/faculty';
import { parsePathname } from '@/utils/articleStore';
import { isDatabaseConfigured } from '@/utils/dbConfig';

export const dynamic = 'force-dynamic';

type PageProps = {
  params: Promise<{ slug?: string[] }>;
};

function buildPathname(slug?: string[]): string {
  if (!slug || slug.length === 0) return '/';
  return `/${slug.join('/')}`;
}

async function tryLoadInitialPortalData(): Promise<PublicPortalData | undefined> {
  if (!isDatabaseConfigured(process.env)) {
    return undefined;
  }
  try {
    await ensureSeeded();
    return await getPublicPortalData();
  } catch {
    return undefined;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const pathname = buildPathname(slug);
  const view = parsePathname(pathname);

  switch (view.name) {
    case 'admin':
      return {
        title: 'Portal Admin CMS',
        robots: { index: false, follow: false },
      };
    case 'profil':
      return {
        title: 'Profil & Sejarah Fakultas',
        description:
          'Sejarah, visi, misi, tujuan strategis, dan akreditasi Fakultas Ilmu Komputer Universitas Jayabaya.',
      };
    case 'sistem-informasi':
      return {
        title: 'Program Studi S1 Sistem Informasi',
        description:
          'Profil Program Studi S1 Sistem Informasi (S.Kom.) Fakultas Ilmu Komputer Universitas Jayabaya beserta prospek karier lulusan.',
      };
    case 'articles':
      return {
        title: 'Artikel & Berita Fakultas',
        description:
          'Berita terbaru, prestasi mahasiswa, kegiatan kampus, dan tulisan akademik Fakultas Ilmu Komputer Universitas Jayabaya.',
      };
    case 'article-detail': {
      const data = await tryLoadInitialPortalData();
      const article = data?.articles.find((a) => a.slug === view.slug);
      return {
        title: article ? article.judul : 'Detail Artikel',
        description: article
          ? article.isi.replace(/\s+/g, ' ').slice(0, 155)
          : 'Baca selengkapnya artikel dan berita pada website dummy Fakultas Ilmu Komputer Universitas Jayabaya.',
      };
    }
    case 'kalender-akademik':
      return {
        title: 'Kalender Akademik',
        description:
          'Simulasi jadwal perkuliahan, UTS, UAS, semester antara, dan hari libur pada website dummy Universitas Jayabaya.',
      };
    case 'dosen':
      return {
        title: 'Dosen & Tenaga Pendidik',
        description:
          'Profil dosen tetap dan bidang keahlian Program Studi S1 Sistem Informasi Universitas Jayabaya.',
      };
    case 'alumni':
      return {
        title: 'Ikatan Alumni (IKA FIK)',
        description:
          'Jejaring lulusan, program kerja, pengurus, dan kisah alumni Fakultas Ilmu Komputer Universitas Jayabaya.',
      };
    case 'beasiswa':
      return {
        title: 'Informasi Beasiswa',
        description:
          'Program beasiswa KIP-Kuliah, KJMU, Yayasan Pendidikan Jayabaya, dan mitra swasta untuk mahasiswa.',
      };
    case 'ormawa':
      return {
        title: 'Organisasi Mahasiswa (Senat Mahasiswa)',
        description:
          'Wadah aspirasi, kepemimpinan, dan kegiatan kemahasiswaan Fakultas Ilmu Komputer Universitas Jayabaya.',
      };
    case 'layanan':
      return {
        title: 'Layanan Digital Kampus',
        description:
          'Akses cepat portal SIAKAD, LMS, E-Library, dan PMB resmi Universitas Jayabaya.',
      };
    case 'galeri':
      return {
        title: 'Galeri Kampus',
        description:
          'Dokumentasi fasilitas, kegiatan akademik, prestasi, dan kehidupan kampus Pulomas Universitas Jayabaya.',
      };
    case 'penelitian':
      return {
        title: 'Penelitian & Publikasi Ilmiah',
        description:
          'Daftar jurnal ilmiah, konferensi, dan kegiatan pengabdian masyarakat dosen FASILKOM Universitas Jayabaya.',
      };
    case 'proker':
      return {
        title: 'Program Kerja Fakultas',
        description:
          'Rencana dan capaian program kerja tahunan Fakultas Ilmu Komputer Universitas Jayabaya.',
      };
    case 'rapat':
      return {
        title: 'Agenda Rapat Fakultas',
        description:
          'Jadwal rapat koordinasi pimpinan fakultas dan program studi S1 Sistem Informasi.',
      };
    case 'kontak':
      return {
        title: 'Kontak & Lokasi Kampus',
        description:
          'Alamat sekretariat, nomor telepon, jam layanan, dan peta lokasi Kampus Pulomas Universitas Jayabaya.',
      };
    case 'not-found':
      return {
        title: 'Halaman Tidak Ditemukan (404)',
        robots: { index: false, follow: false },
      };
    default:
      return {
        title: 'Fakultas Ilmu Komputer — Universitas Jayabaya',
      };
  }
}

export default async function PortalCatchAllPage({ params }: PageProps) {
  const { slug } = await params;
  const pathname = buildPathname(slug);
  const initialData = await tryLoadInitialPortalData();

  return <PortalClientApp initialPathname={pathname} initialData={initialData} />;
}
