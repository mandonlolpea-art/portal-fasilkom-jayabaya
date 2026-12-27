import type {
  AnnouncementTargetView,
  ArticleCategory,
  ArticleStatus,
  ArticleType,
  ConcentrationArea,
  FacultySettingsPayload,
  GalleryCategory,
  HeroConfig,
  HeroCtaTargetView,
  HeroCustomSlide,
  IkatanAlumniConfig,
  IkatanAlumniPengurus,
  IkatanAlumniProgram,
  MeetingStatus,
  OrmawaItem,
  ResearchType,
  UserRole,
  WorkProgramStatus,
} from '../types/faculty.ts';

const VALID_ARTICLE_TYPES: ArticleType[] = ['artikel', 'berita'];
const VALID_CATEGORIES: ArticleCategory[] = ['Kegiatan', 'Prestasi', 'Akademik', 'Pengabdian'];
const VALID_ARTICLE_STATUSES: ArticleStatus[] = ['terbit', 'draf'];
const VALID_CONCENTRATIONS: ConcentrationArea[] = [
  'Analitika Data & BI',
  'Enterprise & Tata Kelola TI',
  'Produk Digital & UI/UX',
];
const VALID_PROKER_STATUSES: WorkProgramStatus[] = [
  'Berjalan',
  'Direncanakan',
  'Terlaksana',
];
const VALID_MEETING_STATUSES: MeetingStatus[] = ['Direncanakan', 'Terlaksana'];
const VALID_SCHOLARSHIP_CATEGORIES = [
  'Pemerintah',
  'Pemprov DKI',
  'Yayasan',
  'Swasta',
] as const;
const VALID_ANNOUNCEMENT_VIEWS: AnnouncementTargetView[] = [
  'kalender-akademik',
  'beasiswa',
  'proker',
  'articles',
  'article-detail',
];
const VALID_HERO_CTA_VIEWS: HeroCtaTargetView[] = [
  'profil',
  'sistem-informasi',
  'kalender-akademik',
  'articles',
  'article-detail',
  'penelitian',
  'galeri',
  'beasiswa',
  'layanan',
  'dosen',
  'alumni',
];

