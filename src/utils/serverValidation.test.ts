import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSafeAssetUrl,
  isValidEmailAddress,
  parseAdminInvitePayload,
  parseAdminPasswordResetPayload,
  parseAlumniPayload,
  parseAnnouncementPayload,
  parseArticlePayload,
  parseCalendarEventPayload,
  parseFacultySettingsPayload,
  parseGalleryPayload,
  parseIkatanAlumniPayload,
  DEFAULT_ORMAWA_ITEMS,
  parseLecturerPayload,
  parseOrmawaListPayload,
  parseResearchPayload,
  parseScholarshipPayload,
  MAX_GALLERY_PHOTOS_PER_ITEM,
  sanitizeSlugText,
} from './serverValidation';

test('isSafeAssetUrl allows safe local paths and http/https URLs while rejecting XSS payloads', () => {
  assert.equal(isSafeAssetUrl('/images/gedung-kampus-pulomas.png'), true);
  assert.equal(isSafeAssetUrl('/uploads/media-123.jpg'), true);
  assert.equal(isSafeAssetUrl('https://jayabaya.ac.id/foto.webp'), true);

  assert.equal(isSafeAssetUrl('javascript:alert(1)'), false);
  assert.equal(isSafeAssetUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeAssetUrl('//evil.example/payload.js'), false);
  assert.equal(isSafeAssetUrl('/assets/foo"<script>.png'), false);
  assert.equal(isSafeAssetUrl(''), false);
});

test('isValidEmailAddress enforces standard email format and bounds', () => {
  assert.equal(isValidEmailAddress('mandonlolpea@gmail.com'), true);
  assert.equal(isValidEmailAddress('fik@jayabaya.ac.id'), true);
  assert.equal(isValidEmailAddress('bukan-email'), false);
  assert.equal(isValidEmailAddress('a@b'), false);
});

test('sanitizeSlugText strips accents and unsafe punctuation cleanly', () => {
  assert.equal(
    sanitizeSlugText('Seminar Keamanan Data & AI 2027!'),
    'seminar-keamanan-data-ai-2027',
  );
});

test('parseArticlePayload validates required fields, enum values, and safe image URLs', () => {
  const valid = parseArticlePayload({
    judul: 'Peluncuran Portal Cloud SQL FIK',
    kategori: 'Akademik',
    isi: 'Fakultas Ilmu Komputer resmi mengintegrasikan sistem basis data relasional terpadu.',
    foto: '/images/gedung-kampus-pulomas.png',
    caption: 'Gedung FIK',
    penulis: 'Humas FIK',
    status: 'terbit',
    tanggal: '2026-12-16',
  });
  assert.equal(valid.ok, true);

  const badUrl = parseArticlePayload({
    judul: 'Artikel Berbahaya',
    kategori: 'Akademik',
    isi: 'Konten uji coba validasi URL gambar agar XSS tidak lolos.',
    foto: 'javascript:alert(document.cookie)',
    status: 'terbit',
    tanggal: '2026-12-16',
  });
  assert.equal(badUrl.ok, false);

  const badStatus = parseArticlePayload({
    judul: 'Status Salah',
    kategori: 'Akademik',
    isi: 'Konten uji coba validasi enum status artikel.',
    foto: '/uploads/ok.png',
    status: 'published',
    tanggal: '2026-12-16',
  });
  assert.equal(badStatus.ok, false);
});

test('parseCalendarEventPayload accepts custom free-text calendar sections and validates activity/period', () => {
  const custom = parseCalendarEventPayload({
    bagian: 'F. Yudisium & Wisuda',
    kegiatan: 'Pendaftaran Wisuda Gelombang II',
    periode: '10 – 25 Agustus 2027',
  });
  assert.equal(custom.ok, true);
  if (custom.ok) {
    assert.equal(custom.data.bagian, 'F. Yudisium & Wisuda');
  }

  const badSection = parseCalendarEventPayload({
    bagian: 'A',
    kegiatan: 'Tes',
    periode: '2027',
  });
  assert.equal(badSection.ok, false);
});

