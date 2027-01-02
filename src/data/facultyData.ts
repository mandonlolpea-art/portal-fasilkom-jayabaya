// # [DATA BAWAAN & SEED PORTAL FAKULTAS ILMU KOMPUTER UNIVERSITAS JAYABAYA]
// # Digunakan sebagai data awal database Cloud SQL (src/db/seed.ts) dan fallback jika koneksi database belum aktif:
// # - INITIAL_ARTICLES -> tabel 'articles'
// # - WORK_PROGRAMS    -> tabel 'work_programs'
// # - MEETING_AGENDAS  -> tabel 'meeting_agendas'
// # - LECTURERS        -> tabel 'lecturers'
// # - ALUMNI_STORIES   -> tabel 'alumni_stories'
import type {
  AcademicCalendarData,
  AlumniStory,
  AnnouncementItem,
  Article,
  CampusPhotoItem,
  CareerProspectDetail,
  ConcentrationArea,
  DigitalServiceItem,
  FacultyHistoryMilestone,
  FacultyProfileInfo,
  GalleryItem,
  IkatanAlumniConfig,
  Lecturer,
  MeetingAgenda,
  ResearchItem,
  ScholarshipItem,
  StudentOrganization,
  StudyProgram,
  WorkProgram,
} from '../types/faculty';

export const CONCENTRATION_AREAS: ConcentrationArea[] = [
  'Analitika Data & BI',
  'Enterprise & Tata Kelola TI',
  'Produk Digital & UI/UX',
];

export const INITIAL_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-kal',
    label: 'Kalender Akademik',
    judul: 'Jadwal Semester Genap TA. 2026/2027 Universitas Jayabaya',
    tanggal: '26 November 2026',
    ringkas: 'Pengisian KRS & pembayaran 15 Feb–9 Apr 2027, perkuliahan mulai 1 Maret 2027.',
    targetView: 'kalender-akademik',
  },
  {
    id: 'ann-1',
    label: 'Penerimaan Mahasiswa Baru',
    judul: 'PMB Gelombang I S1 Sistem Informasi TA 2026/2027 Dibuka',
    tanggal: '20 November 2026',
    ringkas: 'Beasiswa prestasi akademik & portofolio digital hingga 50% UKT.',
    targetView: 'beasiswa',
  },
  {
    id: 'ann-2',
    label: 'Prestasi Nasional',
    judul: 'Tim FIK Unjaya Meraih Juara I Hackathon Agritech Nasional',
    tanggal: '3 November 2026',
    ringkas: 'Purwarupa Agri-Sync lolos seleksi nasional dari 140 tim.',
    targetSlug: 'tim-mahasiswa-fik-unjaya-juara-nasional-hackathon-ai-2026',
  },
  {
    id: 'ann-3',
    label: 'Kurikulum',
    judul: 'Pemutakhiran Kurikulum OBE S1 Sistem Informasi Berbasis Industri',
    tanggal: '20 Oktober 2026',
    ringkas: 'Integrasi analitika data, ERP enterprise, dan audit tata kelola TI.',
    targetSlug: 'pemutakhiran-kurikulum-obe-berbasis-cloud-dan-keamanan-siber',
  },
];

export const FACULTY_VISI =
  'Menjadi Fakultas Ilmu Komputer yang unggul dalam pengembangan sistem informasi enterprise, analitika data bisnis, dan tata kelola teknologi informasi yang berdaya saing global serta berintegritas pada tahun 2030.';

export const FACULTY_MISI: string[] = [
  'Menyelenggarakan pendidikan Program Studi S1 Sistem Informasi berbasis Outcome-Based Education yang memadukan teknologi komputasi dan manajemen bisnis.',
  'Mengembangkan riset terapan di bidang analitika data, kecerdasan bisnis, sistem enterprise, dan audit teknologi informasi yang berdampak nyata bagi industri dan sektor publik.',
  'Membangun ekosistem kemahasiswaan yang aktif melalui inkubator inovasi produk digital, kompetisi nasional, serta sertifikasi kompetensi profesi.',
  'Memperluas jejaring kemitraan strategis dengan perusahaan teknologi, perbankan digital, dan institusi pemerintah nasional maupun internasional.',
];

export const FACULTY_GOALS: string[] = [
  'Menghasilkan lulusan S1 Sistem Informasi bergelar Sarjana Komputer (S.Kom.) yang menguasai integrasi teknologi informasi, analitika data, dan strategi bisnis.',
  'Mewujudkan tata kelola akademik terdigitalisasi, riset terapan bereputasi, serta kemitraan industri dan sertifikasi profesi yang relevan.',
];

export const FACULTY_PROFILE_INFO: FacultyProfileInfo = {
  namaResmi: 'Fakultas Ilmu Komputer (FASILKOM)',
  singkatan: 'FIK Unjaya',
  universitas: 'Universitas Jayabaya',
  kampus: 'Kampus Pulomas · Jl. Pulomas Selatan Kav. 23, Jakarta Timur 13210',
  akreditasiInstitusi: 'Akreditasi Unggul (BAN-PT)',
  skInstitusi: 'SK No. 2429/SK/BAN-PT/Ak/PT/VII/2025',
  tanggalBerdiriUnjaya: '5 Oktober 1958',
  pendiri: 'Prof. Dr. H. Moeslim Taher, S.H. & Ny. Prof. Yuyun Moeslim Taher',
};

export const FACULTY_HISTORY_PARAGRAPHS: string[] = [
  'Sejarah Fakultas Ilmu Komputer Universitas Jayabaya berakar kuat dari perjalanan panjang Universitas Jayabaya yang didirikan oleh Yayasan Jayabaya di Jakarta pada 5 Oktober 1958 oleh Prof. Dr. H. Moeslim Taher, S.H. bersama Ny. Prof. Yuyun Moeslim Taher (dikukuhkan melalui Akta Notaris Liem Toeng Kie No. 17 tanggal 6 Oktober 1960 dan diperbarui dengan Akta Notaris Mohamad Said Tadjoedin No. 221 tanggal 17 Agustus 1983). Pada masa perintisannya di Jalan Salemba Raya 12, Jakarta Pusat, perkuliahan dimulai oleh 11 mahasiswa dengan semangat pengabdian tinggi sebelum berkembang menuju Kampus Pulomas di Jakarta Timur.',
  'Menjawab gelombang komputerisasi perkantoran dan kebutuhan tenaga ahli teknologi informasi di Indonesia pada era 1990-an, Yayasan Jayabaya mendirikan Akademi Manajemen Informatika dan Komputer (AMIK) Jayabaya pada tahun 1996. Seiring meningkatnya kompleksitas kebutuhan rekayasa perangkat lunak dan pengelolaan sistem informasi perusahaan, pada tahun 2006 cikal bakal tersebut ditingkatkan statusnya menjadi Sekolah Tinggi Manajemen Informatika dan Komputer (STMIK).',
  'Dalam penguatan kelembagaan modern di lingkungan Universitas Jayabaya, rumpun keilmuan teknologi informasi dan bisnis digital tersebut bernaung dalam Fakultas Ilmu Komputer (FASILKOM) dengan fokus utama Program Studi Sarjana (S1) Sistem Informasi. Sejalan dengan diraihnya predikat Akreditasi Unggul BAN-PT bagi Universitas Jayabaya pada Juli 2025, Fasilkom terus memutakhirkan kurikulum berbasis Outcome-Based Education (OBE) pada bidang analitika data, sistem enterprise, desain produk digital, serta kecerdasan buatan terapan.',
];

export const FACULTY_HISTORY_MILESTONES: FacultyHistoryMilestone[] = [
  {
    tahun: '1958',
    judul: 'Pendirian Universitas Jayabaya',
    ringkas:
      'Yayasan Jayabaya mendirikan Universitas Jayabaya di Jakarta (5 Oktober 1958) yang diprakarsai Prof. Dr. Moeslim Taher dan Ny. Yuyun Moeslim Taher.',
  },
  {
    tahun: '1996',
    judul: 'Lahirnya AMIK Jayabaya',
    ringkas:
      'Cikal bakal pendidikan tinggi informatika dan komputer di lingkungan Jayabaya berdiri untuk mencetak tenaga terampil manajemen informatika.',
  },
  {
    tahun: '2006',
    judul: 'Penguatan ke Jenjang Sarjana Komputasi',
    ringkas:
      'Transformasi menjadi STMIK Jayabaya memperluas pembelajaran menuju analisis sistem informasi, rekayasa aplikasi, dan basis data organisasi.',
  },
  {
    tahun: 'Kini & 2025+',
    judul: 'FASILKOM S1 Sistem Informasi & Kampus Unggul',
    ringkas:
      'Universitas Jayabaya meraih Akreditasi Unggul BAN-PT (2025) dan FASILKOM memantapkan Kurikulum OBE 144 SKS dengan 4 laboratorium riset di Kampus Pulomas.',
  },
];