export const DEFAULT_HERO_CONFIG_FALLBACK: HeroConfig = {
  showOverviewSlide: true,
  overviewEyebrow: 'Program Sarjana (S1) Sistem Informasi · Kampus Pulomas',
  overviewTitle: 'Fakultas Ilmu Komputer',
  overviewDescription:
    'Memadukan analitika data, sistem informasi enterprise, dan tata kelola TI untuk menyiapkan talenta digital berintegritas bersama Universitas Jayabaya.',
  overviewImage: '/images/gedung-kampus-pulomas.png',
  showNewsSlides: true,
  selectedArticleIds: [],
  showCalendarSlide: true,
  customSlides: [],
};

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export function isSafeAssetUrl(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
    return !/[\s<>"'`\\]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidEmailAddress(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (trimmed.length < 5 || trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function sanitizeSlugText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

export function cleanStringList(raw: unknown, maxItems = 15, maxItemLen = 220): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    const cleaned = cleanText(item, maxItemLen);
    if (cleaned) out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function parseArticlePayload(body: unknown) {
  if (!isPlainObject(body)) return { ok: false as const, error: 'Format payload artikel tidak valid.' };
  const judul = cleanText(body.judul, 220);
  const rawTipe = cleanText(body.tipe, 20) as ArticleType;
  const tipe: ArticleType = VALID_ARTICLE_TYPES.includes(rawTipe) ? rawTipe : 'artikel';
  const kategori = body.kategori as ArticleCategory;
  const isi = cleanText(body.isi, 15000);
  const foto = cleanText(body.foto, 500);
  const caption = cleanText(body.caption, 280);
  const penulis = cleanText(body.penulis, 120) || 'Humas Fakultas Ilmu Komputer';
  const status = body.status as ArticleStatus;
  const tanggal = cleanText(body.tanggal, 20);
  // # Field opsional khusus kategori Pengabdian (PKM)
  const rawKetua = cleanText(body.ketuaPelaksana, 180);
  const ketuaPelaksana = kategori === 'Pengabdian' && rawKetua ? rawKetua : undefined;
  let tahunPkm: number | undefined;
  if (kategori === 'Pengabdian') {
    const rawYear = body.tahunPkm;
    if (rawYear !== undefined && rawYear !== null && String(rawYear).trim() !== '') {
      const parsedYear = Number(rawYear);
      if (!Number.isInteger(parsedYear) || parsedYear < 1995 || parsedYear > 2035) {
        return { ok: false as const, error: 'Tahun pelaksanaan PKM harus berupa tahun valid (1995–2035).' };
      }
      tahunPkm = parsedYear;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
      tahunPkm = Number(tanggal.slice(0, 4));
    }
  }

  if (judul.length < 5) return { ok: false as const, error: 'Judul minimal 5 karakter.' };
  if (!VALID_CATEGORIES.includes(kategori)) return { ok: false as const, error: 'Kategori tidak valid.' };
  if (isi.length < 30) return { ok: false as const, error: 'Isi konten minimal 30 karakter.' };
  if (foto && !isSafeAssetUrl(foto)) return { ok: false as const, error: 'URL foto harus berupa path lokal (/) atau URL http/https yang valid.' };
  if (kategori === 'Pengabdian' && status === 'terbit' && !foto) {
    return { ok: false as const, error: 'Berita Pengabdian (PKM) yang diterbitkan wajib menyertakan foto dokumentasi.' };
  }
  if (!VALID_ARTICLE_STATUSES.includes(status)) return { ok: false as const, error: 'Status publikasi tidak valid.' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return { ok: false as const, error: 'Format tanggal harus YYYY-MM-DD.' };

  return {
    ok: true as const,
    data: { judul, tipe, kategori, isi, foto, caption, penulis, status, tanggal, ketuaPelaksana, tahunPkm },
  };
}

export function parseAnnouncementPayload(body: unknown) {
  if (!isPlainObject(body)) return { ok: false as const, error: 'Format pengumuman tidak valid.' };
  const label = cleanText(body.label, 80);
  const judul = cleanText(body.judul, 220);
  const tanggal = cleanText(body.tanggal, 60);
  const ringkas = cleanText(body.ringkas, 400);
  const targetSlug = cleanText(body.targetSlug, 140) || null;
  const rawView = cleanText(body.targetView, 40) as AnnouncementTargetView;
  const targetView: AnnouncementTargetView | null = VALID_ANNOUNCEMENT_VIEWS.includes(rawView)
    ? rawView
    : targetSlug
      ? 'article-detail'
      : null;

  if (label.length < 2 || judul.length < 5 || tanggal.length < 3 || ringkas.length < 8) {
    return { ok: false as const, error: 'Label, judul, tanggal, dan ringkasan pengumuman wajib diisi lengkap.' };
  }
  return { ok: true as const, data: { label, judul, tanggal, ringkas, targetSlug, targetView } };
}

export function parseCalendarEventPayload(body: unknown) {
  if (!isPlainObject(body)) return { ok: false as const, error: 'Format jadwal kalender tidak valid.' };
  const bagian = cleanText(body.bagian, 120);
  const kegiatan = cleanText(body.kegiatan, 220);
  const periode = cleanText(body.periode, 120);

  if (bagian.length < 2) {
    return { ok: false as const, error: 'Kelompok kalender minimal 2 karakter.' };
  }
  if (kegiatan.length < 3 || periode.length < 3) {
    return { ok: false as const, error: 'Nama kegiatan dan periode kalender wajib diisi.' };
  }
  return { ok: true as const, data: { bagian, kegiatan, periode } };
}

export function parseWorkProgramPayload(body: unknown) {
  if (!isPlainObject(body)) return { ok: false as const, error: 'Format program kerja tidak valid.' };
  const judul = cleanText(body.judul, 200);
  const bidang = cleanText(body.bidang, 80);
  const tanggal = cleanText(body.tanggal, 80);
  const status = body.status as WorkProgramStatus;
  const foto = cleanText(body.foto, 500);
  const ringkasan = cleanText(body.ringkasan, 800);
  const penanggungJawab = cleanText(body.penanggungJawab, 160);
  const targetPeserta = cleanText(body.targetPeserta, 160);

  if (judul.length < 4 || bidang.length < 2 || tanggal.length < 3 || ringkasan.length < 10) {
    return { ok: false as const, error: 'Data program kerja belum lengkap.' };
  }
  if (!VALID_PROKER_STATUSES.includes(status)) return { ok: false as const, error: 'Status program kerja tidak valid.' };
  if (foto && !isSafeAssetUrl(foto)) return { ok: false as const, error: 'URL foto program kerja tidak valid.' };
  if (penanggungJawab.length < 2 || targetPeserta.length < 2) {
    return { ok: false as const, error: 'Penanggung jawab dan target peserta wajib diisi.' };
  }

  return {
    ok: true as const,
    data: { judul, bidang, tanggal, status, foto, ringkasan, penanggungJawab, targetPeserta },
  };
}

export function parseMeetingAgendaPayload(body: unknown) {
  if (!isPlainObject(body)) return { ok: false as const, error: 'Format agenda rapat tidak valid.' };
  const hari = cleanText(body.hari, 10);
  const bulan = cleanText(body.bulan, 20);
  const tahun = cleanText(body.tahun, 10);
  const judul = cleanText(body.judul, 200);
  const waktu = cleanText(body.waktu, 60);
  const tempat = cleanText(body.tempat, 160);
  const pemimpin = cleanText(body.pemimpin, 160);
  const ringkas = cleanText(body.ringkas, 800);
  const status = body.status as MeetingStatus;

  if (!hari || !bulan || !tahun || judul.length < 4 || !waktu || !tempat || !pemimpin || ringkas.length < 8) {
    return { ok: false as const, error: 'Semua kolom agenda rapat wajib diisi.' };
  }
  if (!VALID_MEETING_STATUSES.includes(status)) return { ok: false as const, error: 'Status agenda rapat tidak valid.' };

  return {
    ok: true as const,
    data: { hari, bulan, tahun, judul, waktu, tempat, pemimpin, ringkas, status },
  };
}

export function parseLecturerPayload(body: unknown) {
  if (!isPlainObject(body)) return { ok: false as const, error: 'Format data dosen tidak valid.' };
  const nama = cleanText(body.nama, 160);
  const nidn = cleanText(body.nidn, 30);
  const jabatan = cleanText(body.jabatan, 160);
  const rawKons = cleanText(body.konsentrasi, 60) as ConcentrationArea;
  const konsentrasi: ConcentrationArea = VALID_CONCENTRATIONS.includes(rawKons)
    ? rawKons
    : 'Analitika Data & BI';
  const keahlian = cleanStringList(body.keahlian, 10, 100);
  const pendidikan = cleanText(body.pendidikan, 200);
  const email = cleanText(body.email, 160).toLowerCase();
  const foto = cleanText(body.foto, 500);
  const risetFokus = cleanText(body.risetFokus, 400);

  if (nama.length < 3) {
    return { ok: false as const, error: 'Nama lengkap dan gelar dosen minimal 3 karakter.' };
  }
  if (jabatan.length < 2) {
    return { ok: false as const, error: 'Jabatan di kampus wajib diisi.' };
  }
  if (pendidikan.length < 2) {
    return { ok: false as const, error: 'Gelar atau pendidikan terakhir dosen wajib diisi.' };
  }
  if (!isValidEmailAddress(email)) {
    return { ok: false as const, error: 'Format email dosen tidak valid.' };
  }
  if (foto && !isSafeAssetUrl(foto)) {
    return { ok: false as const, error: 'URL foto dosen tidak valid.' };
  }

  return {
    ok: true as const,
    data: {
      nama,
      nidn,
      jabatan,
      prodi: 'Sistem Informasi' as const,
      konsentrasi,
      keahlian,
      pendidikan,
      email,
      foto,
      risetFokus,
    },
  };
}

export function parseAlumniPayload(body: unknown) {
  if (!isPlainObject(body)) return { ok: false as const, error: 'Format data alumni tidak valid.' };
  const nama = cleanText(body.nama, 160);
  const rawAngkatan = body.angkatan;
  let angkatan: number | undefined;
  if (rawAngkatan !== undefined && rawAngkatan !== null && String(rawAngkatan).trim() !== '') {
    const parsedYear = Number(rawAngkatan);
    if (!Number.isInteger(parsedYear) || parsedYear < 1990 || parsedYear > 2035) {
      return { ok: false as const, error: 'Tahun lulus/angkatan harus berupa tahun valid (1990–2035).' };
    }
    angkatan = parsedYear;
  }

  const rawKons = cleanText(body.konsentrasi, 60) as ConcentrationArea;
  const konsentrasi: ConcentrationArea | '' = VALID_CONCENTRATIONS.includes(rawKons) ? rawKons : '';
  const peran = cleanText(body.peran, 160);
  const perusahaan = cleanText(body.perusahaan, 160);
  const kutipan = cleanText(body.kutipan, 800);
  const capaian = cleanText(body.capaian, 400);
  const foto = cleanText(body.foto, 500);

  if (nama.length < 3) {
    return { ok: false as const, error: 'Nama alumni minimal 3 karakter.' };
  }
  if (peran.length < 2 || perusahaan.length < 2) {
    return { ok: false as const, error: 'Jabatan/peran dan instansi atau perusahaan wajib diisi.' };
  }
  if (kutipan.length < 8) {
    return { ok: false as const, error: 'Testimoni alumni minimal 8 karakter.' };
  }
  if (foto && !isSafeAssetUrl(foto)) {
    return { ok: false as const, error: 'URL foto alumni tidak valid.' };
  }

  return {
    ok: true as const,
    data: {
      nama,
      angkatan,
      prodi: 'Sistem Informasi' as const,
      konsentrasi,
      peran,
      perusahaan,
      kutipan,
      capaian,
      foto,
    },
  };
}

export function parseScholarshipPayload(body: unknown) {
  if (!isPlainObject(body)) return { ok: false as const, error: 'Format data beasiswa tidak valid.' };
  const nama = cleanText(body.nama, 180);
  const penyelenggara = cleanText(body.penyelenggara, 180);
  const kategori = body.kategori as (typeof VALID_SCHOLARSHIP_CATEGORIES)[number];
  const ringkas = cleanText(body.ringkas, 700);
  const manfaat = cleanStringList(body.manfaat, 10, 260);
  const syaratUtama = cleanStringList(body.syaratUtama, 10, 260);

  if (nama.length < 3 || penyelenggara.length < 3 || ringkas.length < 10) {
    return { ok: false as const, error: 'Nama beasiswa, penyelenggara, dan ringkasan wajib diisi.' };
  }
  if (!VALID_SCHOLARSHIP_CATEGORIES.includes(kategori)) return { ok: false as const, error: 'Kategori beasiswa tidak valid.' };
  if (manfaat.length === 0 || syaratUtama.length === 0) {
    return { ok: false as const, error: 'Minimal satu manfaat dan syarat utama wajib diisi.' };
  }

  return {
    ok: true as const,
    data: { nama, penyelenggara, kategori, ringkas, manfaat, syaratUtama },
  };
}

export function parseHeroConfigPayload(raw: unknown):
  | { ok: true; data: HeroConfig }
  | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: true, data: { ...DEFAULT_HERO_CONFIG_FALLBACK } };
  }

  const overviewImage = cleanText(raw.overviewImage, 500);
  if (overviewImage && !isSafeAssetUrl(overviewImage)) {
    return { ok: false, error: 'URL foto utama Hero tidak valid.' };
  }

  const showOverviewSlide =
    typeof raw.showOverviewSlide === 'boolean'
      ? raw.showOverviewSlide
      : DEFAULT_HERO_CONFIG_FALLBACK.showOverviewSlide;
  const overviewEyebrow = cleanText(raw.overviewEyebrow, 160);
  const overviewTitle = cleanText(raw.overviewTitle, 160) || DEFAULT_HERO_CONFIG_FALLBACK.overviewTitle;
  const overviewDescription = cleanText(raw.overviewDescription, 500);
  const showNewsSlides =
    typeof raw.showNewsSlides === 'boolean'
      ? raw.showNewsSlides
      : DEFAULT_HERO_CONFIG_FALLBACK.showNewsSlides;
  const selectedArticleIds = cleanStringList(raw.selectedArticleIds, 12, 80);
  const showCalendarSlide =
    typeof raw.showCalendarSlide === 'boolean'
      ? raw.showCalendarSlide
      : DEFAULT_HERO_CONFIG_FALLBACK.showCalendarSlide;

  const customSlides: HeroCustomSlide[] = [];
  if (Array.isArray(raw.customSlides)) {
    for (const item of raw.customSlides.slice(0, 8)) {
      if (!isPlainObject(item)) continue;
      const id = cleanText(item.id, 60) || `hero-${customSlides.length + 1}`;
      const eyebrow = cleanText(item.eyebrow, 120) || 'Sorotan FIK Unjaya';
      const title = cleanText(item.title, 180);
      const subtitle = cleanText(item.subtitle, 450);
      const image = cleanText(item.image, 500);
      const ctaLabel = cleanText(item.ctaLabel, 60) || 'Selengkapnya';
      const rawTargetView = cleanText(item.ctaTargetView, 40) as HeroCtaTargetView;
      const ctaTargetView: HeroCtaTargetView = VALID_HERO_CTA_VIEWS.includes(rawTargetView)
        ? rawTargetView
        : 'profil';
      const ctaTargetSlug = cleanText(item.ctaTargetSlug, 140) || undefined;
      const active = typeof item.active === 'boolean' ? item.active : true;

      if (!title || title.length < 3) {
        return { ok: false, error: 'Judul slide tambahan Hero minimal 3 karakter.' };
      }
      if (image && !isSafeAssetUrl(image)) {
        return { ok: false, error: `URL gambar slide Hero "${title}" tidak valid.` };
      }

      customSlides.push({
        id,
        eyebrow,
        title,
        subtitle,
        image,
        ctaLabel,
        ctaTargetView,
        ctaTargetSlug,
        active,
      });
    }
  }

  return {
    ok: true,
    data: {
      showOverviewSlide,
      overviewEyebrow,
      overviewTitle,
      overviewDescription,
      overviewImage,
      showNewsSlides,
      selectedArticleIds,
      showCalendarSlide,
      customSlides,
    },
  };
}