test('parseAnnouncementPayload supports Artikel & Berita targetView and targetSlug', () => {
  const articleListTarget = parseAnnouncementPayload({
    label: 'Berita Baru',
    judul: 'Rilis Artikel Kegiatan Fakultas Terbaru',
    tanggal: '18 Desember 2026',
    ringkas: 'Baca selengkapnya artikel kegiatan mahasiswa dan dosen terbaru.',
    targetView: 'articles',
    targetSlug: '',
  });
  assert.equal(articleListTarget.ok, true);
  if (articleListTarget.ok) {
    assert.equal(articleListTarget.data.targetView, 'articles');
  }

  const articleDetailTarget = parseAnnouncementPayload({
    label: 'Prestasi',
    judul: 'Tim FIK Juara Hackathon',
    tanggal: '3 November 2026',
    ringkas: 'Informasi prestasi mahasiswa Sistem Informasi pada ajang nasional.',
    targetView: 'article-detail',
    targetSlug: 'tim-mahasiswa-fik-unjaya-juara-nasional-hackathon-ai-2026',
  });
  assert.equal(articleDetailTarget.ok, true);
  if (articleDetailTarget.ok) {
    assert.equal(articleDetailTarget.data.targetView, 'article-detail');
    assert.equal(
      articleDetailTarget.data.targetSlug,
      'tim-mahasiswa-fik-unjaya-juara-nasional-hackathon-ai-2026',
    );
  }
});

test('parseFacultySettingsPayload validates dynamic campus settings and heroConfig including empty image removal', () => {
  const parsed = parseFacultySettingsPayload({
    highlights: [
      {
        angka: '1',
        label: 'Program Studi',
        keterangan: 'S1 Sistem Informasi',
        target: 'sistem-informasi',
      },
    ],
    profile: {
      namaResmi: 'Fakultas Ilmu Komputer',
      singkatan: 'FIK',
      universitas: 'Universitas Jayabaya',
      kampus: 'Pulomas',
      akreditasiInstitusi: 'Unggul',
      skInstitusi: 'SK-123',
      tanggalBerdiriUnjaya: '5 Oktober 1958',
      pendiri: 'Prof. Dr. H. Moeslim Taher, S.H.',
    },
    visi: 'Menjadi fakultas unggul pada sistem informasi dan tata kelola TI.',
    misi: ['Menyelenggarakan pendidikan berkualitas'],
    goals: ['Menghasilkan lulusan S.Kom. berintegritas'],
    academicCalendarMeta: {
      judul: 'Kalender Akademik TA 2026/2027',
      subtitle: 'Universitas Jayabaya',
      intro: 'Jadwal perkuliahan resmi semester genap.',
      penetapan: 'Jakarta, 26 November 2026',
      catatanPenutup: 'Harap diperhatikan seluruh sivitas.',
      semesterAntara: {
        periode: '5 Juli – 31 Agustus 2027',
        rincian: ['Semester Pendek'],
      },
    },
    contactInfo: {
      email: 'fasilkom@jayabaya.ac.id',
      telepon: '(021) 4700-1234',
      jamLayanan: '08.00 - 16.00 WIB',
      alamat: 'Jl. Pulomas Selatan Kav. 23, Jakarta Timur',
    },
    heroConfig: {
      showOverviewSlide: true,
      overviewEyebrow: 'Kampus Pulomas',
      overviewTitle: 'Fakultas Ilmu Komputer',
      overviewDescription: 'Deskripsi baru hero.',
      overviewImage: '',
      showNewsSlides: true,
      selectedArticleIds: ['art-1', 'art-2'],
      showCalendarSlide: false,
      customSlides: [
        {
          id: 'slide-1',
          eyebrow: 'Info PMB',
          title: 'Penerimaan Mahasiswa Baru',
          subtitle: 'Daftar segera gelombang pertama.',
          image: '/images/gedung-kampus-pulomas.png',
          ctaLabel: 'Lihat Beasiswa',
          ctaTargetView: 'beasiswa',
          active: true,
        },
      ],
    },
  });
  assert.equal(parsed.ok, true);
  if (parsed.ok && parsed.data.heroConfig) {
    assert.equal(parsed.data.heroConfig.overviewImage, '');
    assert.deepEqual(parsed.data.heroConfig.selectedArticleIds, ['art-1', 'art-2']);
    assert.equal(parsed.data.heroConfig.customSlides.length, 1);
  }
});

test('parseAdminInvitePayload and parseAdminPasswordResetPayload handle passwords and roles safely', () => {
  const res = parseAdminInvitePayload({
    email: '  Operator.FIK@Gmail.COM ',
    displayName: 'Operator Baru',
    role: 'viewer',
    password: 'PasswordAman2026',
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.email, 'operator.fik@gmail.com');
    assert.equal(res.data.role, 'viewer');
    assert.equal(res.data.password, 'PasswordAman2026');
  }

  const shortPw = parseAdminInvitePayload({
    email: 'op@jayabaya.ac.id',
    displayName: 'Op',
    role: 'admin',
    password: '123',
  });
  assert.equal(shortPw.ok, false);

  const invalidRole = parseAdminInvitePayload({
    email: 'op@jayabaya.ac.id',
    displayName: 'Op',
    role: 'superadmin',
    password: 'PasswordAman2026',
  });
  assert.equal(invalidRole.ok, false);

  const resetBad = parseAdminPasswordResetPayload({
    password: 'PasswordSatu123',
    confirmPassword: 'PasswordDua123',
  });
  assert.equal(resetBad.ok, false);

  const resetOk = parseAdminPasswordResetPayload({
    password: 'PasswordBaru2026',
    confirmPassword: 'PasswordBaru2026',
  });
  assert.equal(resetOk.ok, true);
});