export const STUDY_PROGRAM: StudyProgram = {
  id: 'si',
  jenjang: 'Program Sarjana (S1)',
  nama: 'Sistem Informasi',
  gelar: 'S.Kom.',
  akreditasi: 'Terakreditasi Baik Sekali (LAM INFOKOM)',
  ringkasan:
    'Satu-satunya program studi unggulan di Fakultas Ilmu Komputer Universitas Jayabaya yang menjembatani teknologi informasi dengan strategi bisnis organisasi. Mahasiswa belajar merancang perangkat lunak, mengolah data bisnis, mendesain UI/UX, hingga mengelola sistem enterprise dan audit TI.',
  konsentrasi: [
    'Analitika Data & Business Intelligence',
    'Enterprise Architecture, ERP & Tata Kelola TI',
    'Desain Produk Digital & UI/UX Engineering',
  ],
  prospekKarier: [
    'Systems Analyst',
    'Data & Business Intelligence Analyst',
    'Product Manager & UI/UX Designer',
    'ERP Consultant & IT Governance Auditor',
  ],
  laboratorium:
    'Lab Sistem Enterprise & ERP, Lab Analitika Data & BI, Studio Desain Interaksi & UI/UX, Lab Tata Kelola & Keamanan TI',
  sksTotal: 144,
};