export const DEFAULT_IKATAN_ALUMNI_FALLBACK: IkatanAlumniConfig = {
  nama: 'Ikatan Alumni Fakultas Ilmu Komputer Universitas Jayabaya',
  singkatan: 'IKA FIK Unjaya',
  periode: '2025 – 2029',
  tentang:
    'IKA FIK Unjaya merupakan wadah resmi silaturahmi, kolaborasi profesi, dan pengabdian lulusan Program Studi S1 Sistem Informasi Fakultas Ilmu Komputer Universitas Jayabaya. Organisasi ini menjembatani alumni lintas angkatan dengan fakultas dan mahasiswa aktif untuk memperkuat daya saing lulusan di dunia kerja.',
  visi:
    'Terwujudnya jejaring alumni Fakultas Ilmu Komputer Universitas Jayabaya yang solid, berintegritas, dan berperan aktif bagi pengembangan almamater serta masyarakat digital Indonesia.',
  misi: [
    'Mempererat komunikasi dan solidaritas antaralumni lintas angkatan di seluruh Indonesia.',
    'Menjembatani kolaborasi karier, magang industri, dan bimbingan profesional bagi mahasiswa aktif.',
    'Mendukung peningkatan mutu akademik, tracer study, serta akreditasi Fakultas Ilmu Komputer.',
    'Menyelenggarakan kegiatan sosial, berbagi ilmu, dan pengabdian masyarakat berbasis teknologi informasi.',
  ],
  program: [
    {
      judul: 'Mentoring & Bimbingan Karier',
      deskripsi:
        'Sesi pendampingan bersama alumni praktisi untuk persiapan CV, wawancara teknis, dan pemetaan jalur karier Sistem Informasi.',
    },
    {
      judul: 'Berbagi Ilmu & Webinar Profesi',
      deskripsi:
        'Diskusi berkala membahas perkembangan analitika data, sistem enterprise, tata kelola TI, dan produk digital di industri.',
    },
    {
      judul: 'Temu Alumni & Jejaring Lintas Angkatan',
      deskripsi:
        'Pertemuan rutin dan reuni fakultas guna menjaga kedekatan emosional serta membuka peluang kemitraan usaha dan pekerjaan.',
    },
    {
      judul: 'Bakti Sosial & Pengabdian Masyarakat',
      deskripsi:
        'Program literasi digital, pendampingan teknologi untuk UMKM, dan kegiatan sosial bagi masyarakat sekitar kampus.',
    },
  ],
  partisipasi: [
    {
      judul: 'Mitra Magang & Rekrutmen',
      deskripsi:
        'Membuka peluang magang bersertifikat serta berbagi informasi lowongan kerja relevan bagi mahasiswa tingkat akhir dan lulusan baru.',
    },
    {
      judul: 'Pengisian Tracer Study',
      deskripsi:
        'Berpartisipasi aktif mengisi survei pelacakan lulusan sebagai bahan penyelarasan kurikulum berbasis industri.',
    },
    {
      judul: 'Dosen Tamu & Penguji Proyek',
      deskripsi:
        'Menjadi narasumber kuliah tamu atau peninjau purwarupa tugas akhir dan proyek capstone mahasiswa S1 Sistem Informasi.',
    },
  ],
  pengurus: [
    {
      nama: 'Rizky Pratama Wijaya, S.Kom.',
      jabatan: 'Ketua Umum',
      angkatan: '2018',
    },
    {
      nama: 'Tania Putri Ramadhani, S.Kom.',
      jabatan: 'Wakil Ketua',
      angkatan: '2019',
    },
    {
      nama: 'Nadia Kusuma, S.Kom.',
      jabatan: 'Sekretaris Jenderal',
      angkatan: '2020',
    },
    {
      nama: 'Bagas Adriansyah, S.Kom.',
      jabatan: 'Koordinator Karier & Jejaring',
      angkatan: '2021',
    },
  ],
  email: 'alumni.fik@jayabaya.ac.id',
  kontakLabel: 'Sekretariat IKA FIK · Kampus Pulomas Lt. 2',
  tautanDaftar: '',
};