test('parseAlumniPayload and parseLecturerPayload validate focused required fields and optional portrait foto', () => {
  const alumniOk = parseAlumniPayload({
    nama: 'Nadia Kusuma, S.Kom.',
    angkatan: '',
    peran: 'Data Analyst',
    perusahaan: 'PT Nusantara',
    kutipan: 'Pembelajaran di Sistem Informasi sangat aplikatif dan relevan.',
    foto: '',
  });
  assert.equal(alumniOk.ok, true);
  if (alumniOk.ok) {
    assert.equal(alumniOk.data.foto, '');
    assert.equal(alumniOk.data.angkatan, undefined);
  }

  const lecturerOk = parseLecturerPayload({
    nama: 'Dr. Hendra Wijaya, M.Kom.',
    jabatan: 'Dekan Fakultas',
    pendidikan: 'S3 Ilmu Komputer',
    email: 'hendra@jayabaya.ac.id',
    foto: '',
  });
  assert.equal(lecturerOk.ok, true);
  if (lecturerOk.ok) {
    assert.equal(lecturerOk.data.foto, '');
    assert.equal(lecturerOk.data.nidn, '');
  }
});

test('parseGalleryPayload supports multi-photo albums, deduplicates, enforces cover at index 0, and blocks unsafe URLs', () => {
  const ok = parseGalleryPayload({
    judul: 'Seminar Nasional Sistem Informasi 2026',
    kategori: 'Kegiatan',
    tanggal: '2026-12-20',
    foto: '/images/lab-software-fik.jpg',
    fotos: [
      '/images/gedung-kampus-pulomas.png',
      '/images/lab-software-fik.jpg',
      '/images/gedung-kampus-pulomas.png',
    ],
    caption: 'Dokumentasi rangkaian seminar.',
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.data.foto, '/images/lab-software-fik.jpg');
    assert.deepEqual(ok.data.fotos, [
      '/images/lab-software-fik.jpg',
      '/images/gedung-kampus-pulomas.png',
    ]);
  }

  const unsafe = parseGalleryPayload({
    judul: 'Album Tidak Aman',
    kategori: 'Kegiatan',
    tanggal: '2026-12-20',
    foto: '/images/lab-software-fik.jpg',
    fotos: ['/images/lab-software-fik.jpg', 'javascript:alert(1)'],
    caption: '',
  });
  assert.equal(unsafe.ok, false);

  const tooMany = parseGalleryPayload({
    judul: 'Album Terlalu Banyak Foto',
    kategori: 'Kegiatan',
    tanggal: '2026-12-20',
    foto: '/images/lab-software-fik.jpg',
    fotos: Array.from(
      { length: MAX_GALLERY_PHOTOS_PER_ITEM + 1 },
      (_, idx) => `/uploads/foto-${idx}.jpg`,
    ),
    caption: '',
  });
  assert.equal(tooMany.ok, false);
});

test('parseArticlePayload and parseResearchPayload enforce required documentation photo for published Pengabdian (PKM)', () => {
  const publishedNoPhoto = parseArticlePayload({
    judul: 'PKM Literasi Digital UMKM Jakarta Timur',
    kategori: 'Pengabdian',
    isi: 'Dosen dan mahasiswa Sistem Informasi mengadakan pelatihan literasi digital bagi UMKM lokal.',
    foto: '',
    status: 'terbit',
    tanggal: '2026-12-20',
  });
  assert.equal(publishedNoPhoto.ok, false);

  const draftNoPhoto = parseArticlePayload({
    judul: 'Draf PKM Literasi Digital UMKM',
    kategori: 'Pengabdian',
    isi: 'Dosen dan mahasiswa Sistem Informasi mengadakan pelatihan literasi digital bagi UMKM lokal.',
    foto: '',
    status: 'draf',
    tanggal: '2026-12-20',
  });
  assert.equal(draftNoPhoto.ok, true);

  const researchPkmNoPhoto = parseResearchPayload({
    judul: 'Pelatihan Aplikasi Kasir UMKM',
    penulis: 'Dr. Ratna Sari Dewi',
    tahun: 2026,
    jenis: 'Pengabdian',
    publikasi: 'Program Pengabdian kepada Masyarakat FIK',
    tautan: '',
    abstrak: 'Pendampingan digitalisasi pencatatan transaksi usaha mikro.',
    foto: '',
  });
  assert.equal(researchPkmNoPhoto.ok, false);

  const researchPkmWithPhoto = parseResearchPayload({
    judul: 'Pelatihan Aplikasi Kasir UMKM',
    penulis: 'Dr. Ratna Sari Dewi',
    tahun: 2026,
    jenis: 'Pengabdian',
    publikasi: 'Program Pengabdian kepada Masyarakat FIK',
    tautan: '',
    abstrak: 'Pendampingan digitalisasi pencatatan transaksi usaha mikro.',
    foto: '/images/lab-software-fik.jpg',
  });
  assert.equal(researchPkmWithPhoto.ok, true);
});

