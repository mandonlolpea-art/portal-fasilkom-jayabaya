// # Jenis konten publikasi: dipisah tegas antara 'artikel' (tulisan/wawasan) dan 'berita' (kabar kampus)
export type ArticleType = 'artikel' | 'berita';

// # Kategori publikasi resmi Website Fakultas: khusus Artikel & Berita.
export type ArticleCategory = 'Kegiatan' | 'Prestasi' | 'Akademik' | 'Pengabdian';

// # Status publikasi di Portal Admin: 'terbit' tampil ke publik, 'draf' hanya di admin.
export type ArticleStatus = 'terbit' | 'draf';

export type ConcentrationArea =
  | 'Analitika Data & BI'
  | 'Enterprise & Tata Kelola TI'
  | 'Produk Digital & UI/UX';

// # Struktur data utama untuk setiap Artikel & Berita Fakultas.
export interface Article {
  id: string;
  slug: string;
  judul: string;
  tipe?: ArticleType;
  kategori: ArticleCategory;
  isi: string;
  foto: string;
  caption?: string;
  penulis: string;
  status: ArticleStatus;
  tanggal: string; // # Format tanggal ISO: YYYY-MM-DD
  ketuaPelaksana?: string; // # Khusus kategori Pengabdian (PKM)
  tahunPkm?: number; // # Tahun pelaksanaan PKM untuk sinkronisasi ke tab Pengabdian
}

export interface ArticleFormInput {
  judul: string;
  tipe?: ArticleType;
  kategori: ArticleCategory;
  isi: string;
  foto: string;
  caption?: string;
  penulis?: string;
  status: ArticleStatus;
  tanggal: string;
  ketuaPelaksana?: string;
  tahunPkm?: number;
}

export interface StudyProgram {
  id: string;
  jenjang: string;
  nama: string;
  gelar: string;
  akreditasi: string;
  ringkasan: string;
  konsentrasi: string[];
  prospekKarier: string[];
  laboratorium: string;
  sksTotal: number;
}

export interface CareerProspectDetail {
  id: string;
  peran: string;
  bidang: ConcentrationArea;
  ringkasan: string;
  tanggungJawab: string[];
  perangkatUtama: string[];
  industriSasaran: string;
}

export type WorkProgramStatus = 'Berjalan' | 'Direncanakan' | 'Terlaksana';

export interface WorkProgram {
  id: string;
  judul: string;
  bidang: string;
  tanggal: string;
  status: WorkProgramStatus;
  foto: string;
  ringkasan: string;
  penanggungJawab: string;
  targetPeserta: string;
}

export type MeetingStatus = 'Direncanakan' | 'Terlaksana';

export interface MeetingAgenda {
  id: string;
  hari: string;
  bulan: string;
  tahun: string;
  judul: string;
  waktu: string;
  tempat: string;
  pemimpin: string;
  ringkas: string;
  status: MeetingStatus;
}

export interface Lecturer {
  id: string;
  nama: string;
  nidn: string;
  jabatan: string;
  prodi: 'Sistem Informasi';
  konsentrasi: ConcentrationArea;
  keahlian: string[];
  pendidikan: string;
  email: string;
  foto: string;
  risetFokus: string;
}

export interface AlumniStory {
  id: string;
  nama: string;
  angkatan?: number;
  prodi?: 'Sistem Informasi';
  konsentrasi?: ConcentrationArea | '';
  peran: string;
  perusahaan: string;
  kutipan: string;
  capaian?: string;
  foto: string;
}

export type AnnouncementTargetView =
  | 'kalender-akademik'
  | 'beasiswa'
  | 'proker'
  | 'articles'
  | 'article-detail';

export interface AnnouncementItem {
  id: string;
  label: string;
  judul: string;
  tanggal: string;
  ringkas: string;
  targetSlug?: string;
  targetView?: AnnouncementTargetView;
}

export interface AdminStats {
  totalArtikel: number;
  artikelTerbit: number;
  artikelDraf: number;
  totalPengumuman: number;
  totalDosen: number;
  totalAlumni: number;
}

