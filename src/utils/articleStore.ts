// # File kumpulan fungsi logika murni: routing URL, filter pencarian, format tanggal Indonesia, dan validasi form
import type {
  AcademicCalendarData,
  AdminStats,
  AlumniStory,
  AnnouncementItem,
  Article,
  ArticleCategory,
  ArticleFormInput,
  ArticleStatus,
  ArticleType,
  ConcentrationArea,
  FacultyProfileInfo,
  GalleryItem,
  Lecturer,
  MeetingAgenda,
  MeetingStatus,
  ResearchItem,
  ScholarshipItem,
  WorkProgram,
  WorkProgramStatus,
} from '../types/faculty';
import {
  ACADEMIC_CALENDAR,
  DIGITAL_SERVICES,
  FACULTY_GOALS,
  FACULTY_HISTORY_MILESTONES,
  FACULTY_HISTORY_PARAGRAPHS,
  FACULTY_PROFILE_INFO,
  SCHOLARSHIPS,
  SI_CAREER_DETAILS,
  STUDENT_ORGANIZATIONS,
  STUDY_PROGRAM,
} from '../data/facultyData';
import {
  parseSortableDateScore,
  sortAlumniStoriesNewest,
  sortByNewestDate,
  sortMeetingAgendasNewest,
} from './dateSort';

export type AppView =
  | { name: 'home' }
  | { name: 'profil' }
  | { name: 'sistem-informasi' }
  | { name: 'kalender-akademik' }
  | { name: 'articles' }
  | { name: 'article-detail'; slug: string }
  | { name: 'proker' }
  | { name: 'rapat' }
  | { name: 'beasiswa' }
  | { name: 'ormawa' }
  | { name: 'layanan' }
  | { name: 'dosen' }
  | { name: 'alumni' }
  | { name: 'galeri' }
  | { name: 'penelitian' }
  | { name: 'kontak' }
  | { name: 'admin' }
  | { name: 'not-found'; path: string };

// # Kategori resmi Artikel & Berita Fakultas
export const ARTICLE_CATEGORIES: ArticleCategory[] = [
  'Kegiatan',
  'Prestasi',
  'Akademik',
  'Pengabdian',
];

const BULAN_INDONESIA = [
  '',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function parsePathname(pathname: string): AppView {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') {
    return { name: 'home' };
  }
  if (
    clean === '/profil' ||
    clean === '/sejarah' ||
    clean === '/profil-fakultas'
  ) {
    return { name: 'profil' };
  }
  if (
    clean === '/prodi' ||
    clean === '/prodi/sistem-informasi' ||
    clean === '/program-studi' ||
    clean === '/sistem-informasi'
  ) {
    return { name: 'sistem-informasi' };
  }
  if (
    clean === '/kalender-akademik' ||
    clean === '/akademik/kalender-akademik'
  ) {
    return { name: 'kalender-akademik' };
  }
  if (clean === '/artikel') {
    return { name: 'articles' };
  }
  if (clean.startsWith('/artikel/')) {
    const slug = decodeURIComponent(clean.slice('/artikel/'.length));
    return slug ? { name: 'article-detail', slug } : { name: 'articles' };
  }
  if (clean === '/proker') {
    return { name: 'proker' };
  }
  if (clean === '/rapat') {
    return { name: 'rapat' };
  }
  if (clean === '/beasiswa' || clean === '/kemahasiswaan/beasiswa') {
    return { name: 'beasiswa' };
  }
  if (
    clean === '/ormawa' ||
    clean === '/kemahasiswaan/ormawa' ||
    clean === '/senat'
  ) {
    return { name: 'ormawa' };
  }
  if (clean === '/layanan' || clean === '/layanan-digital') {
    return { name: 'layanan' };
  }
  if (clean === '/dosen') {
    return { name: 'dosen' };
  }
  if (
    clean === '/alumni' ||
    clean === '/ikatan-alumni' ||
    clean === '/kemahasiswaan/ikatan-alumni'
  ) {
    return { name: 'alumni' };
  }
  if (clean === '/galeri' || clean === '/dokumentasi') {
    return { name: 'galeri' };
  }
  if (clean === '/penelitian' || clean === '/riset' || clean === '/publikasi') {
    return { name: 'penelitian' };
  }
  if (clean === '/kontak') {
    return { name: 'kontak' };
  }
  if (clean === '/admin' || clean.startsWith('/admin/')) {
    return { name: 'admin' };
  }
  // Rute selain daftar resmi akan diarahkan ke halaman Error 404 khusus
  return { name: 'not-found', path: clean };
}