export function parseIkatanAlumniPayload(raw: unknown):
  | { ok: true; data: IkatanAlumniConfig }
  | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: true, data: DEFAULT_IKATAN_ALUMNI_FALLBACK };
  }

  const nama = cleanText(raw.nama, 180) || DEFAULT_IKATAN_ALUMNI_FALLBACK.nama;
  const singkatan = cleanText(raw.singkatan, 40) || DEFAULT_IKATAN_ALUMNI_FALLBACK.singkatan;
  const periode = cleanText(raw.periode, 40) || DEFAULT_IKATAN_ALUMNI_FALLBACK.periode;
  const tentang = cleanText(raw.tentang, 2000) || DEFAULT_IKATAN_ALUMNI_FALLBACK.tentang;
  const visi = cleanText(raw.visi, 1000) || DEFAULT_IKATAN_ALUMNI_FALLBACK.visi;
  const misi = cleanStringList(raw.misi, 10, 400);

  const program: IkatanAlumniProgram[] = Array.isArray(raw.program)
    ? raw.program
        .slice(0, 8)
        .filter(isPlainObject)
        .map((item) => ({
          judul: cleanText(item.judul, 120),
          deskripsi: cleanText(item.deskripsi, 400),
        }))
        .filter((item) => item.judul && item.deskripsi)
    : [];

  const partisipasi: IkatanAlumniProgram[] = Array.isArray(raw.partisipasi)
    ? raw.partisipasi
        .slice(0, 8)
        .filter(isPlainObject)
        .map((item) => ({
          judul: cleanText(item.judul, 120),
          deskripsi: cleanText(item.deskripsi, 400),
        }))
        .filter((item) => item.judul && item.deskripsi)
    : [];

  const pengurus: IkatanAlumniPengurus[] = [];
  if (Array.isArray(raw.pengurus)) {
    for (const item of raw.pengurus.slice(0, 12)) {
      if (!isPlainObject(item)) continue;
      const nama = cleanText(item.nama, 140);
      const jabatan = cleanText(item.jabatan, 100);
      const angkatan = cleanText(item.angkatan, 20);
      const foto = cleanText(item.foto, 500);
      if (foto && !isSafeAssetUrl(foto)) {
        return {
          ok: false,
          error: `URL foto pengurus "${nama || 'Pengurus'}" tidak valid.`,
        };
      }
      if (nama && jabatan) {
        pengurus.push({
          nama,
          jabatan,
          angkatan,
          ...(foto ? { foto } : {}),
        });
      }
    }
  }

  const email = cleanText(raw.email, 160).toLowerCase() || DEFAULT_IKATAN_ALUMNI_FALLBACK.email;
  if (email && !isValidEmailAddress(email)) {
    return { ok: false, error: 'Format email Ikatan Alumni tidak valid.' };
  }

  const kontakLabel = cleanText(raw.kontakLabel, 160) || DEFAULT_IKATAN_ALUMNI_FALLBACK.kontakLabel;
  const rawTautan = cleanText(raw.tautanDaftar, 500);
  if (rawTautan) {
    try {
      const parsed = new URL(rawTautan);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return { ok: false, error: 'Tautan pendaftaran alumni harus diawali https:// atau http://.' };
      }
    } catch {
      return { ok: false, error: 'Format tautan pendaftaran alumni tidak valid.' };
    }
  }

  return {
    ok: true,
    data: {
      nama,
      singkatan,
      periode,
      tentang,
      visi,
      misi: misi.length > 0 ? misi : DEFAULT_IKATAN_ALUMNI_FALLBACK.misi,
      program: program.length > 0 ? program : DEFAULT_IKATAN_ALUMNI_FALLBACK.program,
      partisipasi:
        partisipasi.length > 0 ? partisipasi : DEFAULT_IKATAN_ALUMNI_FALLBACK.partisipasi,
      pengurus: pengurus.length > 0 ? pengurus : DEFAULT_IKATAN_ALUMNI_FALLBACK.pengurus,
      email,
      kontakLabel,
      tautanDaftar: rawTautan,
    },
  };
}