// # Struktur data foto kolase "Sekilas Tentang Kampus & Fakultas"
export interface CampusPhotoItem {
  id: string;
  judul: string;
  keterangan: string;
  foto: string;
}

// # Struktur data program Beasiswa Fakultas & Universitas (KIP-Kuliah, KJMU, Yayasan, Swasta)
export interface ScholarshipItem {
  id: string;
  nama: string;
  penyelenggara: string;
  kategori: 'Pemerintah' | 'Pemprov DKI' | 'Yayasan' | 'Swasta';
  ringkas: string;
  manfaat: string[];
  syaratUtama: string[];
}

// # Struktur data Organisasi Mahasiswa (Senat Mahasiswa Fakultas Ilmu Komputer)
export interface StudentOrganization {
  id: string;
  singkatan: string;
  nama: string;
  jenis: string;
  deskripsi: string;
  kegiatanUtama: string[];
  komisi?: string[];
}

// # Struktur data Layanan Digital & Portal Terintegrasi Universitas Jayabaya
export interface DigitalServiceItem {
  id: string;
  kode: string;
  nama: string;
  kategori: 'Mahasiswa' | 'Dosen & Riset' | 'Pendaftaran PMB';
  deskripsi: string;
  fiturUtama: string[];
  url: string;
  labelTombol: string;
}

// # Struktur data Sejarah & Tonggak Waktu Fakultas Ilmu Komputer
export interface FacultyHistoryMilestone {
  tahun: string;
  judul: string;
  ringkas: string;
}

export interface FacultyProfileInfo {
  namaResmi: string;
  singkatan: string;
  universitas: string;
  kampus: string;
  akreditasiInstitusi: string;
  skInstitusi: string;
  tanggalBerdiriUnjaya: string;
  pendiri: string;
}

export interface AcademicCalendarRow {
  id: string;
  bagian: string;
  kegiatan: string;
  periode: string;
}

export interface AcademicCalendarCustomSection {
  title: string;
  rows: AcademicCalendarRow[];
}

export interface AcademicCalendarData {
  judul: string;
  subtitle: string;
  intro: string;
  penetapan: string;
  catatanPenutup: string;
  praSemester: AcademicCalendarRow[];
  kegiatanAkademik: AcademicCalendarRow[];
  semesterAntara: {
    periode: string;
    rincian: string[];
  };
  batasPelaporan: AcademicCalendarRow[];
  hariLibur: AcademicCalendarRow[];
  extraSections?: AcademicCalendarCustomSection[];
}

export interface FacultyHighlightStatInput {
  angka: string;
  label: string;
  keterangan: string;
  target: 'sistem-informasi' | 'dosen';
}

export interface FacultyContactSettings {
  email: string;
  telepon: string;
  jamLayanan: string;
  alamat: string;
}

export interface AcademicCalendarMeta {
  judul: string;
  subtitle: string;
  intro: string;
  penetapan: string;
  catatanPenutup: string;
  semesterAntara: {
    periode: string;
    rincian: string[];
  };
}

export type HeroCtaTargetView =
  | 'profil'
  | 'sistem-informasi'
  | 'kalender-akademik'
  | 'articles'
  | 'article-detail'
  | 'penelitian'
  | 'galeri'
  | 'beasiswa'
  | 'layanan'
  | 'dosen'
  | 'alumni';

export interface HeroCustomSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  ctaLabel: string;
  ctaTargetView: HeroCtaTargetView;
  ctaTargetSlug?: string;
  active: boolean;
}

export interface HeroConfig {
  showOverviewSlide: boolean;
  overviewEyebrow: string;
  overviewTitle: string;
  overviewDescription: string;
  overviewImage: string;
  showNewsSlides: boolean;
  selectedArticleIds: string[];
  showCalendarSlide: boolean;
  customSlides: HeroCustomSlide[];
}

export interface IkatanAlumniProgram {
  judul: string;
  deskripsi: string;
}