test('parseScholarshipPayload accepts Swasta category and parseIkatanAlumniPayload validates optional pengurus foto', () => {
  const swasta = parseScholarshipPayload({
    nama: 'Beasiswa Talenta Digital Mitra Swasta',
    penyelenggara: 'PT Teknologi Nusantara',
    kategori: 'Swasta',
    ringkas: 'Program dukungan biaya kuliah dari perusahaan mitra industri.',
    manfaat: ['Bantuan UKT per semester'],
    syaratUtama: ['Mahasiswa aktif S1 Sistem Informasi'],
  });
  assert.equal(swasta.ok, true);
  if (swasta.ok) {
    assert.equal(swasta.data.kategori, 'Swasta');
  }

  const pengurusFotoOk = parseIkatanAlumniPayload({
    pengurus: [
      {
        nama: 'Nadia Kusuma, S.Kom.',
        jabatan: 'Sekretaris Jenderal',
        angkatan: '2020',
        foto: '/uploads/nadia.jpg',
      },
    ],
  });
  assert.equal(pengurusFotoOk.ok, true);
  if (pengurusFotoOk.ok) {
    assert.equal(pengurusFotoOk.data.pengurus[0]?.foto, '/uploads/nadia.jpg');
  }

  const pengurusFotoUnsafe = parseIkatanAlumniPayload({
    pengurus: [
      {
        nama: 'Pengurus Tes',
        jabatan: 'Anggota',
        angkatan: '2021',
        foto: 'javascript:alert(1)',
      },
    ],
  });
  assert.equal(pengurusFotoUnsafe.ok, false);
});

test('parseOrmawaListPayload returns defaults when omitted, deduplicates IDs, and blocks unsafe URLs', () => {
  const defaults = parseOrmawaListPayload(undefined);
  assert.equal(defaults.ok, true);
  if (defaults.ok) {
    assert.equal(defaults.data.length, DEFAULT_ORMAWA_ITEMS.length);
  }

  const custom = parseOrmawaListPayload([
    {
      id: 'hmsi',
      singkatan: 'HMSI',
      nama: 'Himpunan Mahasiswa Sistem Informasi',
      peran: 'Himpunan',
      deskripsi: 'Wadah kolaborasi akademik mahasiswa SI.',
      logo: '/images/logo-unjaya.png',
      tautan: 'https://jayabaya.ac.id',
    },
    {
      id: 'hmsi',
      singkatan: 'UKM-AI',
      nama: 'Unit Kegiatan Mahasiswa AI',
      peran: 'Komunitas',
      deskripsi: 'Komunitas riset dan proyek kecerdasan buatan.',
      logo: '',
      tautan: '',
    },
  ]);
  assert.equal(custom.ok, true);
  if (custom.ok) {
    assert.equal(custom.data.length, 2);
    assert.equal(custom.data[0]?.id, 'hmsi');
    assert.equal(custom.data[1]?.id, 'hmsi-2');
    assert.equal(custom.data[0]?.tautan, 'https://jayabaya.ac.id');
    assert.equal(custom.data[1]?.tautan, undefined);
  }

  const badLogo = parseOrmawaListPayload([
    {
      singkatan: 'SEMA',
      nama: 'Senat Mahasiswa',
      peran: 'Legislatif',
      deskripsi: 'Penyalur aspirasi mahasiswa FIK.',
      logo: 'javascript:alert(1)',
      tautan: '',
    },
  ]);
  assert.equal(badLogo.ok, false);

  const badLink = parseOrmawaListPayload([
    {
      singkatan: 'SEMA',
      nama: 'Senat Mahasiswa',
      peran: 'Legislatif',
      deskripsi: 'Penyalur aspirasi mahasiswa FIK.',
      logo: '',
      tautan: 'javascript:alert(1)',
    },
  ]);
  assert.equal(badLink.ok, false);
});

test('isSafeAssetUrl rejects backslash path bypasses such as /\\evil.com', () => {
  assert.equal(isSafeAssetUrl('/\\evil.com'), false);
  assert.equal(isSafeAssetUrl('/images\\logo.png'), false);
  assert.equal(isSafeAssetUrl('//evil.com'), false);
  assert.equal(isSafeAssetUrl('/images/logo-unjaya.png'), true);
});