export const SI_CAREER_DETAILS: CareerProspectDetail[] = [
  {
    id: 'car-sa',
    peran: 'Systems Analyst',
    bidang: 'Enterprise & Tata Kelola TI',
    ringkasan:
      'Menerjemahkan kebutuhan operasional bisnis menjadi spesifikasi arsitektur sistem dan alur fitur yang siap dibangun tim pengembang.',
    tanggungJawab: [
      'Melakukan wawancara pemangku kepentingan dan memetakan proses bisnis BPMN.',
      'Menyusun dokumen kebutuhan sistem (BRD/SRS) serta diagram UML.',
      'Menguji kesesuaian aplikasi dengan standar kualitas bisnis (UAT).',
    ],
    perangkatUtama: ['BPMN 2.0', 'SQL', 'Jira & Confluence', 'Figma Wireframing'],
    industriSasaran: 'Perbankan, Fintech, Korporasi Nasional & Konsultan TI',
  },
  {
    id: 'car-bi',
    peran: 'Data & Business Intelligence Analyst',
    bidang: 'Analitika Data & BI',
    ringkasan:
      'Mengolah jutaan baris data transaksi dan perilaku pengguna menjadi dasbor analitik serta rekomendasi strategi pertumbuhan.',
    tanggungJawab: [
      'Merancang query SQL analitik dan model data untuk pelaporan manajemen.',
      'Membangun dasbor KPI interaktif secara real-time untuk tim eksekutif.',
      'Menemukan pola retensi pelanggan, efisiensi biaya, dan prediksi permintaan.',
    ],
    perangkatUtama: ['SQL', 'Python', 'Power BI / Tableau', 'BigQuery'],
    industriSasaran: 'E-Commerce, Logistik, Ritel Digital & Telekomunikasi',
  },
  {
    id: 'car-pm',
    peran: 'Product Manager & UI/UX Engineer',
    bidang: 'Produk Digital & UI/UX',
    ringkasan:
      'Merumuskan peta jalan produk digital sekaligus merancang antarmuka yang mudah digunakan dan menjawab masalah nyata pengguna.',
    tanggungJawab: [
      'Melakukan riset pengguna, merancang wireframe, dan prototipe interaktif.',
      'Memprioritaskan fitur produk berbasis data analitik dan umpan balik pasar.',
      'Berkolaborasi dengan tim engineer dan desain dalam sprint Agile/Scrum.',
    ],
    perangkatUtama: ['Figma', 'Notion / Linear', 'Google Analytics', 'React / Web UI'],
    industriSasaran: 'Perusahaan Rintisan Teknologi, EduTech, SaaS & Agensi Produk',
  },
  {
    id: 'car-audit',
    peran: 'IT Governance & ERP Consultant',
    bidang: 'Enterprise & Tata Kelola TI',
    ringkasan:
      'Mengimplementasikan sistem ERP perusahaan dan mengaudit kepatuhan keamanan serta tata kelola teknologi informasi.',
    tanggungJawab: [
      'Mengonfigurasi modul keuangan, inventori, dan SDM pada sistem ERP.',
      'Mengevaluasi kontrol keamanan akses dan kepatuhan standar ISO/COBIT.',
      'Menyusun laporan mitigasi risiko TI dan pelatihan pengguna perusahaan.',
    ],
    perangkatUtama: ['Odoo / SAP', 'COBIT 2019', 'ISO 27001', 'Risk Matrix'],
    industriSasaran: 'KAP Big Four, BUMN, Sektor Finansial & Manufaktur',
  },
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-1',
    slug: 'tim-mahasiswa-fik-unjaya-juara-nasional-hackathon-ai-2026',
    judul: 'Tim Mahasiswa FIK Unjaya Meraih Juara I Hackathon Inovasi Digital Nasional 2026',
    tipe: 'berita',
    kategori: 'Prestasi',
    penulis: 'Humas Fakultas Ilmu Komputer',
    tanggal: '2026-11-03',
    status: 'terbit',
    foto: '/images/mahasiswa-fik-unjaya.jpg',
    caption: 'Fig. 1 — Tim mahasiswa Program Studi S1 Sistem Informasi Fakultas Ilmu Komputer Universitas Jayabaya.',
    isi: `Tim mahasiswa Program Studi S1 Sistem Informasi Fakultas Ilmu Komputer Universitas Jayabaya berhasil meraih posisi pertama pada ajang Hackathon Inovasi Teknologi Nasional 2026 setelah menyisihkan 140 tim dari berbagai perguruan tinggi di Indonesia.

Melalui platform bertajuk Agri-Sync, tim merancang sistem informasi pemantauan distribusi hasil panen dan deteksi dini kondisi lahan yang mudah diakses kelompok tani melalui dasbor terpadu di perangkat berdaya rendah.

Pembimbing tim menyampaikan bahwa keunggulan karya mahasiswa Sistem Informasi terletak pada ketepatan memahami alur kerja pengguna di lapangan sehingga solusi teknologi dapat langsung dipakai mitra agroteknologi.`,
  },
  {
    id: 'art-2',
    slug: 'peresmian-laboratorium-riset-ai-dan-komputasi-awan-terpadu',
    judul: 'Peresmian Laboratorium Analitika Data, Sistem Enterprise, dan Komputasi Awan',
    tipe: 'berita',
    kategori: 'Kegiatan',
    penulis: 'Sekretariat Dekanat',
    tanggal: '2026-10-28',
    status: 'terbit',
    foto: '/images/lab-software-fik.jpg',
    caption: 'Fig. 2 — Mahasiswa S1 Sistem Informasi melaksanakan praktikum perangkat lunak dan pemodelan sistem di Lab Software Ilmu Komputer Jayabaya.',
    isi: `Fakultas Ilmu Komputer Universitas Jayabaya meresmikan fasilitas Laboratorium Analitika Data dan Sistem Enterprise yang dilengkapi 36 stasiun kerja komputasi serta klaster simulasi ERP untuk keperluan praktikum dan tugas akhir mahasiswa.

Kehadiran laboratorium ini memungkinkan mahasiswa S1 Sistem Informasi mengerjakan eksperimen business intelligence, manajemen basis data terdistribusi, serta simulasi tata kelola layanan TI berskala industri.

Selain mendukung perkuliahan reguler, laboratorium dibuka sebagai ruang kolaborasi terbuka bagi kelompok studi mahasiswa, asisten praktikum, dan dosen peneliti setiap hari kerja pukul 08.00 hingga 19.00 WIB.`,
  },
  {
    id: 'art-3',
    slug: 'pemutakhiran-kurikulum-obe-berbasis-cloud-dan-keamanan-siber',
    judul: 'Pemutakhiran Kurikulum OBE S1 Sistem Informasi dengan Jalur Sertifikasi Industri',
    tipe: 'artikel',
    kategori: 'Akademik',
    penulis: 'Wakil Dekan Bidang Akademik',
    tanggal: '2026-10-20',
    status: 'terbit',
    foto: '/images/gedung-kampus-pulomas.png',
    caption: 'Fig. 3 — Gedung perkuliahan Kampus Pulomas Universitas Jayabaya tempat penyelenggaraan kurikulum OBE Program Studi S1 Sistem Informasi.',
    isi: `Mulai semester genap tahun akademik berjalan, Program Studi S1 Sistem Informasi menerapkan struktur kurikulum Outcome-Based Education (OBE) yang mengintegrasikan modul analitika data, ERP enterprise, dan audit tata kelola TI ke dalam mata kuliah wajib.

Mahasiswa semester lima ke atas kini dapat memilih jalur konversi 20 SKS melalui program magang industri terstruktur, proyek sistem informasi perusahaan, atau riset kolaboratif dosen bersama mitra teknologi.

Evaluasi kurikulum dilakukan bersama dewan penasihat industri dari sektor perbankan digital, logistik, dan perusahaan konsultan ERP agar kompetensi lulusan selaras dengan kebutuhan karier modern.`,
  },
  {
    id: 'art-5',
    slug: 'kuliah-tamu-arsitektur-microservices-dan-keandalan-sistem-perbankan',
    judul: 'Kuliah Tamu Transformasi Digital & Arsitektur Sistem Perbankan Modern',
    tipe: 'berita',
    kategori: 'Kegiatan',
    penulis: 'Himpunan Mahasiswa Sistem Informasi',
    tanggal: '2026-09-30',
    status: 'terbit',
    foto: '/images/ldkm-2026-fik.jpg',
    caption: 'Fig. 5 — Dokumentasi kegiatan kepemimpinan dan pengembangan kapasitas mahasiswa Fakultas Ilmu Komputer Universitas Jayabaya.',
    isi: `Lebih dari 220 mahasiswa S1 Sistem Informasi mengikuti kuliah tamu praktisi industri bertema perancangan arsitektur sistem enterprise dan tata kelola transaksi perbankan digital di Auditorium Universitas Jayabaya, Jakarta Timur.

Narasumber membedah studi kasus nyata mengenai integrasi antar-layanan, perancangan basis data audit, serta peran Systems Analyst dan Product Manager dalam memastikan layanan finansial tetap andal dan sesuai regulasi.

Kegiatan ditutup dengan sesi peninjauan portofolio proyek mahasiswa serta pembukaan jalur seleksi program magang analis sistem dan data untuk semester mendatang.`,
  },
  {
    id: 'art-7',
    slug: 'seminar-literasi-keamanan-data-dan-etika-kecerdasan-buatan',
    judul: 'Seminar Literasi Keamanan Data & Etika Kecerdasan Buatan bagi Mahasiswa Baru',
    tipe: 'artikel',
    kategori: 'Akademik',
    penulis: 'Program Studi S1 Sistem Informasi',
    tanggal: '2026-09-22',
    status: 'terbit',
    foto: '/images/mahasiswa-fik-unjaya.jpg',
    caption: 'Fig. 6 — Mahasiswa baru Fakultas Ilmu Komputer mengikuti pembekalan literasi keamanan data dan etika teknologi.',
    isi: `Fakultas Ilmu Komputer Universitas Jayabaya menggelar seminar literasi keamanan informasi dan pemanfaatan kecerdasan buatan yang bertanggung jawab bagi mahasiswa S1 Sistem Informasi di Kampus Pulomas.

Materi pembekalan membahas prinsip perlindungan data pribadi, pengendalian akses pada aplikasi organisasi, serta pemanfaatan analitika data secara etis di lingkungan akademik maupun industri.

Melalui kegiatan ini, mahasiswa dibiasakan membangun solusi digital yang tidak hanya cepat secara fungsional, tetapi juga patuh pada standar privasi dan tata kelola TI modern.`,
  },
  {
    id: 'art-8',
    slug: 'pelatihan-manajemen-proyek-agile-dan-desain-uiux-kampus-pulomas',
    judul: 'Pelatihan Manajemen Proyek Agile & Purwarupa UI/UX Bersama Mitra Industri',
    tipe: 'artikel',
    kategori: 'Kegiatan',
    penulis: 'Studio Desain Interaksi FIK',
    tanggal: '2026-09-18',
    status: 'terbit',
    foto: '/images/lab-software-fik.jpg',
    caption: 'Fig. 7 — Kolaborasi mahasiswa di Lab Software Ilmu Komputer dalam menyusun alur sistem enterprise dan rancangan antarmuka.',
    isi: `Studio Desain Interaksi dan Rekayasa Produk Fakultas Ilmu Komputer menyelenggarakan lokakarya intensif manajemen proyek Agile dan perancangan antarmuka berbasis kebutuhan pengguna selama dua hari penuh.

Peserta dibagi dalam kelompok lintas angkatan untuk memetakan alur proses bisnis menggunakan diagram BPMN, membuat wireframe interaktif di Figma, lalu mempresentasikan hasil uji keterpakaian di hadapan mentor praktisi.

Program pelatihan serupa dijadwalkan berlangsung rutin setiap semester sebagai jembatan persiapan magang dan proyek capstone mahasiswa.`,
  },
  {
    id: 'art-9',
    slug: 'strategi-analitika-data-bisnis-untuk-umkm-digital',
    judul: 'Strategi Analitika Data Bisnis untuk Mendorong Daya Saing UMKM Digital',
    tipe: 'artikel',
    kategori: 'Akademik',
    penulis: 'Laboratorium Analitika Data & BI',
    tanggal: '2026-09-12',
    status: 'terbit',
    foto: '/images/gedung-akademik-jayabaya.jpg',
    caption: 'Gedung akademik Universitas Jayabaya tempat diskusi riset terapan analitika data bisnis.',
    isi: `Pemanfaatan analitika data tidak lagi terbatas pada perusahaan berskala besar. Pelaku UMKM digital kini dapat memanfaatkan pencatatan transaksi harian untuk memahami pola belanja pelanggan dan memprediksi kebutuhan stok secara lebih akurat.

Dalam kajian terapan di Program Studi S1 Sistem Informasi, mahasiswa mempelajari cara membangun dasbor sederhana menggunakan SQL dan perangkat business intelligence agar pemilik usaha dapat mengambil keputusan berdasarkan data nyata.

Pendekatan bertahap ini membantu UMKM menekan pemborosan operasional sekaligus membuka peluang inovasi layanan yang lebih tepat sasaran.`,
  },
  {
    id: 'art-10',
    slug: 'peran-audit-tata-kelola-ti-di-era-perbankan-digital',
    judul: 'Peran Audit Tata Kelola TI dalam Menjaga Kepercayaan Perbankan Digital',
    tipe: 'artikel',
    kategori: 'Akademik',
    penulis: 'Kelompok Keahlian Tata Kelola TI',
    tanggal: '2026-09-05',
    status: 'terbit',
    foto: '/images/gedung-rektorat-jayabaya.jpg',
    caption: 'Gedung Rektorat Universitas Jayabaya di kawasan Kampus Pulomas, Jakarta Timur.',
    isi: `Pertumbuhan transaksi digital menuntut institusi keuangan memiliki standar tata kelola teknologi informasi yang kuat. Kerangka kerja seperti COBIT 2019 dan ISO 27001 menjadi rujukan penting untuk memastikan risiko operasional tetap terkendali.

Melalui mata kuliah Tata Kelola dan Audit Sistem Informasi, mahasiswa dilatih menilai kesiapan kontrol akses, keandalan pencadangan data, serta kepatuhan sistem terhadap regulasi nasional.

Bekal kompetensi ini sangat dibutuhkan industri finansial dan firma konsultan yang mencari lulusan Sistem Informasi berwawasan bisnis dan keamanan.`,
  },
  {
    id: 'art-11',
    slug: 'membangun-portofolio-uiux-dan-sistem-informasi-sejak-kuliah',
    judul: 'Panduan Membangun Portofolio UI/UX dan Sistem Informasi Sejak Masa Kuliah',
    tipe: 'artikel',
    kategori: 'Kegiatan',
    penulis: 'Studio Desain Interaksi FIK',
    tanggal: '2026-08-29',
    status: 'terbit',
    foto: '/images/gedung-perpustakaan-jayabaya.jpg',
    caption: 'Area perpustakaan Universitas Jayabaya sebagai ruang kolaborasi dan penyusunan portofolio mahasiswa.',
    isi: `Portofolio proyek nyata menjadi nilai tambah utama bagi lulusan Sistem Informasi saat memasuki dunia kerja. Dokumentasi yang jelas mengenai masalah pengguna, alur proses bisnis, hingga hasil uji keterpakaian jauh lebih meyakinkan dibandingkan sekadar tampilan visual.

Mahasiswa dianjurkan menyimpan studi kasus dari tugas mata kuliah inti, kegiatan organisasi, maupun proyek magang ke dalam satu katalog digital yang terstruktur rapi.

Dengan kebiasaan mendokumentasikan proses kerja secara profesional, lulusan lebih siap menghadapi wawancara posisi analis sistem, perancang produk, maupun konsultan TI.`,
  },
  {
    id: 'art-12',
    slug: 'workshop-persiapan-sertifikasi-sql-dan-cloud-bagi-mahasiswa',
    judul: 'Workshop Persiapan Sertifikasi SQL & Komputasi Awan bagi Mahasiswa Semester 5',
    tipe: 'berita',
    kategori: 'Akademik',
    penulis: 'Program Studi S1 Sistem Informasi',
    tanggal: '2026-09-25',
    status: 'terbit',
    foto: '/images/lab-software-fik.jpg',
    caption: 'Peserta workshop sertifikasi SQL dan komputasi awan di Laboratorium Perangkat Lunak FIK Unjaya.',
    isi: `Program Studi S1 Sistem Informasi menyelenggarakan workshop intensif persiapan sertifikasi pengelolaan basis data SQL dan dasar komputasi awan bagi mahasiswa semester lima di Kampus Pulomas.

Selama sesi praktik, peserta mengerjakan simulasi perancangan skema relasional, optimasi query, dan pemantauan layanan aplikasi di lingkungan cloud bersama instruktur praktisi industri.

Kegiatan ini menjadi langkah awal fakultas dalam memperluas perolehan sertifikat kompetensi pendamping ijazah bagi setiap lulusan.`,
  },
  {
    id: 'art-13',
    slug: 'bakti-sosial-literasi-digital-fik-unjaya-di-jakarta-timur',
    judul: 'Kegiatan Literasi Digital & Pendampingan UMKM oleh Sivitas FIK Unjaya',
    tipe: 'berita',
    kategori: 'Kegiatan',
    penulis: 'Humas Fakultas Ilmu Komputer',
    tanggal: '2026-09-14',
    status: 'terbit',
    foto: '/images/mahasiswa-fik-unjaya.jpg',
    caption: 'Mahasiswa dan dosen pendamping FIK Unjaya dalam kegiatan pengabdian literasi digital masyarakat.',
    isi: `Dosen bersama mahasiswa Fakultas Ilmu Komputer Universitas Jayabaya melaksanakan program literasi digital dan pendampingan pencatatan keuangan daring bagi pelaku usaha kecil di sekitar Jakarta Timur.

Peserta mendapatkan pelatihan praktis penggunaan aplikasi pembukuan sederhana, pengenalan keamanan transaksi nontunai, serta strategi dasar promosi produk secara daring.

Program pengabdian ini rutin dijalankan setiap semester sebagai wujud kontribusi nyata ilmu sistem informasi bagi masyarakat.`,
  },
  {
    id: 'art-14',
    slug: 'delegasi-fik-unjaya-lolos-final-lomba-desain-produk-digital-2026',
    judul: 'Delegasi FIK Unjaya Lolos Final Kompetisi Desain Produk Digital Tingkat Nasional',
    tipe: 'berita',
    kategori: 'Prestasi',
    penulis: 'Kemahasiswaan FIK Unjaya',
    tanggal: '2026-09-02',
    status: 'terbit',
    foto: '/images/ldkm-2026-fik.jpg',
    caption: 'Dokumentasi tim kemahasiswaan Fakultas Ilmu Komputer Universitas Jayabaya pada kegiatan pengembangan prestasi.',
    isi: `Dua tim mahasiswa Fakultas Ilmu Komputer Universitas Jayabaya berhasil menembus babak final kompetisi perancangan produk digital tingkat nasional berkat rancangan aplikasi layanan kampus dan manajemen bank sampah berbasis warga.

Penilaian dewan juri menekankan ketajaman riset pengguna, kejelasan alur interaksi, dan kesiapan purwarupa untuk diuji langsung di lapangan.

Fakultas memberikan dukungan penuh berupa pendampingan dosen pembimbing serta fasilitas uji keterpakaian di Studio Desain Interaksi sebelum tahap presentasi akhir.`,
  },
  {
    id: 'art-6',
    slug: 'draf-panduan-penulisan-skripsi-dan-proyek-capstone-2027',
    judul: 'Pembaruan Pedoman Penulisan Tugas Akhir dan Proyek Capstone Sistem Informasi',
    tipe: 'artikel',
    kategori: 'Akademik',
    penulis: 'Komisi Tugas Akhir',
    tanggal: '2026-09-15',
    status: 'draf',
    foto: '/images/gedung-perpustakaan-jayabaya.jpg',
    caption: 'Fig. 8 — Gedung perpustakaan dan layanan akademik Universitas Jayabaya sebagai pusat referensi tugas akhir mahasiswa.',
    isi: `Dokumen pedoman tugas akhir edisi terbaru tengah disiapkan untuk memberikan opsi jalur Proyek Capstone Industri sebagai alternatif skripsi konvensional bagi mahasiswa semester tujuh.

Dalam draf pedoman ini, mahasiswa dapat membangun sistem informasi utuh bagi mitra UMKM atau institusi disertai dokumentasi BPMN, uji keterpakaian pengguna, dan evaluasi dampak bisnis yang terukur.

Pedoman final akan segera diterbitkan setelah mendapat pengesahan rapat senat akademik fakultas bulan depan.`,
  },
];