export interface IkatanAlumniPengurus {
  nama: string;
  jabatan: string;
  angkatan: string;
  /** URL foto profil pengurus (opsional, bisa dipilih dari Jejak Alumni atau unggah baru) */
  foto?: string;
}

export interface IkatanAlumniConfig {
  nama: string;
  singkatan: string;
  periode: string;
  tentang: string;
  visi: string;
  misi: string[];
  program: IkatanAlumniProgram[];
  partisipasi: IkatanAlumniProgram[];
  pengurus: IkatanAlumniPengurus[];
  email: string;
  kontakLabel: string;
  tautanDaftar: string;
}

export interface OrmawaItem {
  id: string;
  singkatan: string;
  nama: string;
  peran: string;
  deskripsi: string;
  /** URL logo organisasi (opsional, unggah melalui CMS) */
  logo?: string;
  /** URL resmi Instagram/website organisasi (opsional, harus https/http) */
  tautan?: string;
}

export interface FacultySettingsPayload {
  highlights: FacultyHighlightStatInput[];
  profile: FacultyProfileInfo;
  visi: string;
  misi: string[];
  goals: string[];
  academicCalendarMeta: AcademicCalendarMeta;
  contactInfo: FacultyContactSettings;
  heroConfig?: HeroConfig;
  ikatanAlumni?: IkatanAlumniConfig;
  ormawa?: OrmawaItem[];
}

export type UserRole = 'admin' | 'viewer';

export interface AdminUserRecord {
  id: number;
  email: string;
  displayName: string;
  photoUrl: string | null;
  role: UserRole;
  isPendingClaim: boolean;
  hasPassword?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminActivityLogRecord {
  id: number;
  actorEmail: string;
  action: string;
  module: string;
  targetLabel: string;
  createdAt: string;
  expiresAt?: string;
}

// # Kategori & struktur data foto Galeri Kampus
export type GalleryCategory =
  | 'Akademik'
  | 'Kegiatan'
  | 'Fasilitas'
  | 'Prestasi'
  | 'Kemahasiswaan';

export interface GalleryItem {
  id: string;
  judul: string;
  kategori: GalleryCategory;
  tanggal: string; // # Format ISO: YYYY-MM-DD
  foto: string; // # Foto sampul utama kegiatan
  fotos?: string[]; // # Daftar lengkap foto dalam 1 album kegiatan
  caption: string;
}

// # Jenis publikasi & struktur data Penelitian Dosen/Fakultas
export type ResearchType =
  | 'Jurnal Ilmiah'
  | 'Jurnal Nasional'
  | 'Jurnal Internasional'
  | 'Prosiding'
  | 'Buku'
  | 'HKI'
  | 'Pengabdian';

export interface ResearchItem {
  id: string;
  judul: string;
  penulis: string;
  tahun: number;
  jenis: ResearchType;
  publikasi: string; // # Nama jurnal, penerbit, atau konferensi
  tautan: string; // # URL DOI / artikel ilmiah atau tautan internal /artikel/:slug (opsional)
  abstrak: string;
  foto?: string; // # Foto dokumentasi kegiatan (khususnya PKM / Pengabdian)
}

export interface PublicPortalData {
  articles: Article[];
  announcements: AnnouncementItem[];
  academicCalendar: AcademicCalendarData;
  workPrograms: WorkProgram[];
  meetingAgendas: MeetingAgenda[];
  lecturers: Lecturer[];
  alumniStories: AlumniStory[];
  scholarships: ScholarshipItem[];
  galleryItems: GalleryItem[];
  researchItems: ResearchItem[];
  calendarDownloadCount: number;
  settings: FacultySettingsPayload;
}

export interface AdminDashboardData extends PublicPortalData {
  currentUser: AdminUserRecord;
  /** Menandakan apakah pengguna yang login adalah Akun Master utama */
  isMasterAccount?: boolean;
  admins: AdminUserRecord[];
  activityLogs: AdminActivityLogRecord[];
  logRetentionDays?: number;
}
