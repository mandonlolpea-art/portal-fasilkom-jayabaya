// # File pengujian otomatis (unit test) untuk memastikan fungsi filter, routing URL, dan validasi data bekerja benar
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARTICLE_CATEGORIES,
  computeAdminStats,
  deleteArticleById,
  estimateReadMinutes,
  extractMatchingSentence,
  filterAlumni,
  filterArticles,
  filterLecturers,
  filterMeetingAgendas,
  filterWorkPrograms,
  formatTanggalIndonesia,
  generateUniqueSlug,
  paginateItems,
  parsePathname,
  searchSiteContent,
  slugify,
  splitParagraphs,
  suggestClosestRoutes,
  upsertArticle,
  validateArticleInput,
  viewToPathname,
} from './articleStore';
import { validateIkatanAlumniForm } from './adminFormValidation';
import {
  parseSortableDateScore,
  sortAlumniStoriesNewest,
  sortByNewestDate,
  sortMeetingAgendasNewest,
} from './dateSort';
import { getAcademicCalendarMonths } from './calendarMonths';
import { getTranslation } from './i18n';
import {
  ACADEMIC_CALENDAR,
  ALUMNI_STORIES,
  CAMPUS_OVERVIEW_PHOTOS,
  DIGITAL_SERVICES,
  FACULTY_GOALS,
  FACULTY_HIGHLIGHTS,
  FACULTY_HISTORY_MILESTONES,
  INITIAL_ARTICLES,
  LECTURERS,
  MEETING_AGENDAS,
  SCHOLARSHIPS,
  STUDENT_ORGANIZATIONS,
  WORK_PROGRAMS,
} from '../data/facultyData';
import type { Article } from '../types/faculty';

const sampleArticles: Article[] = [
  {
    id: '1',
    slug: 'juara-hackathon',
    judul: 'Juara Hackathon Nasional',
    kategori: 'Prestasi',
    isi: 'Paragraf pertama tentang lomba.\n\nParagraf kedua tentang tim.',
    foto: '/images/mahasiswa-fik-unjaya.jpg',
    penulis: 'Humas',
    status: 'terbit',
    tanggal: '2026-11-03',
  },
  {
    id: '2',
    slug: 'draf-panduan',
    judul: 'Draf Panduan Skripsi',
    kategori: 'Akademik',
    isi: 'Konten draf panduan tugas akhir mahasiswa semester genap.',
    foto: '/images/lab-software-fik.jpg',
    penulis: 'Akademik',
    status: 'draf',
    tanggal: '2026-10-15',
  },
];