export const DEFAULT_ORMAWA_ITEMS: OrmawaItem[] = [
  {
    id: 'sema-fik',
    singkatan: 'SEMA',
    nama: 'Senat Mahasiswa',
    peran: 'Legislatif',
    deskripsi: 'Penyalur aspirasi dan koordinasi kemahasiswaan FIK.',
    logo: '',
    tautan: '',
  },
  {
    id: 'bpm-fik',
    singkatan: 'BPM',
    nama: 'Badan Perwakilan Mahasiswa',
    peran: 'Pengawasan',
    deskripsi: 'Pengawasan, legislasi, dan evaluasi program mahasiswa.',
    logo: '',
    tautan: '',
  },
  {
    id: 'hmsi-fik',
    singkatan: 'HMSI',
    nama: 'Himpunan Mahasiswa Sistem Informasi',
    peran: 'Himpunan',
    deskripsi: 'Kolaborasi akademik, teknologi, dan pengembangan karier.',
    logo: '',
    tautan: '',
  },
];

export function parseOrmawaListPayload(raw: unknown):
  | { ok: true; data: OrmawaItem[] }
  | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: true, data: DEFAULT_ORMAWA_ITEMS.map((item) => ({ ...item })) };
  }
  if (!Array.isArray(raw)) {
    return { ok: false, error: 'Format daftar Ormawa tidak valid.' };
  }
  const items: OrmawaItem[] = [];
  const seenIds = new Set<string>();
  for (const [idx, entry] of raw.slice(0, 12).entries()) {
    if (!isPlainObject(entry)) continue;
    const nama = cleanText(entry.nama, 120);
    if (nama.length < 2) {
      return { ok: false, error: 'Nama organisasi mahasiswa minimal 2 karakter.' };
    }
    const rawId = sanitizeSlugText(cleanText(entry.id, 60)) || sanitizeSlugText(nama) || `ormawa-${idx + 1}`;
    let id = rawId;
    let suffix = 2;
    while (seenIds.has(id)) {
      id = `${rawId}-${suffix++}`;
    }
    seenIds.add(id);

    const singkatan = cleanText(entry.singkatan, 16) || nama.slice(0, 6).toUpperCase();
    const peran = cleanText(entry.peran, 40) || 'Organisasi';
    const deskripsi = cleanText(entry.deskripsi, 180);
    if (deskripsi.length < 6) {
      return { ok: false, error: `Deskripsi singkat "${nama}" minimal 6 karakter.` };
    }
    const logo = cleanText(entry.logo, 500);
    if (logo && !isSafeAssetUrl(logo)) {
      return { ok: false, error: `URL logo "${nama}" harus berupa path lokal (/) atau URL http/https.` };
    }
    const tautan = cleanText(entry.tautan, 500);
    if (tautan) {
      try {
        const parsedUrl = new URL(tautan);
        if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
          return { ok: false, error: `Tautan "${nama}" harus diawali https:// atau http://.` };
        }
      } catch {
        return { ok: false, error: `Format tautan "${nama}" tidak valid.` };
      }
    }
    items.push({
      id,
      singkatan,
      nama,
      peran,
      deskripsi,
      ...(logo ? { logo } : {}),
      ...(tautan ? { tautan } : {}),
    });
  }
  return { ok: true, data: items };
}