// # Data awal profil Ikatan Alumni Fakultas Ilmu Komputer (IKA FIK Unjaya)
export const DEFAULT_IKATAN_ALUMNI: IkatanAlumniConfig = {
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

export const WORK_PROGRAMS: WorkProgram[] = [
  {
    id: 'pk-1',
    judul: 'Jayabaya Tech Day & Pameran Sistem Informasi',
    bidang: 'Akademik',
    tanggal: '5 Desember 2026',
    status: 'Direncanakan',
    foto: '/images/mahasiswa-fik-unjaya.jpg',
    ringkasan:
      'Pameran tahunan 40+ produk sistem informasi, dasbor analitika bisnis, dan purwarupa UI/UX karya mahasiswa di hadapan mitra industri.',
    penanggungJawab: 'Ketua Program Studi S1 Sistem Informasi & Himpunan Mahasiswa',
    targetPeserta: 'Mahasiswa FIK, Siswa SMA/SMK Mitra, Rekruter Teknologi',
  },
  {
    id: 'pk-2',
    judul: 'Bootcamp Audit TI & Keamanan Sistem Informasi',
    bidang: 'Kemahasiswaan',
    tanggal: '12 November 2026',
    status: 'Berjalan',
    foto: '/images/lab-software-fik.jpg',
    ringkasan:
      'Pelatihan intensif tata kelola risiko sistem, pengujian keamanan web, dan praktik audit kepatuhan TI selama enam pekan.',
    penanggungJawab: 'Laboratorium Tata Kelola TI & Cyber Defense Club',
    targetPeserta: '60 Mahasiswa Terpilih Lintas Angkatan',
  },
  {
    id: 'pk-3',
    judul: 'Klinik Riset Data Bisnis & Publikasi SINTA',
    bidang: 'Penelitian',
    tanggal: '21 September 2026',
    status: 'Terlaksana',
    foto: '/images/gedung-kampus-pulomas.png',
    ringkasan:
      'Pendampingan penulisan artikel ilmiah terindeks SINTA dan konferensi internasional dari hasil riset sistem informasi dan analitika data.',
    penanggungJawab: 'Unit Penelitian & Pengabdian Masyarakat FIK',
    targetPeserta: 'Dosen Pembimbing & 45 Mahasiswa Peneliti',
  },
  {
    id: 'pk-4',
    judul: 'Program Sertifikasi Business Intelligence & ERP',
    bidang: 'Akademik',
    tanggal: '18 Desember 2026',
    status: 'Direncanakan',
    foto: '/images/lab-software-fik.jpg',
    ringkasan:
      'Persiapan ujian sertifikasi analitika data SQL/Power BI dan implementasi sistem ERP bagi mahasiswa tingkat akhir S1 Sistem Informasi.',
    penanggungJawab: 'Ketua Program Studi S1 Sistem Informasi',
    targetPeserta: '80 Mahasiswa Semester 6 & 7',
  },
  {
    id: 'pk-5',
    judul: 'Desa Digital & Sistem Pembukuan UMKM Jakarta Timur',
    bidang: 'Pengabdian',
    tanggal: '14 November 2026',
    status: 'Berjalan',
    foto: '/images/gedung-akademik-jayabaya.jpg',
    ringkasan:
      'Pendampingan digitalisasi inventori, pencatatan keuangan, dan sistem kasir berbasis web bagi 25 pelaku UMKM binaan.',
    penanggungJawab: 'Unit Pengabdian Masyarakat & Prodi S1 Sistem Informasi',
    targetPeserta: '25 Pelaku UMKM & 30 Mahasiswa Relawan',
  },
  {
    id: 'pk-6',
    judul: 'Latihan Dasar Kepemimpinan Mahasiswa (LDKM) FIK 2026',
    bidang: 'Kemahasiswaan',
    tanggal: '10 Agustus 2026',
    status: 'Terlaksana',
    foto: '/images/ldkm-2026-fik.jpg',
    ringkasan:
      'Pembinaan karakter kepemimpinan, kerja tim organisasi kemahasiswaan, dan kesiapan berkontribusi bagi mahasiswa Fakultas Ilmu Komputer.',
    penanggungJawab: 'Senat Mahasiswa & IMSII FIK Universitas Jayabaya',
    targetPeserta: '75 Mahasiswa Baru & Pengurus Organisasi FIK',
  },
  {
    id: 'pk-7',
    judul: 'Workshop Desain Produk Digital & Usability Testing',
    bidang: 'Akademik',
    tanggal: '22 Januari 2027',
    status: 'Direncanakan',
    foto: '/images/mahasiswa-fik-unjaya.jpg',
    ringkasan:
      'Lokakarya dua hari perancangan purwarupa Figma, pemetaan perjalanan pengguna, dan pengujian keterpakaian bersama praktisi produk digital.',
    penanggungJawab: 'Studio Desain Interaksi & Prodi S1 Sistem Informasi',
    targetPeserta: '50 Mahasiswa Semester 3 & 5',
  },
  {
    id: 'pk-8',
    judul: 'Forum Kemitraan Industri & Career Fair TI',
    bidang: 'Kemahasiswaan',
    tanggal: '18 Februari 2027',
    status: 'Direncanakan',
    foto: '/images/gedung-rektorat-jayabaya.jpg',
    ringkasan:
      'Pertemuan mitra industri teknologi, sesi rekrutmen magang bersertifikat, dan ulasan CV bagi mahasiswa tingkat akhir serta alumni muda.',
    penanggungJawab: 'Bagian Kemahasiswaan & IKA FIK Unjaya',
    targetPeserta: '120 Mahasiswa Akhir, Alumni & 15 Mitra Perusahaan',
  },
  {
    id: 'pk-9',
    judul: 'Hibah Riset Kolaboratif Dosen & Mahasiswa',
    bidang: 'Penelitian',
    tanggal: '10 Maret 2027',
    status: 'Berjalan',
    foto: '/images/gedung-perpustakaan-jayabaya.jpg',
    ringkasan:
      'Pendanaan internal riset terapan bidang analitika data bisnis, tata kelola TI, dan transformasi digital layanan publik berbasis luaran jurnal.',
    penanggungJawab: 'Unit Penelitian & Publikasi Ilmiah FIK',
    targetPeserta: '10 Tim Kolaborasi Dosen & Mahasiswa',
  },
  {
    id: 'pk-10',
    judul: 'Pelatihan Literasi Keamanan Siber untuk Sekolah Mitra',
    bidang: 'Pengabdian',
    tanggal: '15 April 2027',
    status: 'Direncanakan',
    foto: '/images/gedung-kampus-pulomas.png',
    ringkasan:
      'Edukasi keamanan akun, privasi data pribadi, dan pencegahan rekayasa sosial bagi guru serta siswa SMA/SMK di sekitar Jakarta Timur.',
    penanggungJawab: 'Unit Pengabdian Masyarakat & SEMA FIK',
    targetPeserta: '150 Siswa & Guru Sekolah Mitra Jakarta Timur',
  },
];

export const MEETING_AGENDAS: MeetingAgenda[] = [
  {
    id: 'ag-1',
    hari: '10',
    bulan: 'Nov',
    tahun: '2026',
    judul: 'Rapat Koordinasi Pimpinan Fakultas & Prodi S1 Sistem Informasi',
    waktu: '09.00 WIB',
    tempat: 'Ruang Rapat Dekanat Lt. 2',
    pemimpin: 'Dr. Ir. Hendra Wijaya, M.Kom.',
    ringkas: 'Penyelarasan jadwal praktikum ERP & analitika data semester genap serta alokasi anggaran riset mahasiswa.',
    status: 'Direncanakan',
  },
  {
    id: 'ag-2',
    hari: '02',
    bulan: 'Okt',
    tahun: '2026',
    judul: 'Rapat Finalisasi Borang Akreditasi & Penjaminan Mutu Internal',
    waktu: '10.00 WIB',
    tempat: 'Ruang Rapat Dekanat Lt. 2',
    pemimpin: 'Tim Gugus Penjaminan Mutu FIK',
    ringkas: 'Verifikasi dokumen LED Prodi Sistem Informasi, capaian pembelajaran lulusan (CPL), serta bukti tracer study alumni.',
    status: 'Terlaksana',
  },
];

export const LECTURERS: Lecturer[] = [
  {
    id: 'dsn-1',
    nama: 'Dr. Ir. Hendra Wijaya, M.Kom.',
    nidn: '0314087402',
    jabatan: 'Dekan Fakultas & Lektor Kepala',
    prodi: 'Sistem Informasi',
    konsentrasi: 'Analitika Data & BI',
    keahlian: ['Kecerdasan Bisnis', 'Analitika Data', 'Arsitektur Sistem Informasi'],
    pendidikan: 'S3 Ilmu Komputer — Universitas Indonesia',
    email: 'hendra.wijaya@jayabaya.ac.id',
    foto: '',
    risetFokus: 'Pengambilan keputusan berbasis data dan sistem cerdas untuk sektor publik.',
  },
  {
    id: 'dsn-2',
    nama: 'Dr. Ratna Sari Dewi, M.T.',
    nidn: '0321058104',
    jabatan: 'Wakil Dekan Bidang Akademik',
    prodi: 'Sistem Informasi',
    konsentrasi: 'Enterprise & Tata Kelola TI',
    keahlian: ['Tata Kelola TI (COBIT)', 'Enterprise Architecture', 'Audit Sistem'],
    pendidikan: 'S3 Teknik Elektro & Informatika — ITB',
    email: 'ratna.dewi@jayabaya.ac.id',
    foto: '',
    risetFokus: 'Kematangan tata kelola TI dan mitigasi risiko digital pada perbankan.',
  },
  {
    id: 'dsn-3',
    nama: 'Dina Maharani, S.Kom., M.MSI.',
    nidn: '0318028903',
    jabatan: 'Ketua Program Studi S1 Sistem Informasi',
    prodi: 'Sistem Informasi',
    konsentrasi: 'Produk Digital & UI/UX',
    keahlian: ['UI/UX Engineering', 'Analisis & Perancangan Sistem', 'Manajemen Produk'],
    pendidikan: 'S2 Manajemen Sistem Informasi — Universitas Gunadarma',
    email: 'dina.maharani@jayabaya.ac.id',
    foto: '',
    risetFokus: 'Evaluasi keterpakaian aplikasi layanan publik dan desain interaksi inklusif.',
  },
  {
    id: 'dsn-4',
    nama: 'Fajar Nugroho, S.Kom., M.Cs.',
    nidn: '0309118601',
    jabatan: 'Kepala Laboratorium Sistem Enterprise & Data',
    prodi: 'Sistem Informasi',
    konsentrasi: 'Enterprise & Tata Kelola TI',
    keahlian: ['Sistem Enterprise (ERP)', 'Basis Data Terdistribusi', 'Integrasi Cloud'],
    pendidikan: 'S2 Ilmu Komputer — Universitas Gadjah Mada',
    email: 'fajar.nugroho@jayabaya.ac.id',
    foto: '',
    risetFokus: 'Implementasi sistem informasi terpadu dan otomasi proses bisnis UMKM.',
  },
  {
    id: 'dsn-5',
    nama: 'Rina Puspita Sari, S.Kom., M.Kom.',
    nidn: '0315048802',
    jabatan: 'Dosen Tetap & Sekretaris Program Studi',
    prodi: 'Sistem Informasi',
    konsentrasi: 'Analitika Data & BI',
    keahlian: ['Data Warehousing', 'Statistika Bisnis', 'Visualisasi Data'],
    pendidikan: 'S2 Ilmu Komputer — Universitas Indonesia',
    email: 'rina.puspita@jayabaya.ac.id',
    foto: '',
    risetFokus: 'Pemodelan data warehouse untuk pelaporan kinerja operasional pendidikan.',
  },
  {
    id: 'dsn-6',
    nama: 'Budi Santoso, S.T., M.T.I.',
    nidn: '0322078301',
    jabatan: 'Dosen Tetap & Gugus Penjaminan Mutu',
    prodi: 'Sistem Informasi',
    konsentrasi: 'Enterprise & Tata Kelola TI',
    keahlian: ['Manajemen Risiko TI', 'ISO 27001', 'Keamanan Informasi'],
    pendidikan: 'S2 Teknologi Informasi — Universitas Indonesia',
    email: 'budi.santoso@jayabaya.ac.id',
    foto: '',
    risetFokus: 'Evaluasi kepatuhan keamanan aplikasi web dan kontrol akses institusi.',
  },
  {
    id: 'dsn-7',
    nama: 'Siti Nurhaliza, S.Kom., M.M.S.I.',
    nidn: '0308129001',
    jabatan: 'Dosen Tetap & Koordinator Magang Industri',
    prodi: 'Sistem Informasi',
    konsentrasi: 'Produk Digital & UI/UX',
    keahlian: ['Riset Pengguna', 'Desain Interaksi', 'Manajemen Proyek Agile'],
    pendidikan: 'S2 Manajemen Sistem Informasi — Universitas Gunadarma',
    email: 'siti.nurhaliza@jayabaya.ac.id',
    foto: '',
    risetFokus: 'Penerapan metode design thinking pada layanan digital mahasiswa dan UMKM.',
  },
  {
    id: 'dsn-8',
    nama: 'Andi Saputra, S.Kom., M.Kom.',
    nidn: '0319038703',
    jabatan: 'Dosen Tetap Sistem Informasi',
    prodi: 'Sistem Informasi',
    konsentrasi: 'Analitika Data & BI',
    keahlian: ['Machine Learning Terapan', 'Pemrosesan Data', 'Python Analitik'],
    pendidikan: 'S2 Ilmu Komputer — IPB University',
    email: 'andi.saputra@jayabaya.ac.id',
    foto: '',
    risetFokus: 'Prediksi perilaku pelanggan dan segmentasi pasar berbasis data transaksi.',
  },
  {
    id: 'dsn-9',
    nama: 'Maya Anggraini, S.E., M.S.I.',
    nidn: '0327098504',
    jabatan: 'Dosen Tetap & Pembina Kewirausahaan Digital',
    prodi: 'Sistem Informasi',
    konsentrasi: 'Enterprise & Tata Kelola TI',
    keahlian: ['Sistem Informasi Akuntansi', 'E-Business', 'Transformasi Digital'],
    pendidikan: 'S2 Sistem Informasi — Institut Teknologi Sepuluh Nopember',
    email: 'maya.anggraini@jayabaya.ac.id',
    foto: '',
    risetFokus: 'Adopsi sistem pembukuan daring dan e-commerce bagi usaha mikro lokal.',
  },
  {
    id: 'dsn-10',
    nama: 'Dimas Pratama, S.Kom., M.Cs.',
    nidn: '0311069102',
    jabatan: 'Dosen Tetap & Pembina Riset Web Modern',
    prodi: 'Sistem Informasi',
    konsentrasi: 'Produk Digital & UI/UX',
    keahlian: ['Arsitektur Web Modern', 'Integrasi API', 'Kualitas Perangkat Lunak'],
    pendidikan: 'S2 Ilmu Komputer — Universitas Gadjah Mada',
    email: 'dimas.pratama@jayabaya.ac.id',
    foto: '',
    risetFokus: 'Pengembangan aplikasi web aksesibel berkinerja tinggi dan pengujian otomatis.',
  },
];

export const ALUMNI_STORIES: AlumniStory[] = [
  {
    id: 'al-1',
    nama: 'Nadia Kusuma, S.Kom.',
    angkatan: 2020,
    prodi: 'Sistem Informasi',
    konsentrasi: '',
    peran: 'Data & BI Analyst',
    perusahaan: 'PT Mitra Logistik Cerdas',
    capaian: '',
    kutipan:
      'Kuliah di Fakultas Ilmu Komputer Universitas Jayabaya membentuk pola pikir analitis saya. Kurikulum dan dosen yang kompeten sangat membantu saat mulai bekerja di industri logistik.',
    foto: '',
  },
  {
    id: 'al-2',
    nama: 'Bagas Adriansyah, S.Kom.',
    angkatan: 2021,
    prodi: 'Sistem Informasi',
    konsentrasi: '',
    peran: 'Product Designer',
    perusahaan: 'Karya Awan Indonesia',
    capaian: '',
    kutipan:
      'Pengalaman belajar di Kampus Pulomas sangat berkesan. Selain materi di kelas, kegiatan proyek kelompok melatih saya merancang aplikasi yang benar-benar dibutuhkan pengguna.',
    foto: '',
  },
  {
    id: 'al-3',
    nama: 'Tania Putri Ramadhani, S.Kom.',
    angkatan: 2019,
    prodi: 'Sistem Informasi',
    konsentrasi: '',
    peran: 'IT Audit Specialist',
    perusahaan: 'Bank Digital Cakra Nusantara',
    capaian: '',
    kutipan:
      'Dasar tata kelola TI dan analisis sistem yang saya pelajari selama kuliah di Jayabaya menjadi bekal utama saat menangani audit dan kepatuhan sistem perbankan.',
    foto: '',
  },
  {
    id: 'al-4',
    nama: 'Rizky Pratama Wijaya, S.Kom.',
    angkatan: 2018,
    prodi: 'Sistem Informasi',
    konsentrasi: '',
    peran: 'ERP Consultant',
    perusahaan: 'PT Nusantara Digital Solusi',
    capaian: '',
    kutipan:
      'Praktik pemodelan proses bisnis dan basis data di laboratorium membuat saya siap terjun langsung menjadi konsultan implementasi sistem perusahaan.',
    foto: '',
  },
  {
    id: 'al-5',
    nama: 'Aulia Rahma, S.Kom.',
    angkatan: 2022,
    prodi: 'Sistem Informasi',
    konsentrasi: '',
    peran: 'Analytics Engineer',
    perusahaan: 'FinTech Pembayaran Nusantara',
    capaian: '',
    kutipan:
      'Kombinasi mata kuliah basis data, statistik bisnis, dan bimbingan dosen membuat saya percaya diri bergabung di tim data sejak lulus.',
    foto: '',
  },
];

// # [FOTO KAMPUS & KEGIATAN FAKULTAS — DISIMPAN DI FOLDER public/images/]
export const CAMPUS_OVERVIEW_PHOTOS: CampusPhotoItem[] = [
  {
    id: 'camp-1',
    judul: 'Gedung Utama Perkuliahan Universitas Jayabaya Pulomas',
    keterangan: 'Foto 1 — Tampak depan Gedung Kampus Utama Pulomas',
    foto: '/images/gedung-kampus-pulomas.png',
  },
  {
    id: 'camp-2',
    judul: 'Laboratorium Software Ilmu Komputer Jayabaya',
    keterangan: 'Foto 2 — Suasana praktik laboratorium perangkat lunak mahasiswa FIK',
    foto: '/images/lab-software-fik.jpg',
  },
  {
    id: 'camp-3',
    judul: 'Kawasan Gedung Rektorat & Akademik Universitas Jayabaya',
    keterangan: 'Foto 3 — Kompleks gedung perkuliahan dan layanan akademik terpadu',
    foto: '/images/gedung-rektorat-jayabaya.jpg',
  },
];

// # [DATA BEASISWA FAKULTAS & UNIVERSITAS — NANTI BISA DISAMBUNGKAN KE TABEL 'scholarships' LARAVEL]
export const SCHOLARSHIPS: ScholarshipItem[] = [
  {
    id: 'bea-kip',
    nama: 'Beasiswa KIP-Kuliah',
    penyelenggara: 'Kemendikbudristek Republik Indonesia',
    kategori: 'Pemerintah',
    ringkas:
      'Program bantuan biaya pendidikan penuh dari pemerintah bagi lulusan SMA/SMK sederajat yang memiliki potensi akademik baik namun memiliki keterbatasan ekonomi.',
    manfaat: [
      'Pembebasan biaya kuliah (UKT/SPP) hingga lulus sesuai ketentuan program studi.',
      'Bantuan biaya hidup bulanan yang disalurkan langsung ke rekening mahasiswa penerima.',
    ],
    syaratUtama: [
      'Terdaftar pada portal KIP-Kuliah Kemendikbudristek dan memilih Universitas Jayabaya.',
      'Melampirkan bukti keterbatasan ekonomi resmi (KIP/PKH/DTKS atau SKTM sesuai ketentuan).',
    ],
  },
  {
    id: 'bea-kjmu',
    nama: 'Beasiswa KJMU (Kartu Jakarta Mahasiswa Unggul)',
    penyelenggara: 'Pemerintah Provinsi DKI Jakarta',
    kategori: 'Pemprov DKI',
    ringkas:
      'Program bantuan biaya peningkatan mutu pendidikan tinggi bagi calon dan mahasiswa aktif yang berdomisili di DKI Jakarta dan memenuhi kriteria penerima manfaat.',
    manfaat: [
      'Dukungan biaya penyelenggaraan pendidikan setiap semester.',
      'Bantuan biaya penunjang kuliah bagi mahasiswa asal DKI Jakarta yang lolos verifikasi.',
    ],
    syaratUtama: [
      'Memiliki KTP dan Kartu Keluarga (KK) DKI Jakarta serta terdaftar dalam basis data penerima manfaat Pemprov DKI.',
      'Lulus seleksi masuk Fakultas Ilmu Komputer Universitas Jayabaya dan menjaga indeks prestasi akademik.',
    ],
  },
  {
    id: 'bea-yayasan',
    nama: 'Beasiswa Yayasan Pendidikan Jayabaya',
    penyelenggara: 'Yayasan Universitas Jayabaya',
    kategori: 'Yayasan',
    ringkas:
      'Skema beasiswa dan keringanan biaya pendidikan resmi dari Yayasan Pendidikan Jayabaya untuk jalur prestasi akademik, non-akademik, maupun mahasiswa aktif berprestasi.',
    manfaat: [
      'Potongan biaya pengembangan/UKT sesuai peringkat prestasi rapor, UTBK, atau kejuaraan bidang IT.',
      'Kesempatan beasiswa lanjutan bagi mahasiswa aktif berprestasi di tingkat fakultas maupun nasional.',
    ],
    syaratUtama: [
      'Menyerahkan transkrip nilai rapor/IPK atau sertifikat prestasi lomba akademik/non-akademik.',
      'Mengajukan berkas permohonan melalui Sekretariat Dekanat & Bagian Kemahasiswaan.',
    ],
  },
];

// # [DATA ORGANISASI MAHASISWA — KHUSUS SENAT MAHASISWA FAKULTAS ILMU KOMPUTER]
export const STUDENT_ORGANIZATIONS: StudentOrganization[] = [
  {
    id: 'orm-senat',
    singkatan: 'SEMA FIK',
    nama: 'Senat Mahasiswa Fakultas Ilmu Komputer Universitas Jayabaya',
    jenis: 'Lembaga Perwakilan & Aspirasi Mahasiswa Fakultas',
    deskripsi:
      'Senat Mahasiswa Fakultas Ilmu Komputer (SEMA FIK) merupakan satu-satunya organisasi kemahasiswaan tingkat fakultas yang menjalankan fungsi legislasi kemahasiswaan, penyaluran aspirasi mahasiswa kepada pimpinan fakultas, serta pengawasan dan koordinasi kegiatan kemahasiswaan.',
    komisi: [
      'Komisi I — Aspirasi, Advokasi & Kesejahteraan Mahasiswa',
      'Komisi II — Pengembangan Akademik, Riset & Inovasi TI',
      'Komisi III — Minat Bakat, Kepemimpinan & Pengabdian Masyarakat',
      'Komisi IV — Hubungan Eksternal, Alumni & Komunikasi Publik',
    ],
    kegiatanUtama: [
      'Forum Serap Aspirasi Mahasiswa & Dialog Bersama Dekanat',
      'Pengawasan Program Kerja Kemahasiswaan & Anggaran Kegiatan',
      'Penyelenggaraan Kegiatan Ilmiah, Pengabdian Masyarakat & Kaderisasi',
    ],
  },
];

// # [TAUTAN LAYANAN RESMI UNIVERSITAS JAYABAYA — SESUAI PORTAL FH JAYABAYA]
export const DIGITAL_SERVICES: DigitalServiceItem[] = [
  {
    id: 'srv-siakad-mhs',
    kode: 'SIAKAD',
    nama: 'SIAKAD Mahasiswa',
    kategori: 'Mahasiswa',
    deskripsi:
      'Portal layanan akademik resmi mahasiswa untuk pengisian Kartu Rencana Studi (KRS), pemantauan Kartu Hasil Studi (KHS), jadwal kuliah, presensi, dan riwayat administrasi.',
    fiturUtama: ['Pengisian KRS Online', 'Transkrip & KHS', 'Jadwal Perkuliahan'],
    url: 'https://mahasiswa.jayabaya.ac.id/',
    labelTombol: 'Masuk SIAKAD Mahasiswa',
  },
  {
    id: 'srv-lms',
    kode: 'LMS',
    nama: 'Learning Management System (E-Learning)',
    kategori: 'Mahasiswa',
    deskripsi:
      'Ruang belajar daring terpadu Universitas Jayabaya untuk mengunduh modul praktikum, mengumpulkan tugas kuliah, mengikuti kuis, dan berdiskusi bersama dosen pengampu.',
    fiturUtama: ['Materi & Modul Praktikum', 'Pengumpulan Tugas', 'Forum Diskusi Kelas'],
    url: 'https://elearning.jayabaya.ac.id/',
    labelTombol: 'Buka E-Learning',
  },
  {
    id: 'srv-siakad-dsn',
    kode: 'SIAKAD',
    nama: 'SIAKAD Dosen',
    kategori: 'Dosen & Riset',
    deskripsi:
      'Sistem administrasi akademik khusus dosen untuk pengelolaan jadwal mengajar, persetujuan KRS mahasiswa bimbingan, pencatatan kehadiran, dan pengisian nilai akhir.',
    fiturUtama: ['Perwalian & Validasi KRS', 'Presensi Perkuliahan', 'Input Nilai Mahasiswa'],
    url: 'https://dosen.jayabaya.ac.id/',
    labelTombol: 'Masuk SIAKAD Dosen',
  },
  {
    id: 'srv-elibrary',
    kode: 'LIBRARY',
    nama: 'E-Library (Perpustakaan Digital)',
    kategori: 'Dosen & Riset',
    deskripsi:
      'Layanan perpustakaan digital Universitas Jayabaya yang menyediakan katalog buku teks komputasi, jurnal ilmiah, serta repositori tugas akhir dan penelitian.',
    fiturUtama: ['Katalog Buku Digital', 'Repositori Skripsi', 'Akses Jurnal Ilmiah'],
    url: 'https://pustaka.jayabaya.ac.id/',
    labelTombol: 'Kunjungi E-Library',
  },
  {
    id: 'srv-pmb-reg',
    kode: 'PMB',
    nama: 'PMB Jalur Reguler',
    kategori: 'Pendaftaran PMB',
    deskripsi:
      'Portal resmi pendaftaran calon mahasiswa baru Program Sarjana (S1) Sistem Informasi Universitas Jayabaya untuk jalur reguler lulusan SMA/SMK/MA sederajat.',
    fiturUtama: ['Pendaftaran Online 24 Jam', 'Pilih Prodi S1 Sistem Informasi', 'Unggah Berkas Seleksi'],
    url: 'https://pmb.jayabaya.ac.id/',
    labelTombol: 'Daftar PMB Reguler',
  },
  {
    id: 'srv-pmb-rpl',
    kode: 'PMB',
    nama: 'PMB Jalur RPL (Rekognisi Pembelajaran Lampau)',
    kategori: 'Pendaftaran PMB',
    deskripsi:
      'Jalur pendaftaran mahasiswa baru melalui penyetaraan capaian belajar dari pengalaman kerja profesional atau pendidikan sebelumnya bagi praktisi dan karyawan.',
    fiturUtama: ['Konversi SKS Pengalaman Kerja', 'Jadwal Kuliah Fleksibel', 'Asesmen Portofolio'],
    url: 'https://rpl.jayabaya.ac.id/',
    labelTombol: 'Daftar PMB Jalur RPL',
  },
];

export interface FacultyHighlightStat {
  angka: string;
  label: string;
  keterangan: string;
  target: 'sistem-informasi' | 'dosen';
}

export const FACULTY_HIGHLIGHTS: FacultyHighlightStat[] = [
  {
    angka: '1',
    label: 'Program Studi',
    keterangan: 'S1 Sistem Informasi (S.Kom.) terakreditasi resmi nasional.',
    target: 'sistem-informasi',
  },
  {
    angka: '26',
    label: 'Dosen & Tendik',
    keterangan: 'Tenaga pendidik akademisi, praktisi industri, dan staf akademik.',
    target: 'dosen',
  },
  {
    angka: '144',
    label: 'Total SKS',
    keterangan: 'Kurikulum OBE 8 semester terintegrasi praktik lab & magang.',
    target: 'sistem-informasi',
  },
];

// # [DATA KALENDER AKADEMIK RESMI UNIVERSITAS JAYABAYA — DISESUAIKAN DENGAN fh.jayabaya.ac.id/halaman/kalender-akademik]
export const ACADEMIC_CALENDAR: AcademicCalendarData = {
  judul: 'Kalender Akademik Semester Genap TA. 2026/2027',
  subtitle: 'Universitas Jayabaya',
  intro: 'Berikut jadwal pelaksanaan kegiatan akademik Semester Genap Tahun Akademik 2026/2027.',
  catatanPenutup:
    'Seluruh mahasiswa, dosen, dan tenaga kependidikan Universitas Jayabaya diharapkan dapat memperhatikan dan menyesuaikan pelaksanaan kegiatan akademik berdasarkan jadwal tersebut.',
  penetapan: 'Ditetapkan di Jakarta, 26 November 2026.',
  praSemester: [
    {
      id: 'pra-1',
      bagian: 'A. Pra Semester',
      kegiatan: 'Pengisian Kartu Rencana Studi (KRS)',
      periode: '15 Februari – 9 April 2027',
    },
    {
      id: 'pra-2',
      bagian: 'A. Pra Semester',
      kegiatan: 'Pembayaran Biaya Pendidikan',
      periode: '15 Februari – 9 April 2027',
    },
  ],
  kegiatanAkademik: [
    {
      id: 'keg-1',
      bagian: 'B. Kegiatan Akademik',
      kegiatan: 'Perkuliahan Semester Genap',
      periode: '1 Maret – 18 Juni 2027',
    },
    {
      id: 'keg-2',
      bagian: 'B. Kegiatan Akademik',
      kegiatan: 'Ujian Tengah Semester (UTS)',
      periode: '26 – 30 April 2027',
    },
    {
      id: 'keg-3',
      bagian: 'B. Kegiatan Akademik',
      kegiatan: 'Minggu Tenang',
      periode: '21 – 25 Juni 2027',
    },
    {
      id: 'keg-4',
      bagian: 'B. Kegiatan Akademik',
      kegiatan: 'Ujian Akhir Semester (UAS)',
      periode: '28 Juni – 2 Juli 2027',
    },
    {
      id: 'keg-5',
      bagian: 'B. Kegiatan Akademik',
      kegiatan: 'Semester Antara',
      periode: '5 Juli – 31 Agustus 2027',
    },
  ],
  semesterAntara: {
    periode: '5 Juli – 31 Agustus 2027',
    rincian: [
      'Semester Pendek (SP) dan Remedial.',
      'Ujian Skripsi, Tesis, dan Disertasi.',
      'Penyerahan Arsip Nilai ke Biro Administrasi Akademik (BAA).',
      'Monitoring dan Evaluasi Data Akademik.',
    ],
  },
  batasPelaporan: [
    {
      id: 'lap-1',
      bagian: 'D. Batas Akhir Pelaporan Akademik',
      kegiatan: 'Laporan Yudisium',
      periode: '27 Agustus 2027',
    },
    {
      id: 'lap-2',
      bagian: 'D. Batas Akhir Pelaporan Akademik',
      kegiatan: 'Pelaporan Neo Feeder',
      periode: '31 Agustus 2027',
    },
  ],
  hariLibur: [
    {
      id: 'lib-1',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '8 Maret 2027',
      kegiatan: 'Hari Suci Nyepi Tahun Baru Saka 1949',
    },
    {
      id: 'lib-2',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '9, 12, dan 15 Maret 2027',
      kegiatan: 'Cuti Bersama Idul Fitri',
    },
    {
      id: 'lib-3',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '10 – 11 Maret 2027',
      kegiatan: 'Hari Raya Idul Fitri 1448 H',
    },
    {
      id: 'lib-4',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '25 Maret 2027',
      kegiatan: 'Cuti Bersama Wafat Yesus Kristus',
    },
    {
      id: 'lib-5',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '26 Maret 2027',
      kegiatan: 'Wafat Yesus Kristus',
    },
    {
      id: 'lib-6',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '1 Mei 2027',
      kegiatan: 'Hari Buruh Internasional',
    },
    {
      id: 'lib-7',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '6 Mei 2027',
      kegiatan: 'Kenaikan Yesus Kristus',
    },
    {
      id: 'lib-8',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '17 Mei 2027',
      kegiatan: 'Hari Raya Idul Adha 1448 H',
    },
    {
      id: 'lib-9',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '18 Mei 2027',
      kegiatan: 'Cuti Bersama Idul Adha',
    },
    {
      id: 'lib-10',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '19 Mei 2027',
      kegiatan: 'Cuti Bersama Hari Raya Waisak',
    },
    {
      id: 'lib-11',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '20 Mei 2027',
      kegiatan: 'Hari Raya Waisak 2571 BE',
    },
    {
      id: 'lib-12',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '1 Juni 2027',
      kegiatan: 'Hari Lahir Pancasila',
    },
    {
      id: 'lib-13',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '6 Juni 2027',
      kegiatan: 'Tahun Baru Islam 1449 H',
    },
    {
      id: 'lib-14',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '15 Agustus 2027',
      kegiatan: 'Maulid Nabi Muhammad SAW',
    },
    {
      id: 'lib-15',
      bagian: 'E. Hari Libur dan Cuti Bersama',
      periode: '17 Agustus 2027',
      kegiatan: 'Proklamasi Kemerdekaan Republik Indonesia',
    },
  ],
};

// # [DATA AWAL GALERI KAMPUS — Menggunakan 7 foto asli di folder public/images/]
export const INITIAL_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    judul: 'Gedung Utama Perkuliahan Kampus Pulomas',
    kategori: 'Fasilitas',
    tanggal: '2026-10-20',
    foto: '/images/gedung-kampus-pulomas.png',
    caption:
      'Tampak depan gedung perkuliahan Fakultas Ilmu Komputer Universitas Jayabaya di kawasan Kampus Pulomas, Jakarta Timur.',
  },
  {
    id: 'gal-2',
    judul: 'Praktikum Perangkat Lunak & Basis Data',
    kategori: 'Akademik',
    tanggal: '2026-10-28',
    foto: '/images/lab-software-fik.jpg',
    caption:
      'Mahasiswa Program Studi S1 Sistem Informasi mengikuti praktikum pemodelan sistem, SQL, dan pengembangan aplikasi di Lab Software FIK.',
  },
  {
    id: 'gal-3',
    judul: 'Latihan Dasar Kepemimpinan Mahasiswa (LDKM) 2026',
    kategori: 'Kemahasiswaan',
    tanggal: '2026-08-10',
    foto: '/images/ldkm-2026-fik.jpg',
    caption:
      'Peserta dan pengurus organisasi kemahasiswaan Fakultas Ilmu Komputer pada penutupan LDKM 2026.',
  },
  {
    id: 'gal-4',
    judul: 'Kolaborasi Tim Mahasiswa S1 Sistem Informasi',
    kategori: 'Prestasi',
    tanggal: '2026-11-03',
    foto: '/images/mahasiswa-fik-unjaya.jpg',
    caption:
      'Delegasi mahasiswa Fakultas Ilmu Komputer Universitas Jayabaya setelah mengikuti sesi kompetisi dan inovasi digital nasional.',
  },
  {
    id: 'gal-5',
    judul: 'Gedung Akademik Terpadu Universitas Jayabaya',
    kategori: 'Fasilitas',
    tanggal: '2026-09-14',
    foto: '/images/gedung-akademik-jayabaya.jpg',
    caption:
      'Ruang perkuliahan dan layanan akademik terpadu yang mendukung aktivitas belajar mengajar mahasiswa lintas program studi.',
  },
  {
    id: 'gal-6',
    judul: 'Gedung Perpustakaan & Pusat Referensi',
    kategori: 'Fasilitas',
    tanggal: '2026-09-15',
    foto: '/images/gedung-perpustakaan-jayabaya.jpg',
    caption:
      'Area layanan perpustakaan Universitas Jayabaya sebagai sumber literatur, jurnal ilmiah, dan referensi tugas akhir mahasiswa.',
  },
  {
    id: 'gal-7',
    judul: 'Kompleks Gedung Rektorat Universitas Jayabaya',
    kategori: 'Kegiatan',
    tanggal: '2026-08-25',
    foto: '/images/gedung-rektorat-jayabaya.jpg',
    caption:
      'Kawasan gedung rektorat dan pusat layanan administrasi universitas di Kampus Pulomas, Jakarta Timur.',
  },
];