test('parsePathname and viewToPathname map all faculty routes, Sistem Informasi prodi, and hidden /admin URL', () => {
  assert.deepEqual(parsePathname('/'), { name: 'home' });
  assert.deepEqual(parsePathname('/profil'), { name: 'profil' });
  assert.deepEqual(parsePathname('/sejarah'), { name: 'profil' });
  assert.deepEqual(parsePathname('/prodi/sistem-informasi'), {
    name: 'sistem-informasi',
  });
  assert.deepEqual(parsePathname('/prodi'), { name: 'sistem-informasi' });
  assert.deepEqual(parsePathname('/sistem-informasi'), {
    name: 'sistem-informasi',
  });
  assert.deepEqual(parsePathname('/kalender-akademik'), {
    name: 'kalender-akademik',
  });
  assert.deepEqual(parsePathname('/akademik/kalender-akademik'), {
    name: 'kalender-akademik',
  });
  assert.deepEqual(parsePathname('/artikel'), { name: 'articles' });
  assert.deepEqual(parsePathname('/artikel/juara-hackathon'), {
    name: 'article-detail',
    slug: 'juara-hackathon',
  });
  assert.deepEqual(parsePathname('/proker'), { name: 'proker' });
  assert.deepEqual(parsePathname('/rapat'), { name: 'rapat' });
  assert.deepEqual(parsePathname('/beasiswa'), { name: 'beasiswa' });
  assert.deepEqual(parsePathname('/kemahasiswaan/beasiswa'), { name: 'beasiswa' });
  assert.deepEqual(parsePathname('/ormawa'), { name: 'ormawa' });
  assert.deepEqual(parsePathname('/kemahasiswaan/ormawa'), { name: 'ormawa' });
  assert.deepEqual(parsePathname('/layanan'), { name: 'layanan' });
  assert.deepEqual(parsePathname('/layanan-digital'), { name: 'layanan' });
  assert.deepEqual(parsePathname('/dosen'), { name: 'dosen' });
  assert.deepEqual(parsePathname('/alumni'), { name: 'alumni' });
  assert.deepEqual(parsePathname('/ikatan-alumni'), { name: 'alumni' });
  assert.deepEqual(parsePathname('/kemahasiswaan/ikatan-alumni'), { name: 'alumni' });
  assert.deepEqual(parsePathname('/kontak'), { name: 'kontak' });
  assert.deepEqual(parsePathname('/admin'), { name: 'admin' });
  assert.deepEqual(parsePathname('/admin/login'), { name: 'admin' });
  assert.deepEqual(parsePathname('/halaman-tidak-ada'), {
    name: 'not-found',
    path: '/halaman-tidak-ada',
  });

  assert.equal(
    viewToPathname({ name: 'not-found', path: '/halaman-tidak-ada' }),
    '/halaman-tidak-ada',
  );
  assert.equal(
    viewToPathname({ name: 'sistem-informasi' }),
    '/prodi/sistem-informasi',
  );
  assert.equal(viewToPathname({ name: 'kalender-akademik' }), '/kalender-akademik');
  assert.equal(viewToPathname({ name: 'profil' }), '/profil');
  assert.equal(viewToPathname({ name: 'layanan' }), '/layanan');
  assert.equal(viewToPathname({ name: 'beasiswa' }), '/beasiswa');
  assert.equal(viewToPathname({ name: 'ormawa' }), '/ormawa');
  assert.equal(viewToPathname({ name: 'proker' }), '/proker');
  assert.equal(viewToPathname({ name: 'admin' }), '/admin');
});

test('slugify and formatTanggalIndonesia produce clean Indonesian outputs', () => {
  assert.equal(slugify('Juara I Hackathon AI 2026!'), 'juara-i-hackathon-ai-2026');
  assert.equal(formatTanggalIndonesia('2026-11-03'), '3 November 2026');
  assert.equal(formatTanggalIndonesia('2026-01-12'), '12 Januari 2026');
});

test('splitParagraphs and estimateReadMinutes work on multi-paragraph content', () => {
  const paras = splitParagraphs('Satu.\n\nDua.\n\nTiga.');
  assert.equal(paras.length, 3);
  assert.equal(estimateReadMinutes('kata '.repeat(370)), 3);
});

test('filterArticles filters by status, category, and query sorted newest first', () => {
  const publishedOnly = filterArticles(sampleArticles, { status: 'terbit' });
  assert.equal(publishedOnly.length, 1);
  assert.equal(publishedOnly[0].id, '1');

  const academicAll = filterArticles(sampleArticles, {
    category: 'Akademik',
    status: 'semua',
  });
  assert.equal(academicAll.length, 1);
  assert.equal(academicAll[0].id, '2');

  const searched = filterArticles(sampleArticles, {
    query: 'hackathon',
    status: 'semua',
  });
  assert.equal(searched.length, 1);
});