export function parseFacultySettingsPayload(body: unknown) {
  if (!isPlainObject(body)) {
    return { ok: false as const, error: 'Format pengaturan fakultas tidak valid.' };
  }

  const rawHighlights = Array.isArray(body.highlights) ? body.highlights : [];
  if (rawHighlights.length === 0 || rawHighlights.length > 6) {
    return { ok: false as const, error: 'Daftar sorotan angka fakultas harus berisi 1 sampai 6 item.' };
  }

  const highlights: FacultySettingsPayload['highlights'] = [];
  for (const item of rawHighlights) {
    if (!isPlainObject(item)) {
      return { ok: false as const, error: 'Item sorotan angka fakultas tidak valid.' };
    }
    const angka = cleanText(item.angka, 24);
    const label = cleanText(item.label, 80);
    const keterangan = cleanText(item.keterangan, 240);
    const target = item.target === 'dosen' ? 'dosen' : 'sistem-informasi';
    if (!angka || !label || !keterangan) {
      return { ok: false as const, error: 'Setiap item sorotan angka wajib memiliki angka, label, dan keterangan.' };
    }
    highlights.push({ angka, label, keterangan, target });
  }

  if (!isPlainObject(body.profile)) {
    return { ok: false as const, error: 'Profil identitas fakultas tidak valid.' };
  }
  const profile: FacultySettingsPayload['profile'] = {
    namaResmi: cleanText(body.profile.namaResmi, 160),
    singkatan: cleanText(body.profile.singkatan, 40),
    universitas: cleanText(body.profile.universitas, 120),
    kampus: cleanText(body.profile.kampus, 220),
    akreditasiInstitusi: cleanText(body.profile.akreditasiInstitusi, 160),
    skInstitusi: cleanText(body.profile.skInstitusi, 160),
    tanggalBerdiriUnjaya: cleanText(body.profile.tanggalBerdiriUnjaya, 80),
    pendiri: cleanText(body.profile.pendiri, 200),
  };
  if (!profile.namaResmi || !profile.universitas || !profile.akreditasiInstitusi) {
    return { ok: false as const, error: 'Nama resmi, universitas, dan akreditasi wajib diisi.' };
  }

  const visi = cleanText(body.visi, 1000);
  const misi = cleanStringList(body.misi, 10, 450);
  const goals = cleanStringList(body.goals, 10, 450);
  if (visi.length < 15 || misi.length === 0 || goals.length === 0) {
    return { ok: false as const, error: 'Visi, misi, dan tujuan fakultas wajib diisi.' };
  }

  if (!isPlainObject(body.academicCalendarMeta) || !isPlainObject(body.academicCalendarMeta.semesterAntara)) {
    return { ok: false as const, error: 'Metadata kalender akademik tidak valid.' };
  }
  const calMeta = body.academicCalendarMeta;
  const semesterAntaraRaw = calMeta.semesterAntara;
  if (!isPlainObject(semesterAntaraRaw)) {
    return { ok: false as const, error: 'Metadata semester antara tidak valid.' };
  }
  const academicCalendarMeta: FacultySettingsPayload['academicCalendarMeta'] = {
    judul: cleanText(calMeta.judul, 180),
    subtitle: cleanText(calMeta.subtitle, 120),
    intro: cleanText(calMeta.intro, 400),
    penetapan: cleanText(calMeta.penetapan, 180),
    catatanPenutup: cleanText(calMeta.catatanPenutup, 500),
    semesterAntara: {
      periode: cleanText(semesterAntaraRaw.periode, 120),
      rincian: cleanStringList(semesterAntaraRaw.rincian, 10, 260),
    },
  };
  if (!academicCalendarMeta.judul || !academicCalendarMeta.subtitle || !academicCalendarMeta.intro) {
    return { ok: false as const, error: 'Judul, subjudul, dan pengantar kalender akademik wajib diisi.' };
  }

  if (!isPlainObject(body.contactInfo)) {
    return { ok: false as const, error: 'Informasi kontak fakultas tidak valid.' };
  }
  const contactInfo: FacultySettingsPayload['contactInfo'] = {
    email: cleanText(body.contactInfo.email, 160).toLowerCase(),
    telepon: cleanText(body.contactInfo.telepon, 80),
    jamLayanan: cleanText(body.contactInfo.jamLayanan, 140),
    alamat: cleanText(body.contactInfo.alamat, 260),
  };
  if (!isValidEmailAddress(contactInfo.email) || !contactInfo.telepon || !contactInfo.alamat) {
    return { ok: false as const, error: 'Email, telepon, dan alamat layanan fakultas harus valid.' };
  }

  const parsedHero = parseHeroConfigPayload(body.heroConfig);
  if (!parsedHero.ok) {
    return { ok: false as const, error: parsedHero.error };
  }

  const parsedIkatan = parseIkatanAlumniPayload(body.ikatanAlumni);
  if (!parsedIkatan.ok) {
    return { ok: false as const, error: parsedIkatan.error };
  }

  const parsedOrmawa = parseOrmawaListPayload(body.ormawa);
  if (!parsedOrmawa.ok) {
    return { ok: false as const, error: parsedOrmawa.error };
  }

  return {
    ok: true as const,
    data: {
      highlights,
      profile,
      visi,
      misi,
      goals,
      academicCalendarMeta,
      contactInfo,
      heroConfig: parsedHero.data,
      ikatanAlumni: parsedIkatan.data,
      ormawa: parsedOrmawa.data,
    } satisfies FacultySettingsPayload,
  };
}