export function viewToPathname(view: AppView): string {
  switch (view.name) {
    case 'home':
      return '/';
    case 'profil':
      return '/profil';
    case 'sistem-informasi':
      return '/prodi/sistem-informasi';
    case 'kalender-akademik':
      return '/kalender-akademik';
    case 'articles':
      return '/artikel';
    case 'article-detail':
      return `/artikel/${encodeURIComponent(view.slug)}`;
    case 'proker':
      return '/proker';
    case 'rapat':
      return '/rapat';
    case 'beasiswa':
      return '/beasiswa';
    case 'ormawa':
      return '/ormawa';
    case 'layanan':
      return '/layanan';
    case 'dosen':
      return '/dosen';
    case 'alumni':
      return '/alumni';
    case 'galeri':
      return '/galeri';
    case 'penelitian':
      return '/penelitian';
    case 'kontak':
      return '/kontak';
    case 'admin':
      return '/admin';
    case 'not-found':
      return view.path || '/404';
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function formatTanggalIndonesia(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) {
    return isoDate;
  }
  const year = parts[0];
  const monthIdx = Number(parts[1]);
  const day = Number(parts[2]);
  if (
    !Number.isInteger(monthIdx) ||
    monthIdx < 1 ||
    monthIdx > 12 ||
    !Number.isInteger(day)
  ) {
    return isoDate;
  }
  return `${day} ${BULAN_INDONESIA[monthIdx]} ${year}`;
}

export function estimateReadMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export function splitParagraphs(content: string): string[] {
  return content
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function getExcerpt(content: string, maxLength = 120): string {
  const plain = content.replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) {
    return plain;
  }
  return `${plain.slice(0, maxLength).trimEnd()}...`;
}

export interface ArticleFilterOptions {
  query?: string;
  category?: ArticleCategory | 'Semua';
  status?: ArticleStatus | 'semua';
  type?: ArticleType | 'semua';
}

// # Helper murni memotong daftar menjadi halaman paginasi
export function paginateItems<T>(
  items: T[],
  page: number,
  perPage: number,
): { pageItems: T[]; safePage: number; totalPages: number } {
  const size = Math.max(1, perPage);
  const totalPages = Math.max(1, Math.ceil(items.length / size));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * size;
  return {
    pageItems: items.slice(start, start + size),
    safePage,
    totalPages,
  };
}

// # Mengambil jenis konten artikel ('artikel' | 'berita'), default 'artikel'
export function getArticleType(article: Pick<Article, 'tipe'>): ArticleType {
  return article.tipe === 'berita' ? 'berita' : 'artikel';
}

// # Menyaring daftar artikel berdasarkan status ('terbit'/'draf'), jenis ('artikel'/'berita'), kategori, dan kata kunci pencarian.
export function filterArticles(
  articles: Article[],
  options: ArticleFilterOptions = {},
): Article[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const category = options.category ?? 'Semua';
  const status = options.status ?? 'semua';
  const type = options.type ?? 'semua';

  return [...articles]
    .filter((article) => {
      if (status !== 'semua' && article.status !== status) {
        return false;
      }
      if (type !== 'semua' && getArticleType(article) !== type) {
        return false;
      }
      if (category !== 'Semua' && article.kategori !== category) {
        return false;
      }
      if (q) {
        const haystack =
          `${article.judul} ${article.kategori} ${article.isi} ${article.penulis}`.toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    })
    .sort(
      (a, b) =>
        parseSortableDateScore(b.tanggal) - parseSortableDateScore(a.tanggal),
    );
}

export function filterWorkPrograms(
  items: WorkProgram[],
  options: { query?: string; status?: WorkProgramStatus | 'Semua' } = {},
): WorkProgram[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const status = options.status ?? 'Semua';

  return sortByNewestDate(
    items.filter((item) => {
      if (status !== 'Semua' && item.status !== status) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.judul} ${item.bidang} ${item.ringkasan} ${item.penanggungJawab}`.toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    }),
  );
}

export function filterMeetingAgendas(
  items: MeetingAgenda[],
  options: { query?: string; status?: MeetingStatus | 'Semua' } = {},
): MeetingAgenda[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const status = options.status ?? 'Semua';

  return sortMeetingAgendasNewest(
    items.filter((item) => {
      if (status !== 'Semua' && item.status !== status) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.judul} ${item.tempat} ${item.pemimpin} ${item.ringkas} ${item.bulan}`.toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    }),
  );
}

export function filterLecturers(
  items: Lecturer[],
  options: {
    query?: string;
    konsentrasi?: 'Semua' | ConcentrationArea;
  } = {},
): Lecturer[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const konsentrasi = options.konsentrasi ?? 'Semua';

  return items.filter((item) => {
    if (konsentrasi !== 'Semua' && item.konsentrasi !== konsentrasi) {
      return false;
    }
    if (q) {
      const haystack =
        `${item.nama} ${item.jabatan} ${item.prodi} ${item.konsentrasi} ${item.keahlian.join(' ')} ${item.pendidikan} ${item.risetFokus}`.toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function filterAlumni(
  items: AlumniStory[],
  options: {
    query?: string;
    konsentrasi?: 'Semua' | ConcentrationArea;
  } = {},
): AlumniStory[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const konsentrasi = options.konsentrasi ?? 'Semua';

  return sortAlumniStoriesNewest(
    items.filter((item) => {
      if (konsentrasi !== 'Semua' && item.konsentrasi !== konsentrasi) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.nama} ${item.peran} ${item.perusahaan} ${item.konsentrasi ?? ''} ${item.capaian ?? ''} ${item.kutipan} ${item.angkatan ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    }),
  );
}

export type SearchResultType =
  | 'Profil'
  | 'Sistem Informasi'
  | 'Kalender Akademik'
  | 'Layanan'
  | 'Beasiswa'
  | 'Ormawa'
  | 'Artikel'
  | 'Proker'
  | 'Rapat'
  | 'Dosen'
  | 'Alumni'
  | 'Galeri'
  | 'Penelitian';

export interface GlobalSearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  matchedSnippet?: string;
  meta: string;
  view: AppView;
  sectionId?: string;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function clipAroundMatch(sentence: string, query: string, maxLen = 195): string {
  const clean = sentence.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) {
    return clean;
  }
  const idx = clean.toLowerCase().indexOf(query.toLowerCase());
  if (idx < 0) {
    return `${clean.slice(0, maxLen).trimEnd()}...`;
  }
  const start = Math.max(0, idx - 55);
  const end = Math.min(clean.length, idx + query.length + 125);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < clean.length ? '...' : '';
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

export function extractMatchingSentence(
  texts: (string | undefined)[],
  rawQuery: string,
  fallback = '',
): string {
  const q = rawQuery.trim();
  if (!q) {
    return fallback;
  }

  const allSentences: string[] = [];
  for (const block of texts) {
    if (!block) continue;
    const parts = block
      .split(/\r?\n+|(?<=[.!?])\s+/)
      .map((s) => s.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    allSentences.push(...parts);
  }

  const wordRegex = new RegExp(`\\b${escapeRegExp(q)}\\b`, 'i');
  const exactWordMatch = allSentences.find((sentence) => wordRegex.test(sentence));
  if (exactWordMatch) {
    return clipAroundMatch(exactWordMatch, q);
  }

  const lowerQ = q.toLowerCase();
  const partialMatch = allSentences.find((sentence) =>
    sentence.toLowerCase().includes(lowerQ),
  );
  if (partialMatch) {
    return clipAroundMatch(partialMatch, q);
  }

  return fallback;
}

export function searchSiteContent(
  query: string,
  data: {
    articles: Article[];
    prokers: WorkProgram[];
    agendas: MeetingAgenda[];
    lecturers: Lecturer[];
    alumni: AlumniStory[];
    galleryItems?: GalleryItem[];
    researchItems?: ResearchItem[];
    academicCalendar?: AcademicCalendarData;
    scholarships?: ScholarshipItem[];
    profile?: FacultyProfileInfo;
    goals?: string[];
  },
  typeFilter: SearchResultType | 'Semua' = 'Semua',
): GlobalSearchResult[] {
  const q = query.trim().toLowerCase();
  const wordRegex = q ? new RegExp(`\\b${escapeRegExp(q)}\\b`, 'i') : null;
  const results: GlobalSearchResult[] = [];
  const calendarData = data.academicCalendar ?? ACADEMIC_CALENDAR;
  const scholarshipData = data.scholarships ?? SCHOLARSHIPS;
  const profileData = data.profile ?? FACULTY_PROFILE_INFO;
  const goalsData = data.goals ?? FACULTY_GOALS;

  if (typeFilter === 'Semua' || typeFilter === 'Profil') {
    const historyTexts = [
      profileData.namaResmi,
      profileData.kampus,
      profileData.akreditasiInstitusi,
      profileData.pendiri,
      ...FACULTY_HISTORY_PARAGRAPHS,
      ...FACULTY_HISTORY_MILESTONES.map((m) => `${m.tahun} — ${m.judul}. ${m.ringkas}`),
      ...goalsData,
      'Profil, sejarah fakultas, visi, misi, tujuan, dan pimpinan Fakultas Ilmu Komputer.',
    ];
    if (!q || historyTexts.join(' ').toLowerCase().includes(q)) {
      const defaultSub =
        'Sejarah pendirian Universitas Jayabaya (1958), AMIK/STMIK (1996–2006), Visi, Misi, Tujuan & Pimpinan Fakultas.';
      results.push({
        id: 'profil-sejarah-fakultas',
        type: 'Profil',
        title: 'Profil & Sejarah Fakultas Ilmu Komputer Universitas Jayabaya',
        subtitle: defaultSub,
        matchedSnippet: q ? extractMatchingSentence(historyTexts, q, defaultSub) : defaultSub,
        meta: profileData.akreditasiInstitusi,
        view: { name: 'profil' },
      });
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Kalender Akademik') {
    const extraCalendarRows = (calendarData.extraSections ?? []).flatMap((sec) => sec.rows);
    const allCalendarRows = [
      ...calendarData.praSemester,
      ...calendarData.kegiatanAkademik,
      ...calendarData.batasPelaporan,
      ...calendarData.hariLibur,
      ...extraCalendarRows,
    ];
    const introBlob = `${calendarData.judul}. ${calendarData.intro} ${calendarData.catatanPenutup} ${calendarData.penetapan}`;
    if (!q || introBlob.toLowerCase().includes(q)) {
      results.push({
        id: 'kalender-akademik-overview',
        type: 'Kalender Akademik',
        title: calendarData.judul,
        subtitle: calendarData.intro,
        matchedSnippet: q
          ? extractMatchingSentence([introBlob], q, calendarData.intro)
          : calendarData.intro,
        meta: calendarData.penetapan,
        view: { name: 'kalender-akademik' },
      });
    }

    for (const row of allCalendarRows) {
      const sentence = `${row.bagian}: ${row.kegiatan} pada ${row.periode}.`;
      if (q && sentence.toLowerCase().includes(q)) {
        results.push({
          id: `kal-${row.id}`,
          type: 'Kalender Akademik',
          title: row.kegiatan,
          subtitle: sentence,
          matchedSnippet: sentence,
          meta: `${row.bagian} · ${row.periode}`,
          view: { name: 'kalender-akademik' },
        });
      }
    }

    const antaraBlob = `C. Semester Antara (${calendarData.semesterAntara.periode}): ${calendarData.semesterAntara.rincian.join(' ')}`;
    if (q && antaraBlob.toLowerCase().includes(q)) {
      results.push({
        id: 'kal-semester-antara',
        type: 'Kalender Akademik',
        title: `C. Semester Antara (${calendarData.semesterAntara.periode})`,
        subtitle: calendarData.semesterAntara.rincian.join(' '),
        matchedSnippet: extractMatchingSentence(
          calendarData.semesterAntara.rincian.map(
            (r) => `Semester Antara (${calendarData.semesterAntara.periode}): ${r}`,
          ),
          q,
          calendarData.semesterAntara.rincian[0] ?? '',
        ),
        meta: calendarData.judul,
        view: { name: 'kalender-akademik' },
      });
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Sistem Informasi') {
    const prodiTexts = [
      STUDY_PROGRAM.nama,
      STUDY_PROGRAM.ringkasan,
      `Konsentrasi keahlian: ${STUDY_PROGRAM.konsentrasi.join(', ')}.`,
      `Prospek karier lulusan: ${STUDY_PROGRAM.prospekKarier.join(', ')}.`,
      STUDY_PROGRAM.laboratorium,
    ];
    if (!q || prodiTexts.join(' ').toLowerCase().includes(q)) {
      results.push({
        id: 'si-overview',
        type: 'Sistem Informasi',
        title: 'Program Studi S1 Sistem Informasi (S.Kom.)',
        subtitle: STUDY_PROGRAM.ringkasan,
        matchedSnippet: q
          ? extractMatchingSentence(prodiTexts, q, STUDY_PROGRAM.ringkasan)
          : STUDY_PROGRAM.ringkasan,
        meta: `${STUDY_PROGRAM.akreditasi} · ${STUDY_PROGRAM.sksTotal} SKS`,
        view: { name: 'sistem-informasi' },
      });
    }

    for (const career of SI_CAREER_DETAILS) {
      const texts = [
        `${career.peran} (${career.bidang}) di ${career.industriSasaran}.`,
        career.ringkasan,
        `Perangkat utama: ${career.perangkatUtama.join(', ')}.`,
      ];
      if (q && texts.join(' ').toLowerCase().includes(q)) {
        results.push({
          id: career.id,
          type: 'Sistem Informasi',
          title: `Prospek Kerja: ${career.peran}`,
          subtitle: career.ringkasan,
          matchedSnippet: extractMatchingSentence(texts, q, career.ringkasan),
          meta: career.industriSasaran,
          view: { name: 'sistem-informasi' },
        });
      }
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Artikel') {
    const matchedArticles = filterArticles(data.articles, {
      status: 'terbit',
      query: q,
    });
    for (const art of matchedArticles) {
      const defaultSub = getExcerpt(art.isi, 110);
      results.push({
        id: art.id,
        type: 'Artikel',
        title: art.judul,
        subtitle: defaultSub,
        matchedSnippet: q
          ? extractMatchingSentence(
              [art.judul, art.caption, art.isi, `Kategori berita: ${art.kategori}.`, `Penulis: ${art.penulis}.`],
              q,
              defaultSub,
            )
          : defaultSub,
        meta: `${art.kategori} · ${formatTanggalIndonesia(art.tanggal)}`,
        view: { name: 'article-detail', slug: art.slug },
      });
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Proker') {
    const matchedProker = filterWorkPrograms(data.prokers, { query: q });
    for (const pk of matchedProker) {
      const texts = [
        `${pk.judul} (${pk.bidang}, ${pk.tanggal}).`,
        pk.ringkasan,
        `Status program: ${pk.status}.`,
        `Penanggung jawab: ${pk.penanggungJawab}.`,
        `Sasaran peserta: ${pk.targetPeserta}.`,
      ];
      results.push({
        id: pk.id,
        type: 'Proker',
        title: pk.judul,
        subtitle: pk.ringkasan,
        matchedSnippet: q
          ? extractMatchingSentence(texts, q, pk.ringkasan)
          : pk.ringkasan,
        meta: `${pk.bidang} · ${pk.status} · ${pk.tanggal}`,
        view: { name: 'proker' },
      });
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Rapat') {
    const matchedAgendas = filterMeetingAgendas(data.agendas, { query: q });
    for (const ag of matchedAgendas) {
      const texts = [
        `${ag.judul} pada ${ag.hari} ${ag.bulan} ${ag.tahun} di ${ag.tempat}.`,
        ag.ringkas,
        `Status agenda: ${ag.status}.`,
        `Dipimpin oleh ${ag.pemimpin}.`,
      ];
      results.push({
        id: ag.id,
        type: 'Rapat',
        title: ag.judul,
        subtitle: ag.ringkas,
        matchedSnippet: q
          ? extractMatchingSentence(texts, q, ag.ringkas)
          : ag.ringkas,
        meta: `${ag.hari} ${ag.bulan} ${ag.tahun} · ${ag.tempat}`,
        view: { name: 'rapat' },
      });
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Dosen') {
    const matchedLecturers = filterLecturers(data.lecturers, { query: q });
    for (const dsn of matchedLecturers) {
      const texts = [
        `${dsn.nama} — ${dsn.jabatan} (${dsn.nidn}).`,
        `Pendidikan: ${dsn.pendidikan}.`,
        `Konsentrasi: ${dsn.konsentrasi}.`,
        `Fokus riset: ${dsn.risetFokus}.`,
        `Keahlian: ${dsn.keahlian.join(', ')}.`,
      ];
      results.push({
        id: dsn.id,
        type: 'Dosen',
        title: dsn.nama,
        subtitle: dsn.jabatan,
        matchedSnippet: q
          ? extractMatchingSentence(texts, q, dsn.jabatan)
          : dsn.jabatan,
        meta: 'Fakultas Ilmu Komputer',
        view: { name: 'dosen' },
      });
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Alumni') {
    const matchedAlumni = filterAlumni(data.alumni, { query: q });
    for (const al of matchedAlumni) {
      const roleCompany = [al.peran, al.perusahaan].filter(Boolean).join(' · ');
      const texts = [
        `${al.nama} — ${roleCompany}${al.angkatan ? ` (${al.angkatan})` : ''}.`,
        al.kutipan,
      ];
      results.push({
        id: al.id,
        type: 'Alumni',
        title: al.nama,
        subtitle: roleCompany || al.kutipan,
        matchedSnippet: q
          ? extractMatchingSentence(texts, q, al.kutipan)
          : al.kutipan,
        meta: al.angkatan ? `${roleCompany} · ${al.angkatan}` : roleCompany,
        view: { name: 'alumni' },
      });
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Beasiswa') {
    for (const bea of scholarshipData) {
      const texts = [
        `${bea.nama} (${bea.kategori}) oleh ${bea.penyelenggara}.`,
        bea.ringkas,
        ...bea.manfaat,
        ...bea.syaratUtama,
      ];
      if (!q || texts.join(' ').toLowerCase().includes(q)) {
        results.push({
          id: bea.id,
          type: 'Beasiswa',
          title: bea.nama,
          subtitle: bea.ringkas,
          matchedSnippet: q
            ? extractMatchingSentence(texts, q, bea.ringkas)
            : bea.ringkas,
          meta: `${bea.kategori} · ${bea.penyelenggara}`,
          view: { name: 'beasiswa' },
        });
      }
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Ormawa') {
    for (const org of STUDENT_ORGANIZATIONS) {
      const texts = [
        `${org.singkatan} — ${org.nama} (${org.jenis}).`,
        org.deskripsi,
        ...(org.komisi ?? []),
        ...org.kegiatanUtama,
      ];
      if (!q || texts.join(' ').toLowerCase().includes(q)) {
        results.push({
          id: org.id,
          type: 'Ormawa',
          title: `${org.singkatan} — ${org.nama}`,
          subtitle: org.deskripsi,
          matchedSnippet: q
            ? extractMatchingSentence(texts, q, org.deskripsi)
            : org.deskripsi,
          meta: org.jenis,
          view: { name: 'ormawa' },
        });
      }
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Layanan') {
    for (const srv of DIGITAL_SERVICES) {
      const texts = [
        `${srv.nama} (${srv.kategori}).`,
        srv.deskripsi,
        `Fitur utama: ${srv.fiturUtama.join(', ')}.`,
      ];
      if (!q || texts.join(' ').toLowerCase().includes(q)) {
        results.push({
          id: srv.id,
          type: 'Layanan',
          title: srv.nama,
          subtitle: srv.deskripsi,
          matchedSnippet: q
            ? extractMatchingSentence(texts, q, srv.deskripsi)
            : srv.deskripsi,
          meta: `${srv.kategori} · Tautan Eksternal Jayabaya`,
          view: { name: 'layanan' },
        });
      }
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Galeri') {
    for (const item of data.galleryItems ?? []) {
      const texts = [item.judul, item.kategori, item.caption];
      if (!q || texts.join(' ').toLowerCase().includes(q)) {
        results.push({
          id: item.id,
          type: 'Galeri',
          title: item.judul,
          subtitle: item.caption || item.kategori,
          matchedSnippet: q
            ? extractMatchingSentence(texts, q, item.caption || item.judul)
            : item.caption || item.kategori,
          meta: `${item.kategori} · ${formatTanggalIndonesia(item.tanggal)}`,
          view: { name: 'galeri' },
        });
      }
    }
  }

  if (typeFilter === 'Semua' || typeFilter === 'Penelitian') {
    for (const item of data.researchItems ?? []) {
      const texts = [item.judul, item.penulis, item.jenis, item.publikasi, item.abstrak];
      if (!q || texts.join(' ').toLowerCase().includes(q)) {
        results.push({
          id: item.id,
          type: 'Penelitian',
          title: item.judul,
          subtitle: `${item.penulis} (${item.tahun})`,
          matchedSnippet: q
            ? extractMatchingSentence(texts, q, item.abstrak || item.publikasi)
            : item.publikasi || item.abstrak,
          meta: `${item.jenis} · ${item.tahun}`,
          view: { name: 'penelitian' },
        });
      }
    }
  }

  if (!wordRegex) {
    return results;
  }

  // # Prioritaskan kecocokan kata utuh pada judul atau kalimat agar hasil relevan muncul paling atas
  return results.sort((a, b) => {
    const score = (item: GlobalSearchResult) => {
      let s = 0;
      if (wordRegex.test(item.title)) s += 3;
      if (item.matchedSnippet && wordRegex.test(item.matchedSnippet)) s += 2;
      if (item.title.toLowerCase().includes(q)) s += 1;
      return s;
    };
    return score(b) - score(a);
  });
}

export function computeAdminStats(
  articles: Article[],
  announcements: AnnouncementItem[] = [],
  lecturers: Lecturer[] = [],
  alumni: AlumniStory[] = [],
): AdminStats {
  const artikelTerbit = articles.filter((a) => a.status === 'terbit').length;
  const artikelDraf = articles.filter((a) => a.status === 'draf').length;

  return {
    totalArtikel: articles.length,
    artikelTerbit,
    artikelDraf,
    totalPengumuman: announcements.length,
    totalDosen: lecturers.length,
    totalAlumni: alumni.length,
  };
}

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export function validateArticleInput(
  input: ArticleFormInput,
): FieldErrors<'judul' | 'kategori' | 'tanggal' | 'status' | 'isi'> {
  const errors: FieldErrors<'judul' | 'kategori' | 'tanggal' | 'status' | 'isi'> = {};

  const judul = input.judul.trim();
  if (!judul) {
    errors.judul = 'Judul artikel wajib diisi.';
  } else if (judul.length < 6) {
    errors.judul = 'Judul minimal 6 karakter.';
  } else if (judul.length > 200) {
    errors.judul = 'Judul maksimal 200 karakter.';
  }

  if (!ARTICLE_CATEGORIES.includes(input.kategori)) {
    errors.kategori = 'Pilih kategori artikel yang valid.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.tanggal)) {
    errors.tanggal = 'Format tanggal harus YYYY-MM-DD.';
  }

  if (input.status !== 'terbit' && input.status !== 'draf') {
    errors.status = 'Pilih status terbit atau draf.';
  }

  const isi = input.isi.trim();
  if (!isi) {
    errors.isi = 'Isi artikel wajib diisi.';
  } else if (isi.length < 20) {
    errors.isi = 'Isi artikel minimal 20 karakter.';
  }

  return errors;
}

export function generateUniqueSlug(
  title: string,
  existingArticles: Article[],
  excludeId?: string,
): string {
  const base = slugify(title) || 'artikel-fakultas';
  let candidate = base;
  let suffix = 2;

  while (
    existingArticles.some((a) => a.slug === candidate && a.id !== excludeId)
  ) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

export function upsertArticle(
  articles: Article[],
  input: ArticleFormInput,
  editingId?: string,
): { articles: Article[]; saved: Article } {
  const slug = generateUniqueSlug(input.judul, articles, editingId);
  const existing = editingId
    ? articles.find((a) => a.id === editingId)
    : undefined;

  const saved: Article = {
    id: existing ? existing.id : `art-${Date.now()}`,
    slug,
    judul: input.judul.trim(),
    tipe: input.tipe === 'berita' ? 'berita' : existing?.tipe === 'berita' && !input.tipe ? 'berita' : 'artikel',
    kategori: input.kategori,
    isi: input.isi.trim(),
    foto: input.foto.trim(),
    caption: input.caption?.trim() || undefined,
    penulis:
      input.penulis?.trim() ||
      existing?.penulis ||
      'Admin Fakultas Ilmu Komputer',
    status: input.status,
    tanggal: input.tanggal,
    ketuaPelaksana:
      input.kategori === 'Pengabdian' ? input.ketuaPelaksana?.trim() || undefined : undefined,
    tahunPkm:
      input.kategori === 'Pengabdian' && typeof input.tahunPkm === 'number'
        ? input.tahunPkm
        : undefined,
  };

  if (existing) {
    return {
      articles: articles.map((a) => (a.id === existing.id ? saved : a)),
      saved,
    };
  }

  return {
    articles: [saved, ...articles],
    saved,
  };
}

export function deleteArticleById(articles: Article[], id: string): Article[] {
  return articles.filter((a) => a.id !== id);
}

export interface RouteSuggestion {
  path: string;
  labelId: string;
  labelEn: string;
  view: AppView;
  aliases?: string[];
}

const KNOWN_ROUTE_SUGGESTIONS: RouteSuggestion[] = [
  { path: '/', labelId: 'Beranda', labelEn: 'Home', view: { name: 'home' }, aliases: ['home', 'index'] },
  { path: '/profil', labelId: 'Profil & Sejarah', labelEn: 'Profile & History', view: { name: 'profil' }, aliases: ['profile', 'sejarah', 'tentang'] },
  { path: '/prodi/sistem-informasi', labelId: 'S1 Sistem Informasi', labelEn: 'Information Systems', view: { name: 'sistem-informasi' }, aliases: ['prodi', 'si', 'sistem-informasi', 'jurusan'] },
  { path: '/kalender-akademik', labelId: 'Kalender Akademik', labelEn: 'Academic Calendar', view: { name: 'kalender-akademik' }, aliases: ['kalender', 'kalendar', 'jadwal', 'academic-calendar'] },
  { path: '/artikel', labelId: 'Artikel & Berita', labelEn: 'Articles & News', view: { name: 'articles' }, aliases: ['berita', 'news', 'blog', 'article'] },
  { path: '/proker', labelId: 'Program Kerja', labelEn: 'Work Programs', view: { name: 'proker' }, aliases: ['program-kerja', 'kegiatan'] },
  { path: '/rapat', labelId: 'Agenda Rapat', labelEn: 'Meeting Agendas', view: { name: 'rapat' }, aliases: ['agenda', 'meeting'] },
  { path: '/dosen', labelId: 'Dosen & Pengajar', labelEn: 'Faculty Members', view: { name: 'dosen' }, aliases: ['lecturer', 'pengajar', 'staff'] },
  { path: '/alumni', labelId: 'Ikatan Alumni', labelEn: 'Alumni Network', view: { name: 'alumni' }, aliases: ['ikafik', 'lulusan'] },
  { path: '/beasiswa', labelId: 'Informasi Beasiswa', labelEn: 'Scholarships', view: { name: 'beasiswa' }, aliases: ['scholarship', 'kip', 'kjmu'] },
  { path: '/ormawa', labelId: 'Organisasi Mahasiswa', labelEn: 'Student Organizations', view: { name: 'ormawa' }, aliases: ['sema', 'bpm', 'hmsi', 'organisasi', 'ukm'] },
  { path: '/layanan', labelId: 'Layanan Digital', labelEn: 'Digital Services', view: { name: 'layanan' }, aliases: ['siakad', 'lms', 'elearning', 'pmb', 'perpustakaan'] },
  { path: '/galeri', labelId: 'Galeri Kampus', labelEn: 'Campus Gallery', view: { name: 'galeri' }, aliases: ['gallery', 'foto', 'dokumentasi'] },
  { path: '/penelitian', labelId: 'Penelitian & PKM', labelEn: 'Research & Community', view: { name: 'penelitian' }, aliases: ['riset', 'publikasi', 'pkm', 'jurnal', 'research'] },
  { path: '/kontak', labelId: 'Kontak & Lokasi', labelEn: 'Contact & Location', view: { name: 'kontak' }, aliases: ['contact', 'alamat', 'hubungi', 'lokasi'] },
  { path: '/admin', labelId: 'Portal Admin', labelEn: 'Admin Portal', view: { name: 'admin' }, aliases: ['admim', 'admn', 'administrator', 'cms', 'login', 'dashboard'] },
];

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  let curr = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

// # Saran halaman terdekat saat pengguna salah ketik URL (mis. /admim -> /admin, /kalendar -> /kalender-akademik)
export function suggestClosestRoutes(rawPath: string, limit = 3): RouteSuggestion[] {
  const clean = (rawPath || '')
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .split('/')[0] ?? '';

  if (!clean || clean.length < 2) return [];

  const scored: { item: RouteSuggestion; score: number }[] = [];
  for (const item of KNOWN_ROUTE_SUGGESTIONS) {
    if (item.path === '/') continue;
    const candidates = [
      item.path.replace(/^\/+/, '').split('/')[0] ?? '',
      item.path.replace(/^\/+/, '').replace(/\//g, '-'),
      ...(item.aliases ?? []),
    ].filter(Boolean);

    let bestScore = Infinity;
    for (const candidate of candidates) {
      if (candidate === clean) {
        bestScore = 0;
        break;
      }
      if (candidate.startsWith(clean) || clean.startsWith(candidate)) {
        bestScore = Math.min(bestScore, Math.abs(candidate.length - clean.length) * 0.6);
      } else {
        const dist = levenshteinDistance(clean, candidate);
        const maxAllowed = Math.max(2, Math.floor(Math.max(clean.length, candidate.length) * 0.45));
        if (dist <= maxAllowed) {
          bestScore = Math.min(bestScore, dist);
        }
      }
    }

    if (bestScore < Infinity) {
      scored.push({ item, score: bestScore });
    }
  }

  return scored
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}