test('filterWorkPrograms, filterMeetingAgendas, filterLecturers, and filterAlumni support search and concentration filter', () => {
  const proker = filterWorkPrograms(WORK_PROGRAMS, {
    query: 'audit',
    status: 'Berjalan',
  });
  assert.equal(proker.length, 1);

  const rapat = filterMeetingAgendas(MEETING_AGENDAS, {
    query: 'akreditasi',
    status: 'Terlaksana',
  });
  assert.equal(rapat.length, 1);

  const dosen = filterLecturers(LECTURERS, {
    query: 'cobit',
    konsentrasi: 'Enterprise & Tata Kelola TI',
  });
  assert.equal(dosen.length, 1);
  assert.ok(LECTURERS.every((l) => l.foto === ''));

  const alumni = filterAlumni(ALUMNI_STORIES, {
    query: 'logistik',
  });
  assert.equal(alumni.length, 1);
  assert.ok(ALUMNI_STORIES.every((a) => a.foto === ''));
});

test('searchSiteContent finds matching items across Sistem Informasi, Artikel, Proker, Rapat, Dosen, and Alumni', () => {
  const siMatches = searchSiteContent('Systems Analyst', {
    articles: INITIAL_ARTICLES,
    prokers: WORK_PROGRAMS,
    agendas: MEETING_AGENDAS,
    lecturers: LECTURERS,
    alumni: ALUMNI_STORIES,
  });
  assert.ok(siMatches.some((r) => r.type === 'Sistem Informasi'));

  const alumniMatch = searchSiteContent(
    'Nadia',
    {
      articles: INITIAL_ARTICLES,
      prokers: WORK_PROGRAMS,
      agendas: MEETING_AGENDAS,
      lecturers: LECTURERS,
      alumni: ALUMNI_STORIES,
    },
    'Alumni',
  );
  assert.equal(alumniMatch.length, 1);
  assert.equal(alumniMatch[0].view.name, 'alumni');
});

test('validateArticleInput rejects missing or invalid fields without fallback', () => {
  const invalid = validateArticleInput({
    judul: '',
    kategori: 'Kegiatan',
    isi: 'pendek',
    foto: '',
    status: 'terbit',
    tanggal: 'invalid-date',
  });
  assert.ok(invalid.judul);
  assert.ok(invalid.isi);
  assert.ok(invalid.tanggal);

  const valid = validateArticleInput({
    judul: 'Workshop Cloud Engineering',
    kategori: 'Kegiatan',
    isi: 'Materi workshop membahas container dan orkestrasi layanan web modern.',
    foto: '/images/lab-software-fik.jpg',
    status: 'terbit',
    tanggal: '2026-11-30',
  });
  assert.deepEqual(valid, {});
});

test('upsertArticle, deleteArticleById, generateUniqueSlug, and computeAdminStats stay consistent', () => {
  const slug = generateUniqueSlug('Juara Hackathon', sampleArticles);
  assert.equal(slug, 'juara-hackathon-2');

  const created = upsertArticle(sampleArticles, {
    judul: 'Seminar Tata Kelola TI',
    kategori: 'Kegiatan',
    isi: 'Pembahasan praktik terbaik tata kelola sistem informasi perusahaan.',
    foto: '/images/gedung-kampus-pulomas.png',
    status: 'terbit',
    tanggal: '2026-11-29',
  });
  assert.equal(created.articles.length, 3);
  assert.equal(created.articles[0].slug, 'seminar-tata-kelola-ti');

  const updated = upsertArticle(
    created.articles,
    {
      judul: 'Seminar Tata Kelola TI Nasional',
      kategori: 'Akademik',
      isi: 'Pembahasan praktik terbaik tata kelola sistem informasi dan audit.',
      foto: '/images/gedung-kampus-pulomas.png',
      status: 'draf',
      tanggal: '2026-11-29',
    },
    created.saved.id,
  );
  assert.equal(updated.articles.length, 3);
  assert.equal(updated.saved.status, 'draf');

  const stats = computeAdminStats(updated.articles, [], LECTURERS, ALUMNI_STORIES);
  assert.deepEqual(stats, {
    totalArtikel: 3,
    artikelTerbit: 1,
    artikelDraf: 2,
    totalPengumuman: 0,
    totalDosen: LECTURERS.length,
    totalAlumni: ALUMNI_STORIES.length,
  });

  const afterDelete = deleteArticleById(updated.articles, created.saved.id);
  assert.equal(afterDelete.length, 2);
});