// # [DATA AWAL PENELITIAN & PUBLIKASI ILMIAH DOSEN — Sesuai nama dosen di tabel lecturers]
export const INITIAL_RESEARCH_ITEMS: ResearchItem[] = [
  {
    id: 'res-1',
    judul: 'Model Analitika Prediktif Berbasis Business Intelligence untuk Optimalisasi Stok Ritel Nasional',
    penulis: 'Dr. Ir. Hendra Wijaya, M.Kom., Dina Maharani, S.Kom., M.MSI.',
    tahun: 2026,
    jenis: 'Jurnal Ilmiah',
    publikasi: 'International Journal of Information Systems & Analytics (Vol. 14, No. 2)',
    tautan: 'https://doi.org/10.5555/ijisa.2026.14203',
    abstrak:
      'Penelitian ini merancang kerangka gudang data dan model analitika prediktif untuk membantu perusahaan ritel meminimalkan selisih persediaan lintas cabang. Hasil uji coba selama enam bulan menunjukkan peningkatan akurasi peramalan permintaan hingga 18,4% dibandingkan metode pelaporan konvensional.',
  },
  {
    id: 'res-2',
    judul: 'Evaluasi Tingkat Kematangan Tata Kelola TI Menggunakan Kerangka COBIT 2019 pada Sektor Perbankan Digital',
    penulis: 'Dr. Ratna Sari Dewi, M.T.',
    tahun: 2026,
    jenis: 'Jurnal Ilmiah',
    publikasi: 'Jurnal Sistem Informasi & Tata Kelola TI Indonesia (SINTA 2)',
    tautan: 'https://doi.org/10.5555/jsitki.2026.0801',
    abstrak:
      'Studi ini mengukur tingkat kapabilitas pengelolaan risiko dan keamanan layanan pada tiga institusi perbankan digital di Jakarta menggunakan domain APO dan DSS pada COBIT 2019. Rekomendasi peta jalan perbaikan dirumuskan untuk mendukung kepatuhan regulasi dan ketahanan layanan.',
  },
  {
    id: 'res-3',
    judul: 'Perancangan Ulang Antarmuka Portal Layanan Akademik Menggunakan Pendekatan User-Centered Design',
    penulis: 'Dina Maharani, S.Kom., M.MSI.',
    tahun: 2025,
    jenis: 'Prosiding',
    publikasi: 'Prosiding Seminar Nasional Sistem Informasi & Teknologi (SENASTI) 2025',
    tautan: '',
    abstrak:
      'Evaluasi keterpakaian terhadap portal akademik mahasiswa mengidentifikasi hambatan navigasi pada proses pengisian KRS melalui ponsel. Purwarupa ulang berbasis UCD berhasil meningkatkan skor System Usability Scale (SUS) dari 58 menjadi 82 pada pengujian bersama 40 responden.',
  },
  {
    id: 'res-4',
    judul: 'Integrasi Sistem Enterprise Resource Planning (ERP) Sumber Terbuka bagi UMKM Manufaktur Jakarta Timur',
    penulis: 'Fajar Nugroho, S.Kom., M.Cs., Dr. Ir. Hendra Wijaya, M.Kom.',
    tahun: 2025,
    jenis: 'Pengabdian',
    publikasi: 'Jurnal Pengabdian Masyarakat Teknologi Informasi (Vol. 6, No. 1)',
    tautan: '',
    foto: '/images/lab-software-fik.jpg',
    abstrak:
      'Program pendampingan implementasi modul inventori, pembelian, dan pencatatan keuangan menggunakan Odoo bagi 15 pelaku UMKM binaan. Hasil evaluasi menunjukkan pengurangan waktu rekapitulasi laporan bulanan rata-rata 60%.',
  },
  {
    id: 'res-5',
    judul: 'Arsitektur Data & Tata Kelola Sistem Informasi Enterprise',
    penulis: 'Dr. Ratna Sari Dewi, M.T., Fajar Nugroho, S.Kom., M.Cs.',
    tahun: 2025,
    jenis: 'Buku',
    publikasi: 'Penerbit Jayabaya Press · ISBN 978-623-000-001-2',
    tautan: '',
    abstrak:
      'Buku ajar ini membahas konsep dasar pemodelan proses bisnis BPMN, integrasi basis data enterprise, manajemen risiko layanan TI, serta studi kasus audit sistem informasi yang selaras dengan kurikulum OBE Program Studi S1 Sistem Informasi.',
  },
  {
    id: 'res-6',
    judul: 'Hak Cipta Perangkat Lunak: Aplikasi Pemantauan Distribusi Panen Agri-Sync',
    penulis: 'Dr. Ir. Hendra Wijaya, M.Kom., Tim Mahasiswa FIK Unjaya',
    tahun: 2026,
    jenis: 'HKI',
    publikasi: 'Surat Pencatatan Ciptaan DJKI Kemenkumham RI',
    tautan: '',
    abstrak:
      'Pencatatan hak kekayaan intelektual atas sistem informasi berbasis web untuk pemantauan distribusi komoditas pertanian kelompok tani yang dilengkapi dasbor analitik sederhana dan dukungan perangkat berdaya rendah.',
  },
];