export function parseAdminInvitePayload(body: unknown) {
  if (!isPlainObject(body)) {
    return { ok: false as const, error: 'Format data admin tidak valid.' };
  }
  const email = cleanText(body.email, 160).toLowerCase();
  const displayName = cleanText(body.displayName, 120) || email.split('@')[0] || 'Admin Fakultas';
  if (body.role !== 'admin' && body.role !== 'viewer') {
    return { ok: false as const, error: 'Peran akses harus berupa "admin" atau "viewer".' };
  }
  const role: UserRole = body.role;
  const rawPassword = typeof body.password === 'string' ? body.password : '';

  if (!isValidEmailAddress(email)) {
    return { ok: false as const, error: 'Alamat email admin tidak valid.' };
  }
  if (rawPassword.length > 0 && (rawPassword.length < 8 || rawPassword.length > 128)) {
    return { ok: false as const, error: 'Kata sandi akun admin minimal 8 hingga 128 karakter.' };
  }
  return {
    ok: true as const,
    data: {
      email,
      displayName,
      role,
      password: rawPassword || undefined,
    },
  };
}

export function parseAdminPasswordResetPayload(body: unknown) {
  if (!isPlainObject(body)) {
    return { ok: false as const, error: 'Format kata sandi baru tidak valid.' };
  }
  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword =
    typeof body.confirmPassword === 'string' ? body.confirmPassword : password;
  if (password.length < 8 || password.length > 128) {
    return { ok: false as const, error: 'Kata sandi baru minimal 8 hingga 128 karakter.' };
  }
  if (password !== confirmPassword) {
    return { ok: false as const, error: 'Konfirmasi kata sandi baru tidak cocok.' };
  }
  return { ok: true as const, data: { password } };
}

const VALID_GALLERY_CATEGORIES: GalleryCategory[] = [
  'Akademik',
  'Kegiatan',
  'Fasilitas',
  'Prestasi',
  'Kemahasiswaan',
];

const VALID_RESEARCH_TYPES: ResearchType[] = [
  'Jurnal Ilmiah',
  'Jurnal Nasional',
  'Jurnal Internasional',
  'Prosiding',
  'Buku',
  'HKI',
  'Pengabdian',
];

// # Validasi data album foto Galeri Kampus (bisa banyak foto dalam 1 kegiatan) sebelum disimpan ke database
export const MAX_GALLERY_PHOTOS_PER_ITEM = 20;