test('ARTICLE_CATEGORIES and INITIAL_ARTICLES contain only Artikel & Berita categories without Pengumuman and 12 published articles', () => {
  assert.deepEqual(ARTICLE_CATEGORIES, ['Kegiatan', 'Prestasi', 'Akademik', 'Pengabdian']);

  const published = filterArticles(INITIAL_ARTICLES, { status: 'terbit' });
  assert.equal(published.length, 12);
  assert.ok(
    INITIAL_ARTICLES.every((item) => ARTICLE_CATEGORIES.includes(item.kategori)),
  );

  // Pastikan field tambahan PKM tersimpan saat kategori Pengabdian dipilih dan dibersihkan saat kategori lain
  const pkmCreated = upsertArticle(sampleArticles, {
    judul: 'Pelatihan Digital UMKM Pulomas',
    tipe: 'berita',
    kategori: 'Pengabdian',
    isi: 'Dosen dan mahasiswa FIK Unjaya melaksanakan pendampingan digitalisasi bagi pelaku UMKM sekitar kampus.',
    foto: '/images/gedung-kampus-pulomas.png',
    status: 'terbit',
    tanggal: '2026-12-10',
    ketuaPelaksana: 'Dr. Ratna Sari Dewi, M.T.',
    tahunPkm: 2026,
  });
  assert.equal(pkmCreated.saved.ketuaPelaksana, 'Dr. Ratna Sari Dewi, M.T.');
  assert.equal(pkmCreated.saved.tahunPkm, 2026);

  const nonPkm = upsertArticle(
    pkmCreated.articles,
    {
      judul: 'Pelatihan Digital UMKM Pulomas',
      tipe: 'berita',
      kategori: 'Kegiatan',
      isi: 'Dosen dan mahasiswa FIK Unjaya melaksanakan pendampingan digitalisasi bagi pelaku UMKM sekitar kampus.',
      foto: '/images/gedung-kampus-pulomas.png',
      status: 'terbit',
      tanggal: '2026-12-10',
      ketuaPelaksana: 'Dr. Ratna Sari Dewi, M.T.',
      tahunPkm: 2026,
    },
    pkmCreated.saved.id,
  );
  assert.equal(nonPkm.saved.ketuaPelaksana, undefined);
  assert.equal(nonPkm.saved.tahunPkm, undefined);
});

test('campus overview photos, scholarships (KIP, KJMU, Yayasan), and Senat-only student organization are configured and searchable', () => {
  assert.equal(CAMPUS_OVERVIEW_PHOTOS.length, 3);
  assert.ok(CAMPUS_OVERVIEW_PHOTOS.every((p) => Boolean(p.foto)));

  const scholarshipText = SCHOLARSHIPS.map((s) => s.nama).join(' ').toLowerCase();
  assert.ok(scholarshipText.includes('kip'));
  assert.ok(scholarshipText.includes('kjmu'));
  assert.ok(scholarshipText.includes('yayasan'));

  assert.equal(STUDENT_ORGANIZATIONS.length, 1);
  assert.equal(STUDENT_ORGANIZATIONS[0].singkatan, 'SEMA FIK');
  assert.ok(STUDENT_ORGANIZATIONS[0].nama.toLowerCase().includes('senat'));

  const kipMatches = searchSiteContent(
    'KIP',
    {
      articles: INITIAL_ARTICLES,
      prokers: WORK_PROGRAMS,
      agendas: MEETING_AGENDAS,
      lecturers: LECTURERS,
      alumni: ALUMNI_STORIES,
    },
    'Beasiswa',
  );
  assert.equal(kipMatches.length, 1);
  assert.equal(kipMatches[0].view.name, 'beasiswa');

  const ormawaMatches = searchSiteContent(
    'Senat',
    {
      articles: INITIAL_ARTICLES,
      prokers: WORK_PROGRAMS,
      agendas: MEETING_AGENDAS,
      lecturers: LECTURERS,
      alumni: ALUMNI_STORIES,
    },
    'Ormawa',
  );
  assert.equal(ormawaMatches.length, 1);
  assert.equal(ormawaMatches[0].view.name, 'ormawa');
});

