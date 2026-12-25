// # Skema basis data PostgreSQL (Drizzle ORM) — definisi seluruh 15 tabel Portal FIK Unjaya
// Setiap perubahan kolom di file ini harus disinkronkan ke Cloud SQL menggunakan drizzle push.
import { relations } from 'drizzle-orm';
import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  photoUrl: text('photo_url'),
  passwordHash: text('password_hash'),
  role: text('role').notNull().default('viewer'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const articles = pgTable('articles', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull().unique(),
  judul: text('judul').notNull(),
  tipe: text('tipe').notNull().default('artikel'),
  kategori: text('kategori').notNull(),
  isi: text('isi').notNull(),
  foto: text('foto').notNull(),
  caption: text('caption'),
  penulis: text('penulis').notNull(),
  status: text('status').notNull().default('terbit'),
  tanggal: text('tanggal').notNull(),
  // # Kolom tambahan khusus kategori Pengabdian (PKM) agar otomatis sinkron ke halaman Penelitian & Publikasi
  ketuaPelaksana: text('ketua_pelaksana'),
  tahunPkm: integer('tahun_pkm'),
  updatedByUserId: integer('updated_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const announcements = pgTable('announcements', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  label: text('label').notNull(),
  judul: text('judul').notNull(),
  tanggal: text('tanggal').notNull(),
  ringkas: text('ringkas').notNull(),
  targetSlug: text('target_slug'),
  targetView: text('target_view'),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const academicCalendarEvents = pgTable('academic_calendar_events', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  bagian: text('bagian').notNull(),
  kegiatan: text('kegiatan').notNull(),
  periode: text('periode').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const workPrograms = pgTable('work_programs', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  judul: text('judul').notNull(),
  bidang: text('bidang').notNull(),
  tanggal: text('tanggal').notNull(),
  status: text('status').notNull(),
  foto: text('foto').notNull(),
  ringkasan: text('ringkasan').notNull(),
  penanggungJawab: text('penanggung_jawab').notNull(),
  targetPeserta: text('target_peserta').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const meetingAgendas = pgTable('meeting_agendas', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  hari: text('hari').notNull(),
  bulan: text('bulan').notNull(),
  tahun: text('tahun').notNull(),
  judul: text('judul').notNull(),
  waktu: text('waktu').notNull(),
  tempat: text('tempat').notNull(),
  pemimpin: text('pemimpin').notNull(),
  ringkas: text('ringkas').notNull(),
  status: text('status').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const lecturers = pgTable('lecturers', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  nama: text('nama').notNull(),
  nidn: text('nidn').notNull().default(''),
  jabatan: text('jabatan').notNull(),
  prodi: text('prodi').notNull().default('Sistem Informasi'),
  konsentrasi: text('konsentrasi').notNull().default('Analitika Data & BI'),
  keahlian: jsonb('keahlian').$type<string[]>().notNull(),
  pendidikan: text('pendidikan').notNull(),
  email: text('email').notNull(),
  foto: text('foto').notNull(),
  risetFokus: text('riset_fokus').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const alumniStories = pgTable('alumni_stories', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  nama: text('nama').notNull(),
  angkatan: integer('angkatan'),
  prodi: text('prodi').notNull().default('Sistem Informasi'),
  konsentrasi: text('konsentrasi').notNull().default(''),
  peran: text('peran').notNull(),
  perusahaan: text('perusahaan').notNull(),
  kutipan: text('kutipan').notNull(),
  capaian: text('capaian').notNull().default(''),
  foto: text('foto').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const scholarships = pgTable('scholarships', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  nama: text('nama').notNull(),
  penyelenggara: text('penyelenggara').notNull(),
  kategori: text('kategori').notNull(),
  ringkas: text('ringkas').notNull(),
  manfaat: jsonb('manfaat').$type<string[]>().notNull(),
  syaratUtama: jsonb('syarat_utama').$type<string[]>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const facultySettings = pgTable('faculty_settings', {
  id: serial('id').primaryKey(),
  settingKey: text('setting_key').notNull().unique(),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  updatedByUserId: integer('updated_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const adminActivityLogs = pgTable('admin_activity_logs', {
  id: serial('id').primaryKey(),
  actorUserId: integer('actor_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  actorEmail: text('actor_email').notNull(),
  action: text('action').notNull(),
  module: text('module').notNull(),
  targetLabel: text('target_label').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// # Tabel Galeri Kampus (foto kegiatan, fasilitas, prestasi, dan kemahasiswaan)
export const galleryItems = pgTable('gallery_items', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  judul: text('judul').notNull(),
  kategori: text('kategori').notNull(),
  tanggal: text('tanggal').notNull(),
  foto: text('foto').notNull(),
  // # Daftar seluruh foto dalam 1 kegiatan galeri (foto pertama adalah sampul utama)
  fotos: jsonb('fotos').$type<string[]>().notNull().default([]),
  caption: text('caption').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// # Tabel Penelitian & Publikasi Ilmiah Fakultas/Dosen
export const researchItems = pgTable('research_items', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  judul: text('judul').notNull(),
  penulis: text('penulis').notNull(),
  tahun: integer('tahun').notNull(),
  jenis: text('jenis').notNull(),
  publikasi: text('publikasi').notNull(),
  tautan: text('tautan').notNull().default(''),
  abstrak: text('abstrak').notNull().default(''),
  // # Foto dokumentasi opsional (utama untuk kegiatan Pengabdian / PKM)
  foto: text('foto').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// # Tabel cache terjemahan otomatis (Indonesia -> Inggris) agar tidak memanggil API berulang-ulang
export const contentTranslations = pgTable('content_translations', {
  id: serial('id').primaryKey(),
  sourceHash: text('source_hash').notNull().unique(),
  targetLang: text('target_lang').notNull().default('en'),
  sourceText: text('source_text').notNull(),
  translatedText: text('translated_text').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// # Tabel penghitung statistik sederhana (misal: jumlah unduhan PDF kalender akademik)
export const portalCounters = pgTable('portal_counters', {
  id: serial('id').primaryKey(),
  counterKey: text('counter_key').notNull().unique(),
  totalCount: integer('total_count').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// # Tabel penyimpanan media gambar unggahan CMS agar permanen di hosting serverless (Vercel + Neon) maupun server kampus
export const uploadedMedia = pgTable('uploaded_media', {
  filename: text('filename').primaryKey(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  dataBase64: text('data_base64').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  articles: many(articles),
  activityLogs: many(adminActivityLogs),
}));

export const articlesRelations = relations(articles, ({ one }) => ({
  updatedBy: one(users, {
    fields: [articles.updatedByUserId],
    references: [users.id],
  }),
}));

export const adminActivityLogsRelations = relations(
  adminActivityLogs,
  ({ one }) => ({
    actor: one(users, {
      fields: [adminActivityLogs.actorUserId],
      references: [users.id],
    }),
  }),
);