export function parseGalleryPayload(body: unknown) {
  if (!isPlainObject(body)) {
    return { ok: false as const, error: 'Format data galeri tidak valid.' };
  }
  const judul = cleanText(body.judul, 180);
  const kategori = body.kategori as GalleryCategory;
  const tanggal = cleanText(body.tanggal, 20);
  const rawCover = cleanText(body.foto, 500);
  const caption = cleanText(body.caption, 450);

  if (judul.length < 4) {
    return { ok: false as const, error: 'Judul kegiatan galeri minimal 4 karakter.' };
  }
  if (!VALID_GALLERY_CATEGORIES.includes(kategori)) {
    return { ok: false as const, error: 'Kategori galeri tidak valid.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
    return { ok: false as const, error: 'Format tanggal galeri harus YYYY-MM-DD.' };
  }

  // Validasi dan gabungkan daftar multi-foto secara aman (blokir URL berbahaya seperti javascript:/data:)
  const collected: string[] = [];
  if (Array.isArray(body.fotos)) {
    if (body.fotos.length > MAX_GALLERY_PHOTOS_PER_ITEM) {
      return {
        ok: false as const,
        error: `Maksimal ${MAX_GALLERY_PHOTOS_PER_ITEM} foto dalam satu kegiatan galeri.`,
      };
    }
    for (const rawItem of body.fotos) {
      const cleaned = cleanText(rawItem, 500);
      if (!cleaned) continue;
      if (!isSafeAssetUrl(cleaned)) {
        return {
          ok: false as const,
          error: 'Semua URL foto galeri harus berupa path lokal (/) atau URL http/https yang valid.',
        };
      }
      if (!collected.includes(cleaned)) collected.push(cleaned);
    }
  }

  if (rawCover) {
    if (!isSafeAssetUrl(rawCover)) {
      return {
        ok: false as const,
        error: 'URL foto sampul galeri harus berupa path lokal (/) atau URL http/https yang valid.',
      };
    }
  }

  const foto = rawCover || collected[0] || '';
  if (!foto) {
    return { ok: false as const, error: 'Minimal satu foto kegiatan wajib diunggah.' };
  }
  // Pastikan foto sampul selalu berada di urutan pertama tanpa duplikat
  const fotos = [foto, ...collected.filter((u) => u !== foto)].slice(0, MAX_GALLERY_PHOTOS_PER_ITEM);

  return {
    ok: true as const,
    data: { judul, kategori, tanggal, foto, fotos, caption },
  };
}

// # Validasi data Penelitian & Publikasi Ilmiah sebelum disimpan ke database
export function parseResearchPayload(body: unknown) {
  if (!isPlainObject(body)) {
    return { ok: false as const, error: 'Format data penelitian tidak valid.' };
  }
  const judul = cleanText(body.judul, 260);
  const penulis = cleanText(body.penulis, 260);
  const parsedTahun = Number(body.tahun);
  const rawJenis = body.jenis as ResearchType;
  const jenis: ResearchType =
    rawJenis === 'Jurnal Nasional' || rawJenis === 'Jurnal Internasional'
      ? 'Jurnal Ilmiah'
      : rawJenis;
  const publikasi = cleanText(body.publikasi, 240);
  const tautan = cleanText(body.tautan, 500);
  const abstrak = cleanText(body.abstrak, 2500);
  const foto = cleanText(body.foto, 500);

  if (judul.length < 6) {
    return { ok: false as const, error: 'Judul penelitian minimal 6 karakter.' };
  }
  if (penulis.length < 3) {
    return { ok: false as const, error: 'Nama penulis wajib diisi.' };
  }
  if (!Number.isInteger(parsedTahun) || parsedTahun < 1995 || parsedTahun > 2035) {
    return { ok: false as const, error: 'Tahun publikasi harus di antara 1995–2035.' };
  }
  if (!VALID_RESEARCH_TYPES.includes(rawJenis)) {
    return { ok: false as const, error: 'Jenis publikasi penelitian tidak valid.' };
  }
  if (publikasi.length < 3) {
    return { ok: false as const, error: 'Nama jurnal, penerbit, atau konferensi wajib diisi.' };
  }
  if (tautan) {
    // Izinkan tautan internal aman (misalnya hasil sinkron Berita PKM /artikel/slug) atau http/https
    const isSafeInternal = tautan.startsWith('/artikel/') && !/[\s<>"'`]/.test(tautan);
    if (!isSafeInternal) {
      try {
        const parsedUrl = new URL(tautan);
        if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
          return { ok: false as const, error: 'Tautan publikasi harus diawali http:// atau https://.' };
        }
      } catch {
        return { ok: false as const, error: 'Format tautan publikasi tidak valid.' };
      }
    }
  }
  if (foto && !isSafeAssetUrl(foto)) {
    return { ok: false as const, error: 'URL foto dokumentasi harus berupa path lokal (/) atau URL http/https yang valid.' };
  }
  if (jenis === 'Pengabdian' && !foto) {
    return { ok: false as const, error: 'Kegiatan Pengabdian (PKM) wajib menyertakan foto dokumentasi.' };
  }

  return {
    ok: true as const,
    data: {
      judul,
      penulis,
      tahun: parsedTahun,
      jenis,
      publikasi,
      tautan,
      abstrak,
      foto,
    },
  };
}

// # Validasi daftar teks yang dikirim ke endpoint terjemahan otomatis (/api/translate)
export function parseTranslateBatchPayload(body: unknown) {
  if (!isPlainObject(body)) {
    return { ok: false as const, error: 'Format permintaan terjemahan tidak valid.' };
  }
  const targetLang = body.targetLang === 'en' ? 'en' : null;
  if (!targetLang) {
    return { ok: false as const, error: 'Bahasa tujuan belum didukung.' };
  }
  if (!Array.isArray(body.texts)) {
    return { ok: false as const, error: 'Daftar teks terjemahan harus berupa array.' };
  }
  const texts = body.texts
    .slice(0, 40)
    .map((item) => (typeof item === 'string' ? item.trim().slice(0, 3500) : ''))
    .filter(Boolean);
  return {
    ok: true as const,
    data: { targetLang, texts },
  };
}