test('digital services expose official Universitas Jayabaya portals (SIAKAD, LMS, E-Library, PMB) and search matches Layanan', () => {
  const urls = DIGITAL_SERVICES.map((s) => s.url);
  assert.ok(urls.includes('https://pmb.jayabaya.ac.id/'));
  assert.ok(urls.includes('https://rpl.jayabaya.ac.id/'));
  assert.ok(urls.includes('https://mahasiswa.jayabaya.ac.id/'));
  assert.ok(urls.includes('https://elearning.jayabaya.ac.id/'));
  assert.ok(urls.includes('https://dosen.jayabaya.ac.id/'));
  assert.ok(urls.includes('https://pustaka.jayabaya.ac.id/'));

  const siakadMatches = searchSiteContent(
    'SIAKAD',
    {
      articles: INITIAL_ARTICLES,
      prokers: WORK_PROGRAMS,
      agendas: MEETING_AGENDAS,
      lecturers: LECTURERS,
      alumni: ALUMNI_STORIES,
    },
    'Layanan',
  );
  assert.equal(siakadMatches.length, 2);
  assert.ok(siakadMatches.every((m) => m.view.name === 'layanan'));
});

test('3-metric highlights match layout, prodi career COBIT search works, and /profil history is searchable', () => {
  assert.equal(FACULTY_HIGHLIGHTS.length, 3);
  assert.deepEqual(
    FACULTY_HIGHLIGHTS.map((h) => h.angka),
    ['1', '26', '144'],
  );
  assert.equal(FACULTY_HIGHLIGHTS[2].label, 'Total SKS');
  assert.ok(FACULTY_HISTORY_MILESTONES.length >= 4);
  assert.equal(FACULTY_GOALS.length, 2);
  assert.ok(ALUMNI_STORIES.length >= 4);

  const cobitMatches = searchSiteContent(
    'COBIT',
    {
      articles: INITIAL_ARTICLES,
      prokers: WORK_PROGRAMS,
      agendas: MEETING_AGENDAS,
      lecturers: LECTURERS,
      alumni: ALUMNI_STORIES,
    },
    'Sistem Informasi',
  );
  assert.ok(cobitMatches.some((m) => m.id === 'car-audit'));

  const profilMatches = searchSiteContent(
    '1958',
    {
      articles: INITIAL_ARTICLES,
      prokers: WORK_PROGRAMS,
      agendas: MEETING_AGENDAS,
      lecturers: LECTURERS,
      alumni: ALUMNI_STORIES,
    },
    'Profil',
  );
  assert.equal(profilMatches.length, 1);
  assert.equal(profilMatches[0].view.name, 'profil');
});

test('getTranslation provides Indonesia and English UI labels including prodi careers/disclaimer, proker, articlesPage, and footer links', () => {
  const idCopy = getTranslation('id');
  const enCopy = getTranslation('en');
  assert.equal(idCopy.hero.title, 'Fakultas Ilmu Komputer');
  assert.equal(enCopy.hero.title, 'Faculty of Computer Science');
  assert.equal(idCopy.nav.profil, 'Profil');
  assert.equal(enCopy.nav.profil, 'Profile');
  assert.equal(enCopy.statsLabels['Total SKS'].label, 'Total Credits');

  assert.equal(idCopy.hero.highlights.prodiTitle, 'Program Studi Unggulan');
  assert.equal(enCopy.hero.highlights.prodiTitle, 'Featured Study Program');
  assert.equal(idCopy.hero.highlights.fasilitasTitle, 'Fasilitas Modern');
  assert.ok(idCopy.prodi.careers.length >= 4);
  assert.ok(enCopy.prodi.careers.length >= 4);
  assert.match(idCopy.prodi.disclaimerBody, /bebas/i);
  assert.match(enCopy.prodi.disclaimerBody, /free to shape/i);
  assert.equal(idCopy.proker.statusLabels.Berjalan, 'Berjalan');
  assert.equal(enCopy.proker.statusLabels.Berjalan, 'Ongoing');
  assert.equal(enCopy.articlesPage.catLabels.Prestasi, 'Achievements');
  assert.equal(enCopy.footer.links.kontak, 'Contact Us');
  assert.equal(idCopy.nav.kalenderAkademik, 'Kalender Akademik');
  assert.equal(enCopy.nav.kalenderAkademik, 'Academic Calendar');
  assert.equal(idCopy.nav.infoBadge, 'INFO FAKULTAS');
});

test('ACADEMIC_CALENDAR matches Jayabaya Semester Genap TA. 2026/2027, MEETING_AGENDAS has 2 items, and word/sentence search extracts exact matching sentence', () => {
  assert.equal(ACADEMIC_CALENDAR.judul, 'Kalender Akademik Semester Genap TA. 2026/2027');
  assert.equal(ACADEMIC_CALENDAR.praSemester.length, 2);
  assert.equal(ACADEMIC_CALENDAR.kegiatanAkademik.length, 5);
  assert.equal(ACADEMIC_CALENDAR.semesterAntara.rincian.length, 4);
  assert.equal(ACADEMIC_CALENDAR.batasPelaporan.length, 2);
  assert.equal(ACADEMIC_CALENDAR.hariLibur.length, 15);
  assert.equal(ACADEMIC_CALENDAR.penetapan, 'Ditetapkan di Jakarta, 26 November 2026.');

  assert.equal(MEETING_AGENDAS.length, 2);

  const sentence = extractMatchingSentence(
    ['Kalimat pembuka tentang kampus. Jadwal kegiatan akademik dimulai bulan Maret. Penutup informasi.'],
    'kegiatan',
  );
  assert.equal(sentence, 'Jadwal kegiatan akademik dimulai bulan Maret.');

  const wordMatches = searchSiteContent('kegiatan', {
    articles: INITIAL_ARTICLES,
    prokers: WORK_PROGRAMS,
    agendas: MEETING_AGENDAS,
    lecturers: LECTURERS,
    alumni: ALUMNI_STORIES,
  });
  assert.ok(wordMatches.some((m) => m.type === 'Kalender Akademik'));
  assert.ok(
    wordMatches.every(
      (m) =>
        (m.matchedSnippet ?? '').toLowerCase().includes('kegiatan') ||
        m.title.toLowerCase().includes('kegiatan'),
    ),
  );

  const months = getAcademicCalendarMonths();
  assert.equal(months.length, 7);
  assert.equal(months[0].bulan, 'Februari 2027');
  assert.equal(months[6].bulan, 'Agustus 2027');
  const holidayTotalInMonths = months
    .flatMap((m) => m.events)
    .filter((ev) => ev.jenis === 'libur').length;
  assert.equal(holidayTotalInMonths, 15);
  assert.equal(getTranslation('id').calendar.viewList, 'Daftar');
  assert.equal(getTranslation('id').calendar.viewCalendar, 'Kalender');
});

test('filterArticles separates artikel vs berita, paginateItems slices pages accurately, and validateIkatanAlumniForm enforces valid input', () => {
  const onlyArtikel = filterArticles(INITIAL_ARTICLES, {
    status: 'terbit',
    type: 'artikel',
  });
  const onlyBerita = filterArticles(INITIAL_ARTICLES, {
    status: 'terbit',
    type: 'berita',
  });
  assert.equal(onlyArtikel.length, 6);
  assert.equal(onlyBerita.length, 6);
  assert.equal(onlyArtikel.length + onlyBerita.length, 12);

  const sampleList = Array.from({ length: 14 }, (_, idx) => idx + 1);
  const p1 = paginateItems(sampleList, 1, 6);
  const p3 = paginateItems(sampleList, 3, 6);
  const clamped = paginateItems(sampleList, 99, 6);
  assert.equal(p1.totalPages, 3);
  assert.deepEqual(p1.pageItems, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(p3.pageItems, [13, 14]);
  assert.equal(clamped.safePage, 3);

  const badAlumni = validateIkatanAlumniForm({
    nama: 'ab',
    singkatan: '',
    tentang: 'terlalu pendek',
    visi: 'pendek',
    email: 'bukan-email',
    tautanDaftar: 'ftp://invalid',
  });
  assert.ok(badAlumni.nama);
  assert.ok(badAlumni.singkatan);
  assert.ok(badAlumni.tentang);
  assert.ok(badAlumni.visi);
  assert.ok(badAlumni.email);
  assert.ok(badAlumni.tautanDaftar);

  const goodAlumni = validateIkatanAlumniForm({
    nama: 'Ikatan Alumni FIK Unjaya',
    singkatan: 'IKA FIK',
    tentang: 'Wadah resmi komunikasi dan kolaborasi lulusan Fakultas Ilmu Komputer.',
    visi: 'Membangun jejaring alumni yang solid dan bermanfaat bagi almamater.',
    email: 'alumni.fik@jayabaya.ac.id',
    tautanDaftar: 'https://jayabaya.ac.id/alumni',
  });
  assert.deepEqual(goodAlumni, {});
});

test('dateSort mengurutkan tanggal ISO, tanggal Indonesia, agenda rapat, dan angkatan alumni dari yang terbaru', () => {
  assert.equal(parseSortableDateScore('2026-12-05'), 20261205);
  assert.equal(parseSortableDateScore('5 Desember 2026'), 20261205);
  assert.equal(parseSortableDateScore('3 November 2026'), 20261103);
  assert.equal(parseSortableDateScore('2027-1-2'), 20270102);
  assert.equal(parseSortableDateScore(''), 0);

  const programs = [
    { id: 'lama', tanggal: '21 September 2026' },
    { id: 'baru', tanggal: '18 Desember 2026' },
    { id: 'tengah', tanggal: '12 November 2026' },
  ];
  assert.deepEqual(
    sortByNewestDate(programs).map((p) => p.id),
    ['baru', 'tengah', 'lama'],
  );

  const meetings = [
    { id: 'okt-2026', hari: '02', bulan: 'Okt', tahun: '2026' },
    { id: 'nov-2026', hari: '10', bulan: 'Nov', tahun: '2026' },
    { id: 'jan-2027', hari: '05', bulan: 'Januari', tahun: '2027' },
  ];
  assert.deepEqual(
    sortMeetingAgendasNewest(meetings).map((m) => m.id),
    ['jan-2027', 'nov-2026', 'okt-2026'],
  );

  const alumni = [
    { id: 'a1', angkatan: 2019 },
    { id: 'a2' },
    { id: 'a3', angkatan: 2023 },
    { id: 'a4', angkatan: 2021 },
  ];
  assert.deepEqual(
    sortAlumniStoriesNewest(alumni).map((a) => a.id),
    ['a3', 'a4', 'a1', 'a2'],
  );
});

test('suggestClosestRoutes menyarankan rute terdekat untuk salah ketik URL umum (mis. /admim -> /admin)', () => {
  assert.equal(suggestClosestRoutes('/admim')[0]?.path, '/admin');
  assert.equal(suggestClosestRoutes('/kalendar')[0]?.path, '/kalender-akademik');
  assert.equal(suggestClosestRoutes('/ormwa')[0]?.path, '/ormawa');
  assert.equal(suggestClosestRoutes('/berita')[0]?.path, '/artikel');
  assert.deepEqual(suggestClosestRoutes('/zzzzqqqqxxxx999'), []);
});


