import { and, asc, desc, eq, inArray, lt, ne, sql } from 'drizzle-orm';
import type {
  AcademicCalendarCustomSection,
  AcademicCalendarData,
  AcademicCalendarRow,
  AdminActivityLogRecord,
  AdminDashboardData,
  AdminUserRecord,
  AlumniStory,
  AnnouncementItem,
  AnnouncementTargetView,
  Article,
  ArticleCategory,
  ArticleStatus,
  ArticleType,
  ConcentrationArea,
  FacultySettingsPayload,
  GalleryCategory,
  GalleryItem,
  Lecturer,
  MeetingAgenda,
  MeetingStatus,
  PublicPortalData,
  ResearchItem,
  ResearchType,
  ScholarshipItem,
  UserRole,
  WorkProgram,
  WorkProgramStatus,
} from '../types/faculty.ts';
import { constantTimeStringMatch } from '../utils/masterAuth.ts';
import {
  sortAlumniStoriesNewest,
  sortByNewestDate,
  sortMeetingAgendasNewest,
} from '../utils/dateSort.ts';
import {
  DEFAULT_IKATAN_ALUMNI_FALLBACK,
  DEFAULT_ORMAWA_ITEMS,
  parseHeroConfigPayload,
  parseIkatanAlumniPayload,
  parseOrmawaListPayload,
  sanitizeSlugText,
} from '../utils/serverValidation.ts';
import { db } from './index.ts';
import {
  academicCalendarEvents,
  adminActivityLogs,
  alumniStories,
  announcements,
  articles,
  contentTranslations,
  facultySettings,
  galleryItems,
  lecturers,
  meetingAgendas,
  portalCounters,
  researchItems,
  scholarships,
  users,
  workPrograms,
} from './schema.ts';
import { DEFAULT_FACULTY_SETTINGS, DEFAULT_HERO_CONFIG } from './seed.ts';

export const AUDIT_LOG_RETENTION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const STANDARD_CALENDAR_SECTIONS = new Set([
  'A. Pra Semester',
  'B. Kegiatan Akademik',
  'D. Batas Akhir Pelaporan Akademik',
  'E. Hari Libur dan Cuti Bersama',
]);

function toUserRecord(row: typeof users.$inferSelect): AdminUserRecord {
  return {
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    photoUrl: row.photoUrl ?? null,
    role: row.role === 'admin' ? 'admin' : 'viewer',
    isPendingClaim:
      row.uid.startsWith('pending-bootstrap:') ||
      row.uid.startsWith('pending-invite:'),
    hasPassword: Boolean(row.passwordHash),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toArticle(row: typeof articles.$inferSelect): Article {
  const tipe: ArticleType = row.tipe === 'berita' ? 'berita' : 'artikel';
  return {
    id: row.externalId,
    slug: row.slug,
    judul: row.judul,
    tipe,
    kategori: row.kategori as ArticleCategory,
    isi: row.isi,
    foto: row.foto,
    caption: row.caption ?? undefined,
    penulis: row.penulis,
    status: row.status as ArticleStatus,
    tanggal: row.tanggal,
    ketuaPelaksana: row.ketuaPelaksana ?? undefined,
    tahunPkm: typeof row.tahunPkm === 'number' ? row.tahunPkm : undefined,
  };
}

const VALID_ANNOUNCEMENT_VIEWS = new Set<AnnouncementTargetView>([
  'kalender-akademik',
  'beasiswa',
  'proker',
  'articles',
  'article-detail',
]);

function toAnnouncement(row: typeof announcements.$inferSelect): AnnouncementItem {
  const rawView = row.targetView as AnnouncementTargetView | null;
  const targetView = rawView && VALID_ANNOUNCEMENT_VIEWS.has(rawView) ? rawView : undefined;
  return {
    id: row.externalId,
    label: row.label,
    judul: row.judul,
    tanggal: row.tanggal,
    ringkas: row.ringkas,
    targetSlug: row.targetSlug ?? undefined,
    targetView,
  };
}

function toWorkProgram(row: typeof workPrograms.$inferSelect): WorkProgram {
  return {
    id: row.externalId,
    judul: row.judul,
    bidang: row.bidang,
    tanggal: row.tanggal,
    status: row.status as WorkProgramStatus,
    foto: row.foto,
    ringkasan: row.ringkasan,
    penanggungJawab: row.penanggungJawab,
    targetPeserta: row.targetPeserta,
  };
}

function toMeetingAgenda(row: typeof meetingAgendas.$inferSelect): MeetingAgenda {
  return {
    id: row.externalId,
    hari: row.hari,
    bulan: row.bulan,
    tahun: row.tahun,
    judul: row.judul,
    waktu: row.waktu,
    tempat: row.tempat,
    pemimpin: row.pemimpin,
    ringkas: row.ringkas,
    status: row.status as MeetingStatus,
  };
}

function toLecturer(row: typeof lecturers.$inferSelect): Lecturer {
  return {
    id: row.externalId,
    nama: row.nama,
    nidn: row.nidn,
    jabatan: row.jabatan,
    prodi: 'Sistem Informasi',
    konsentrasi: (row.konsentrasi as ConcentrationArea) || 'Analitika Data & BI',
    keahlian: Array.isArray(row.keahlian) ? row.keahlian : [],
    pendidikan: row.pendidikan,
    email: row.email,
    foto: row.foto,
    risetFokus: row.risetFokus,
  };
}

function toAlumni(row: typeof alumniStories.$inferSelect): AlumniStory {
  return {
    id: row.externalId,
    nama: row.nama,
    angkatan: typeof row.angkatan === 'number' ? row.angkatan : undefined,
    prodi: 'Sistem Informasi',
    konsentrasi: (row.konsentrasi as ConcentrationArea | '') || '',
    peran: row.peran,
    perusahaan: row.perusahaan,
    kutipan: row.kutipan,
    capaian: row.capaian || '',
    foto: row.foto,
  };
}

function toScholarship(row: typeof scholarships.$inferSelect): ScholarshipItem {
  return {
    id: row.externalId,
    nama: row.nama,
    penyelenggara: row.penyelenggara,
    kategori: row.kategori as ScholarshipItem['kategori'],
    ringkas: row.ringkas,
    manfaat: Array.isArray(row.manfaat) ? row.manfaat : [],
    syaratUtama: Array.isArray(row.syaratUtama) ? row.syaratUtama : [],
  };
}

function toGalleryItem(row: typeof galleryItems.$inferSelect): GalleryItem {
  const rawList = Array.isArray(row.fotos)
    ? row.fotos.filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
    : [];
  // Pastikan foto sampul utama selalu berada di urutan pertama tanpa duplikat
  const cover = row.foto || rawList[0] || '';
  const fotos = cover ? [cover, ...rawList.filter((u) => u !== cover)] : rawList;
  return {
    id: row.externalId,
    judul: row.judul,
    kategori: row.kategori as GalleryCategory,
    tanggal: row.tanggal,
    foto: cover,
    fotos,
    caption: row.caption ?? '',
  };
}

function toResearchItem(row: typeof researchItems.$inferSelect): ResearchItem {
  return {
    id: row.externalId,
    judul: row.judul,
    penulis: row.penulis,
    tahun: row.tahun,
    jenis: row.jenis as ResearchType,
    publikasi: row.publikasi,
    tautan: row.tautan ?? '',
    abstrak: row.abstrak ?? '',
    foto: row.foto ?? '',
  };
}

function buildAcademicCalendar(
  settings: FacultySettingsPayload,
  rows: (typeof academicCalendarEvents.$inferSelect)[],
): AcademicCalendarData {
  const mapped: AcademicCalendarRow[] = rows.map((r) => ({
    id: r.externalId,
    bagian: r.bagian,
    kegiatan: r.kegiatan,
    periode: r.periode,
  }));

  const extraMap = new Map<string, AcademicCalendarRow[]>();
  for (const row of mapped) {
    if (!STANDARD_CALENDAR_SECTIONS.has(row.bagian)) {
      const existing = extraMap.get(row.bagian) ?? [];
      existing.push(row);
      extraMap.set(row.bagian, existing);
    }
  }
  const extraSections: AcademicCalendarCustomSection[] = Array.from(extraMap.entries()).map(
    ([title, sectionRows]) => ({
      title,
      rows: sectionRows,
    }),
  );

  return {
    judul: settings.academicCalendarMeta.judul,
    subtitle: settings.academicCalendarMeta.subtitle,
    intro: settings.academicCalendarMeta.intro,
    penetapan: settings.academicCalendarMeta.penetapan,
    catatanPenutup: settings.academicCalendarMeta.catatanPenutup,
    semesterAntara: settings.academicCalendarMeta.semesterAntara,
    praSemester: mapped.filter((m) => m.bagian === 'A. Pra Semester'),
    kegiatanAkademik: mapped.filter((m) => m.bagian === 'B. Kegiatan Akademik'),
    batasPelaporan: mapped.filter(
      (m) => m.bagian === 'D. Batas Akhir Pelaporan Akademik',
    ),
    hariLibur: mapped.filter(
      (m) => m.bagian === 'E. Hari Libur dan Cuti Bersama',
    ),
    extraSections,
  };
}

function sanitizeSettingsPayload(raw: unknown): FacultySettingsPayload {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_FACULTY_SETTINGS;
  }
  const obj = raw as Partial<FacultySettingsPayload>;
  const parsedHero = parseHeroConfigPayload(obj.heroConfig);
  const parsedIkatan = parseIkatanAlumniPayload(obj.ikatanAlumni);
  const parsedOrmawa = parseOrmawaListPayload(obj.ormawa);
  return {
    highlights:
      Array.isArray(obj.highlights) && obj.highlights.length > 0
        ? obj.highlights
        : DEFAULT_FACULTY_SETTINGS.highlights,
    profile: obj.profile ?? DEFAULT_FACULTY_SETTINGS.profile,
    visi: obj.visi ?? DEFAULT_FACULTY_SETTINGS.visi,
    misi:
      Array.isArray(obj.misi) && obj.misi.length > 0
        ? obj.misi
        : DEFAULT_FACULTY_SETTINGS.misi,
    goals:
      Array.isArray(obj.goals) && obj.goals.length > 0
        ? obj.goals
        : DEFAULT_FACULTY_SETTINGS.goals,
    academicCalendarMeta:
      obj.academicCalendarMeta ?? DEFAULT_FACULTY_SETTINGS.academicCalendarMeta,
    contactInfo: obj.contactInfo ?? DEFAULT_FACULTY_SETTINGS.contactInfo,
    heroConfig: parsedHero.ok ? parsedHero.data : DEFAULT_HERO_CONFIG,
    ikatanAlumni: parsedIkatan.ok ? parsedIkatan.data : DEFAULT_IKATAN_ALUMNI_FALLBACK,
    ormawa: parsedOrmawa.ok ? parsedOrmawa.data : DEFAULT_ORMAWA_ITEMS,
  };
}

export async function syncVerifiedUser(params: {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string | null;
}): Promise<AdminUserRecord> {
  const cleanEmail = params.email.trim().toLowerCase();
  try {
    const existingByUid = await db
      .select()
      .from(users)
      .where(eq(users.uid, params.uid))
      .limit(1);

    if (existingByUid.length > 0) {
      const current = existingByUid[0];
      const updated = await db
        .update(users)
        .set({
          email: cleanEmail,
          displayName: params.displayName || current.displayName,
          photoUrl: params.photoUrl ?? current.photoUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, current.id))
        .returning();
      return toUserRecord(updated[0]);
    }

    const existingByEmail = await db
      .select()
      .from(users)
      .where(eq(users.email, cleanEmail))
      .limit(1);

    if (existingByEmail.length > 0) {
      const current = existingByEmail[0];
      const upgraded = await db
        .update(users)
        .set({
          uid: params.uid,
          displayName: params.displayName || current.displayName,
          photoUrl: params.photoUrl ?? current.photoUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, current.id))
        .returning();
      return toUserRecord(upgraded[0]);
    }

    const inserted = await db
      .insert(users)
      .values({
        uid: params.uid,
        email: cleanEmail,
        displayName: params.displayName || cleanEmail.split('@')[0] || 'Pengguna Google',
        photoUrl: params.photoUrl,
        role: 'viewer',
      })
      .onConflictDoUpdate({
        target: users.email,
        set: {
          uid: params.uid,
          displayName: params.displayName || cleanEmail.split('@')[0] || 'Pengguna Google',
          photoUrl: params.photoUrl,
          updatedAt: new Date(),
        },
      })
      .returning();

    return toUserRecord(inserted[0]);
  } catch (error) {
    console.error('Failed to sync verified user:', error);
    throw new Error('Gagal memverifikasi akun pada basis data.', { cause: error });
  }
}

export async function getAuthorizedUserWithPassword(email: string): Promise<{
  record: AdminUserRecord;
  passwordHash: string | null;
} | null> {
  const cleanEmail = email.trim().toLowerCase();
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.email, cleanEmail))
    .limit(1);
  if (rows.length === 0) return null;
  return {
    record: toUserRecord(rows[0]),
    passwordHash: rows[0].passwordHash ?? null,
  };
}

export async function getPublicPortalData(): Promise<PublicPortalData> {
  try {
    const [
      articleRows,
      announcementRows,
      calendarRows,
      prokerRows,
      meetingRows,
      lecturerRows,
      alumniRows,
      scholarshipRows,
      galleryRows,
      researchRows,
      counterRows,
      settingsRows,
    ] = await Promise.all([
      db
        .select()
        .from(articles)
        .where(eq(articles.status, 'terbit'))
        .orderBy(desc(articles.tanggal), desc(articles.id)),
      db
        .select()
        .from(announcements)
        .orderBy(asc(announcements.sortOrder), desc(announcements.id)),
      db
        .select()
        .from(academicCalendarEvents)
        .orderBy(asc(academicCalendarEvents.sortOrder), asc(academicCalendarEvents.id)),
      // Urutkan ID terbaru terlebih dahulu sebagai pemecah seri saat tanggalnya sama
      db.select().from(workPrograms).orderBy(desc(workPrograms.id)),
      db.select().from(meetingAgendas).orderBy(desc(meetingAgendas.id)),
      db.select().from(lecturers).orderBy(asc(lecturers.id)),
      db.select().from(alumniStories).orderBy(desc(alumniStories.id)),
      db.select().from(scholarships).orderBy(desc(scholarships.id)),
      db
        .select()
        .from(galleryItems)
        .orderBy(desc(galleryItems.tanggal), desc(galleryItems.id)),
      db
        .select()
        .from(researchItems)
        .orderBy(desc(researchItems.tahun), desc(researchItems.id)),
      db
        .select()
        .from(portalCounters)
        .where(eq(portalCounters.counterKey, 'calendar_pdf_downloads'))
        .limit(1),
      db
        .select()
        .from(facultySettings)
        .where(eq(facultySettings.settingKey, 'portal_main'))
        .limit(1),
    ]);

    const settings = sanitizeSettingsPayload(settingsRows[0]?.payload);

    return {
      articles: sortByNewestDate(articleRows.map(toArticle)),
      announcements: sortByNewestDate(announcementRows.map(toAnnouncement)),
      academicCalendar: buildAcademicCalendar(settings, calendarRows),
      workPrograms: sortByNewestDate(prokerRows.map(toWorkProgram)),
      meetingAgendas: sortMeetingAgendasNewest(meetingRows.map(toMeetingAgenda)),
      lecturers: lecturerRows.map(toLecturer),
      alumniStories: sortAlumniStoriesNewest(alumniRows.map(toAlumni)),
      scholarships: scholarshipRows.map(toScholarship),
      galleryItems: sortByNewestDate(galleryRows.map(toGalleryItem)),
      researchItems: researchRows.map(toResearchItem),
      calendarDownloadCount: counterRows[0]?.totalCount ?? 0,
      settings,
    };
  } catch (error) {
    console.error('Failed to query public portal data:', error);
    throw new Error('Gagal memuat data portal dari basis data.', { cause: error });
  }
}

export async function pruneExpiredLogsRecord(actor?: AdminUserRecord): Promise<{
  deletedCount: number;
  retentionDays: number;
}> {
  const cutoff = new Date(Date.now() - AUDIT_LOG_RETENTION_DAYS * DAY_MS);
  const deleted = await db
    .delete(adminActivityLogs)
    .where(lt(adminActivityLogs.createdAt, cutoff))
    .returning({ id: adminActivityLogs.id });

  if (actor && deleted.length > 0) {
    await db.insert(adminActivityLogs).values({
      actorUserId: actor.id,
      actorEmail: actor.email,
      action: 'BERSIHKAN_LOG',
      module: 'Keamanan Portal',
      targetLabel: `${deleted.length} catatan log > ${AUDIT_LOG_RETENTION_DAYS} hari dihapus`,
      createdAt: new Date(),
    });
  }

  return {
    deletedCount: deleted.length,
    retentionDays: AUDIT_LOG_RETENTION_DAYS,
  };
}

export async function getAdminDashboardData(
  currentUser: AdminUserRecord,
  options?: { isMasterAccount?: boolean },
): Promise<AdminDashboardData> {
  try {
    // Hapus log aktivitas yang melewati masa simpan otomatis agar database tetap ringan
    await pruneExpiredLogsRecord();

    const [
      articleRows,
      announcementRows,
      calendarRows,
      prokerRows,
      meetingRows,
      lecturerRows,
      alumniRows,
      scholarshipRows,
      galleryRows,
      researchRows,
      counterRows,
      settingsRows,
      userRows,
      logRows,
    ] = await Promise.all([
      db
        .select()
        .from(articles)
        .orderBy(desc(articles.tanggal), desc(articles.id)),
      db
        .select()
        .from(announcements)
        .orderBy(asc(announcements.sortOrder), desc(announcements.id)),
      db
        .select()
        .from(academicCalendarEvents)
        .orderBy(asc(academicCalendarEvents.sortOrder), asc(academicCalendarEvents.id)),
      db.select().from(workPrograms).orderBy(desc(workPrograms.id)),
      db.select().from(meetingAgendas).orderBy(desc(meetingAgendas.id)),
      db.select().from(lecturers).orderBy(asc(lecturers.id)),
      db.select().from(alumniStories).orderBy(desc(alumniStories.id)),
      db.select().from(scholarships).orderBy(desc(scholarships.id)),
      db
        .select()
        .from(galleryItems)
        .orderBy(desc(galleryItems.tanggal), desc(galleryItems.id)),
      db
        .select()
        .from(researchItems)
        .orderBy(desc(researchItems.tahun), desc(researchItems.id)),
      db
        .select()
        .from(portalCounters)
        .where(eq(portalCounters.counterKey, 'calendar_pdf_downloads'))
        .limit(1),
      db
        .select()
        .from(facultySettings)
        .where(eq(facultySettings.settingKey, 'portal_main'))
        .limit(1),
      db.select().from(users).orderBy(asc(users.id)),
      db
        .select()
        .from(adminActivityLogs)
        .orderBy(desc(adminActivityLogs.createdAt), desc(adminActivityLogs.id))
        .limit(30),
    ]);

    const settings = sanitizeSettingsPayload(settingsRows[0]?.payload);

    const masterState = await getMasterCredentialState();
    const isMasterAccount =
      typeof options?.isMasterAccount === 'boolean'
        ? options.isMasterAccount
        : masterState.configured &&
          constantTimeStringMatch(currentUser.email.trim().toLowerCase(), masterState.email);

    return {
      currentUser,
      isMasterAccount,
      articles: sortByNewestDate(articleRows.map(toArticle)),
      announcements: sortByNewestDate(announcementRows.map(toAnnouncement)),
      academicCalendar: buildAcademicCalendar(settings, calendarRows),
      workPrograms: sortByNewestDate(prokerRows.map(toWorkProgram)),
      meetingAgendas: sortMeetingAgendasNewest(meetingRows.map(toMeetingAgenda)),
      lecturers: lecturerRows.map(toLecturer),
      alumniStories: sortAlumniStoriesNewest(alumniRows.map(toAlumni)),
      scholarships: scholarshipRows.map(toScholarship),
      galleryItems: sortByNewestDate(galleryRows.map(toGalleryItem)),
      researchItems: researchRows.map(toResearchItem),
      calendarDownloadCount: counterRows[0]?.totalCount ?? 0,
      settings,
      admins: userRows.map(toUserRecord),
      logRetentionDays: AUDIT_LOG_RETENTION_DAYS,
      activityLogs: logRows.map((l): AdminActivityLogRecord => ({
        id: l.id,
        actorEmail: l.actorEmail,
        action: l.action,
        module: l.module,
        targetLabel: l.targetLabel,
        createdAt: l.createdAt.toISOString(),
        expiresAt: new Date(
          l.createdAt.getTime() + AUDIT_LOG_RETENTION_DAYS * DAY_MS,
        ).toISOString(),
      })),
    };
  } catch (error) {
    console.error('Failed to query admin dashboard data:', error);
    throw new Error('Gagal memuat data konsol admin dari basis data.', { cause: error });
  }
}

async function generateUniqueSlug(judul: string, excludeExternalId?: string): Promise<string> {
  const base = sanitizeSlugText(judul) || `artikel-${Date.now()}`;
  const existing = await db.select({ slug: articles.slug, externalId: articles.externalId }).from(articles);
  const used = new Set(
    existing
      .filter((r) => !excludeExternalId || r.externalId !== excludeExternalId)
      .map((r) => r.slug),
  );
  if (!used.has(base)) return base;
  let counter = 2;
  while (used.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

async function logAdminAction(
  actor: AdminUserRecord,
  action: string,
  module: string,
  targetLabel: string,
) {
  const cutoff = new Date(Date.now() - AUDIT_LOG_RETENTION_DAYS * DAY_MS);
  await db.delete(adminActivityLogs).where(lt(adminActivityLogs.createdAt, cutoff));
  await db.insert(adminActivityLogs).values({
    actorUserId: actor.id,
    actorEmail: actor.email,
    action,
    module,
    targetLabel: targetLabel.slice(0, 180),
    createdAt: new Date(),
  });
}

type DbOrTx = Pick<typeof db, 'select' | 'insert' | 'update' | 'delete'>;

// # Helper: sinkron otomatis berita/artikel berkategori "Pengabdian" (PKM) ke tab Pengabdian di Penelitian & Publikasi
async function syncArticleToPkmResearch(
  row: typeof articles.$inferSelect,
  executor: DbOrTx = db,
): Promise<void> {
  const linkedExternalId = `pkm-${row.externalId}`;
  if (row.status === 'terbit' && row.kategori === 'Pengabdian') {
    const fallbackYear = Number(row.tanggal.slice(0, 4));
    const tahun =
      typeof row.tahunPkm === 'number' && Number.isInteger(row.tahunPkm)
        ? row.tahunPkm
        : Number.isInteger(fallbackYear) && fallbackYear >= 1995 && fallbackYear <= 2035
          ? fallbackYear
          : new Date().getFullYear();
    const penulis = (row.ketuaPelaksana ?? '').trim() || row.penulis;
    const plainIsi = row.isi.replace(/\s+/g, ' ').trim();
    const abstrak =
      plainIsi.length > 420 ? `${plainIsi.slice(0, 420).trimEnd()}...` : plainIsi;
    const publikasi = 'Program Pengabdian kepada Masyarakat (PKM) · FIK Unjaya';
    const tautan = `/artikel/${encodeURIComponent(row.slug)}`;

    await executor
      .insert(researchItems)
      .values({
        externalId: linkedExternalId,
        judul: row.judul,
        penulis,
        tahun,
        jenis: 'Pengabdian',
        publikasi,
        tautan,
        abstrak,
        foto: row.foto || '',
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: researchItems.externalId,
        set: {
          judul: row.judul,
          penulis,
          tahun,
          jenis: 'Pengabdian',
          publikasi,
          tautan,
          abstrak,
          foto: row.foto || '',
          updatedAt: new Date(),
        },
      });
    return;
  }

  // Jika bukan lagi Pengabdian atau berubah ke Draf, hapus salinan sinkron agar data selalu akurat
  await executor
    .delete(researchItems)
    .where(eq(researchItems.externalId, linkedExternalId));
}

export async function upsertArticleRecord(
  actor: AdminUserRecord,
  data: {
    judul: string;
    tipe?: ArticleType;
    kategori: ArticleCategory;
    isi: string;
    foto: string;
    caption?: string;
    penulis: string;
    status: ArticleStatus;
    tanggal: string;
    ketuaPelaksana?: string;
    tahunPkm?: number;
  },
  editingExternalId?: string,
): Promise<Article> {
  const tipe: ArticleType = data.tipe === 'berita' ? 'berita' : 'artikel';
  const moduleLabel = tipe === 'berita' ? 'Berita' : 'Artikel';
  const ketuaPelaksana =
    data.kategori === 'Pengabdian' ? data.ketuaPelaksana?.trim() || null : null;
  const tahunPkm =
    data.kategori === 'Pengabdian' && typeof data.tahunPkm === 'number'
      ? data.tahunPkm
      : null;

  try {
    if (editingExternalId) {
      const existing = await db
        .select()
        .from(articles)
        .where(eq(articles.externalId, editingExternalId))
        .limit(1);
      if (existing.length === 0) {
        throw new Error('NOT_FOUND');
      }
      const slug = await generateUniqueSlug(data.judul, editingExternalId);
      const updated = await db.transaction(async (tx) => {
        const [row] = await tx
          .update(articles)
          .set({
            slug,
            judul: data.judul,
            tipe,
            kategori: data.kategori,
            isi: data.isi,
            foto: data.foto,
            caption: data.caption || null,
            penulis: data.penulis,
            status: data.status,
            tanggal: data.tanggal,
            ketuaPelaksana,
            tahunPkm,
            updatedByUserId: actor.id,
            updatedAt: new Date(),
          })
          .where(eq(articles.externalId, editingExternalId))
          .returning();
        await syncArticleToPkmResearch(row, tx);
        return row;
      });
      await logAdminAction(actor, 'PERBARUI', moduleLabel, data.judul);
      return toArticle(updated);
    }

    const externalId = `art-${Date.now()}`;
    const slug = await generateUniqueSlug(data.judul);
    const inserted = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(articles)
        .values({
          externalId,
          slug,
          judul: data.judul,
          tipe,
          kategori: data.kategori,
          isi: data.isi,
          foto: data.foto,
          caption: data.caption || null,
          penulis: data.penulis,
          status: data.status,
          tanggal: data.tanggal,
          ketuaPelaksana,
          tahunPkm,
          updatedByUserId: actor.id,
        })
        .returning();
      await syncArticleToPkmResearch(row, tx);
      return row;
    });
    await logAdminAction(actor, 'TAMBAH', moduleLabel, data.judul);
    return toArticle(inserted);
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') throw error;
    console.error('Failed to upsert article:', error);
    throw new Error('Gagal menyimpan artikel ke basis data.', { cause: error });
  }
}

export async function deleteArticleRecord(actor: AdminUserRecord, externalId: string) {
  try {
    const deleted = await db.transaction(async (tx) => {
      const [row] = await tx
        .delete(articles)
        .where(eq(articles.externalId, externalId))
        .returning();
      if (!row) return null;
      // Hapus juga salinan PKM yang tersinkron di tabel research_items secara atomik
      await tx
        .delete(researchItems)
        .where(eq(researchItems.externalId, `pkm-${externalId}`));
      return row;
    });
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS', 'Artikel', deleted.judul);
    return true;
  } catch (error) {
    console.error('Failed to delete article:', error);
    throw new Error('Gagal menghapus artikel.', { cause: error });
  }
}

export async function upsertAnnouncementRecord(
  actor: AdminUserRecord,
  data: Omit<AnnouncementItem, 'id'>,
  editingExternalId?: string,
): Promise<AnnouncementItem> {
  try {
    if (editingExternalId) {
      const [updated] = await db
        .update(announcements)
        .set({
          label: data.label,
          judul: data.judul,
          tanggal: data.tanggal,
          ringkas: data.ringkas,
          targetSlug: data.targetSlug ?? null,
          targetView: data.targetView ?? null,
          updatedAt: new Date(),
        })
        .where(eq(announcements.externalId, editingExternalId))
        .returning();
      if (!updated) throw new Error('NOT_FOUND');
      await logAdminAction(actor, 'PERBARUI', 'Pengumuman', data.judul);
      return toAnnouncement(updated);
    }

    const externalId = `ann-${Date.now()}`;
    const [inserted] = await db
      .insert(announcements)
      .values({
        externalId,
        label: data.label,
        judul: data.judul,
        tanggal: data.tanggal,
        ringkas: data.ringkas,
        targetSlug: data.targetSlug ?? null,
        targetView: data.targetView ?? null,
        sortOrder: 0,
      })
      .returning();
    await logAdminAction(actor, 'TAMBAH', 'Pengumuman', data.judul);
    return toAnnouncement(inserted);
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') throw error;
    console.error('Failed to upsert announcement:', error);
    throw new Error('Gagal menyimpan pengumuman.', { cause: error });
  }
}

export async function deleteAnnouncementRecord(actor: AdminUserRecord, externalId: string) {
  try {
    const [deleted] = await db
      .delete(announcements)
      .where(eq(announcements.externalId, externalId))
      .returning();
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS', 'Pengumuman', deleted.judul);
    return true;
  } catch (error) {
    console.error('Failed to delete announcement:', error);
    throw new Error('Gagal menghapus pengumuman.', { cause: error });
  }
}

export async function upsertCalendarEventRecord(
  actor: AdminUserRecord,
  data: Omit<AcademicCalendarRow, 'id'>,
  editingExternalId?: string,
): Promise<AcademicCalendarRow> {
  try {
    if (editingExternalId) {
      const [updated] = await db
        .update(academicCalendarEvents)
        .set({
          bagian: data.bagian,
          kegiatan: data.kegiatan,
          periode: data.periode,
          updatedAt: new Date(),
        })
        .where(eq(academicCalendarEvents.externalId, editingExternalId))
        .returning();
      if (!updated) throw new Error('NOT_FOUND');
      await logAdminAction(actor, 'PERBARUI', 'Kalender Akademik', data.kegiatan);
      return {
        id: updated.externalId,
        bagian: updated.bagian,
        kegiatan: updated.kegiatan,
        periode: updated.periode,
      };
    }

    const externalId = `cal-${Date.now()}`;
    const [inserted] = await db
      .insert(academicCalendarEvents)
      .values({
        externalId,
        bagian: data.bagian,
        kegiatan: data.kegiatan,
        periode: data.periode,
        sortOrder: 99,
      })
      .returning();
    await logAdminAction(actor, 'TAMBAH', 'Kalender Akademik', data.kegiatan);
    return {
      id: inserted.externalId,
      bagian: inserted.bagian,
      kegiatan: inserted.kegiatan,
      periode: inserted.periode,
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') throw error;
    console.error('Failed to upsert calendar event:', error);
    throw new Error('Gagal menyimpan jadwal kalender.', { cause: error });
  }
}

export async function deleteCalendarEventRecord(actor: AdminUserRecord, externalId: string) {
  try {
    const [deleted] = await db
      .delete(academicCalendarEvents)
      .where(eq(academicCalendarEvents.externalId, externalId))
      .returning();
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS', 'Kalender Akademik', deleted.kegiatan);
    return true;
  } catch (error) {
    console.error('Failed to delete calendar event:', error);
    throw new Error('Gagal menghapus jadwal kalender.', { cause: error });
  }
}

export async function upsertWorkProgramRecord(
  actor: AdminUserRecord,
  data: Omit<WorkProgram, 'id'>,
  editingExternalId?: string,
): Promise<WorkProgram> {
  try {
    if (editingExternalId) {
      const [updated] = await db
        .update(workPrograms)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(workPrograms.externalId, editingExternalId))
        .returning();
      if (!updated) throw new Error('NOT_FOUND');
      await logAdminAction(actor, 'PERBARUI', 'Program Kerja', data.judul);
      return toWorkProgram(updated);
    }

    const externalId = `pk-${Date.now()}`;
    const [inserted] = await db
      .insert(workPrograms)
      .values({ externalId, ...data })
      .returning();
    await logAdminAction(actor, 'TAMBAH', 'Program Kerja', data.judul);
    return toWorkProgram(inserted);
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') throw error;
    console.error('Failed to upsert work program:', error);
    throw new Error('Gagal menyimpan program kerja.', { cause: error });
  }
}

export async function deleteWorkProgramRecord(actor: AdminUserRecord, externalId: string) {
  try {
    const [deleted] = await db
      .delete(workPrograms)
      .where(eq(workPrograms.externalId, externalId))
      .returning();
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS', 'Program Kerja', deleted.judul);
    return true;
  } catch (error) {
    console.error('Failed to delete work program:', error);
    throw new Error('Gagal menghapus program kerja.', { cause: error });
  }
}

export async function upsertMeetingRecord(
  actor: AdminUserRecord,
  data: Omit<MeetingAgenda, 'id'>,
  editingExternalId?: string,
): Promise<MeetingAgenda> {
  try {
    if (editingExternalId) {
      const [updated] = await db
        .update(meetingAgendas)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(meetingAgendas.externalId, editingExternalId))
        .returning();
      if (!updated) throw new Error('NOT_FOUND');
      await logAdminAction(actor, 'PERBARUI', 'Agenda Rapat', data.judul);
      return toMeetingAgenda(updated);
    }

    const externalId = `ag-${Date.now()}`;
    const [inserted] = await db
      .insert(meetingAgendas)
      .values({ externalId, ...data })
      .returning();
    await logAdminAction(actor, 'TAMBAH', 'Agenda Rapat', data.judul);
    return toMeetingAgenda(inserted);
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') throw error;
    console.error('Failed to upsert meeting agenda:', error);
    throw new Error('Gagal menyimpan agenda rapat.', { cause: error });
  }
}

export async function deleteMeetingRecord(actor: AdminUserRecord, externalId: string) {
  try {
    const [deleted] = await db
      .delete(meetingAgendas)
      .where(eq(meetingAgendas.externalId, externalId))
      .returning();
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS', 'Agenda Rapat', deleted.judul);
    return true;
  } catch (error) {
    console.error('Failed to delete meeting agenda:', error);
    throw new Error('Gagal menghapus agenda rapat.', { cause: error });
  }
}

export async function upsertLecturerRecord(
  actor: AdminUserRecord,
  data: Omit<Lecturer, 'id'>,
  editingExternalId?: string,
): Promise<Lecturer> {
  try {
    if (editingExternalId) {
      const [updated] = await db
        .update(lecturers)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(lecturers.externalId, editingExternalId))
        .returning();
      if (!updated) throw new Error('NOT_FOUND');
      await logAdminAction(actor, 'PERBARUI', 'Dosen', data.nama);
      return toLecturer(updated);
    }

    const externalId = `dsn-${Date.now()}`;
    const [inserted] = await db
      .insert(lecturers)
      .values({ externalId, ...data })
      .returning();
    await logAdminAction(actor, 'TAMBAH', 'Dosen', data.nama);
    return toLecturer(inserted);
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') throw error;
    console.error('Failed to upsert lecturer:', error);
    throw new Error('Gagal menyimpan data dosen.', { cause: error });
  }
}

export async function deleteLecturerRecord(actor: AdminUserRecord, externalId: string) {
  try {
    const [deleted] = await db
      .delete(lecturers)
      .where(eq(lecturers.externalId, externalId))
      .returning();
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS', 'Dosen', deleted.nama);
    return true;
  } catch (error) {
    console.error('Failed to delete lecturer:', error);
    throw new Error('Gagal menghapus data dosen.', { cause: error });
  }
}

export async function upsertAlumniRecord(
  actor: AdminUserRecord,
  data: Omit<AlumniStory, 'id'>,
  editingExternalId?: string,
): Promise<AlumniStory> {
  const rowPayload = {
    nama: data.nama,
    angkatan: typeof data.angkatan === 'number' ? data.angkatan : null,
    prodi: data.prodi ?? 'Sistem Informasi',
    konsentrasi: data.konsentrasi ?? '',
    peran: data.peran,
    perusahaan: data.perusahaan,
    kutipan: data.kutipan,
    capaian: data.capaian ?? '',
    foto: data.foto,
  };
  try {
    if (editingExternalId) {
      const [updated] = await db
        .update(alumniStories)
        .set({ ...rowPayload, updatedAt: new Date() })
        .where(eq(alumniStories.externalId, editingExternalId))
        .returning();
      if (!updated) throw new Error('NOT_FOUND');
      await logAdminAction(actor, 'PERBARUI', 'Alumni', data.nama);
      return toAlumni(updated);
    }

    const externalId = `al-${Date.now()}`;
    const [inserted] = await db
      .insert(alumniStories)
      .values({ externalId, ...rowPayload })
      .returning();
    await logAdminAction(actor, 'TAMBAH', 'Alumni', data.nama);
    return toAlumni(inserted);
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') throw error;
    console.error('Failed to upsert alumni story:', error);
    throw new Error('Gagal menyimpan data alumni.', { cause: error });
  }
}

export async function deleteAlumniRecord(actor: AdminUserRecord, externalId: string) {
  try {
    const [deleted] = await db
      .delete(alumniStories)
      .where(eq(alumniStories.externalId, externalId))
      .returning();
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS', 'Alumni', deleted.nama);
    return true;
  } catch (error) {
    console.error('Failed to delete alumni story:', error);
    throw new Error('Gagal menghapus data alumni.', { cause: error });
  }
}

export async function upsertScholarshipRecord(
  actor: AdminUserRecord,
  data: Omit<ScholarshipItem, 'id'>,
  editingExternalId?: string,
): Promise<ScholarshipItem> {
  try {
    if (editingExternalId) {
      const [updated] = await db
        .update(scholarships)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(scholarships.externalId, editingExternalId))
        .returning();
      if (!updated) throw new Error('NOT_FOUND');
      await logAdminAction(actor, 'PERBARUI', 'Beasiswa', data.nama);
      return toScholarship(updated);
    }

    const externalId = `bea-${Date.now()}`;
    const [inserted] = await db
      .insert(scholarships)
      .values({ externalId, ...data })
      .returning();
    await logAdminAction(actor, 'TAMBAH', 'Beasiswa', data.nama);
    return toScholarship(inserted);
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') throw error;
    console.error('Failed to upsert scholarship:', error);
    throw new Error('Gagal menyimpan data beasiswa.', { cause: error });
  }
}

export async function deleteScholarshipRecord(actor: AdminUserRecord, externalId: string) {
  try {
    const [deleted] = await db
      .delete(scholarships)
      .where(eq(scholarships.externalId, externalId))
      .returning();
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS', 'Beasiswa', deleted.nama);
    return true;
  } catch (error) {
    console.error('Failed to delete scholarship:', error);
    throw new Error('Gagal menghapus data beasiswa.', { cause: error });
  }
}

export async function saveFacultySettingsRecord(
  actor: AdminUserRecord,
  payload: FacultySettingsPayload,
): Promise<FacultySettingsPayload> {
  try {
    await db
      .insert(facultySettings)
      .values({
        settingKey: 'portal_main',
        payload: payload as unknown as Record<string, unknown>,
        updatedByUserId: actor.id,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: facultySettings.settingKey,
        set: {
          payload: payload as unknown as Record<string, unknown>,
          updatedByUserId: actor.id,
          updatedAt: new Date(),
        },
      });
    await logAdminAction(actor, 'PERBARUI', 'Pengaturan Fakultas', 'Hero, Profil, Statistik & Metadata');
    return payload;
  } catch (error) {
    console.error('Failed to update faculty settings:', error);
    throw new Error('Gagal menyimpan pengaturan fakultas.', { cause: error });
  }
}

export async function upsertAuthorizedAdmin(
  actor: AdminUserRecord,
  data: { email: string; displayName: string; role: UserRole; passwordHash?: string },
): Promise<AdminUserRecord> {
  const email = data.email.trim().toLowerCase();
  try {
    // Lindungi Akun Master utama agar email, peran, dan kata sandinya tidak bisa diubah lewat form akun tambahan
    const masterState = await getMasterCredentialState();
    if (
      masterState.configured &&
      constantTimeStringMatch(email, masterState.email)
    ) {
      throw new Error('MASTER_PASSWORD_PANEL_REQUIRED');
    }

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      if (existing[0].id === actor.id && data.role !== 'admin') {
        throw new Error('SELF_DEMOTE_FORBIDDEN');
      }
      const updatePatch: Partial<typeof users.$inferInsert> = {
        displayName: data.displayName || existing[0].displayName,
        role: data.role,
        updatedAt: new Date(),
      };
      if (data.passwordHash) {
        updatePatch.passwordHash = data.passwordHash;
      }
      const [updated] = await db
        .update(users)
        .set(updatePatch)
        .where(eq(users.id, existing[0].id))
        .returning();
      await logAdminAction(actor, 'PERBARUI_AKSES', 'Pengelola Admin', `${email} (${data.role})`);
      return toUserRecord(updated);
    }

    const [inserted] = await db
      .insert(users)
      .values({
        uid: data.passwordHash ? `local-admin:${email}` : `pending-invite:${email}`,
        email,
        displayName: data.displayName || email.split('@')[0] || 'Admin FIK',
        photoUrl: null,
        role: data.role,
        passwordHash: data.passwordHash ?? null,
      })
      .returning();
    await logAdminAction(actor, 'TAMBAH_ADMIN', 'Pengelola Admin', `${email} (${data.role})`);
    return toUserRecord(inserted);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === 'SELF_DEMOTE_FORBIDDEN' ||
        error.message === 'MASTER_PASSWORD_PANEL_REQUIRED')
    ) {
      throw error;
    }
    console.error('Failed to upsert authorized admin:', error);
    throw new Error('Gagal menyimpan akun admin.', { cause: error });
  }
}

export async function updateAdminRoleById(
  actor: AdminUserRecord,
  targetUserId: number,
  nextRole: UserRole,
): Promise<AdminUserRecord | null> {
  try {
    if (actor.id === targetUserId && nextRole !== 'admin') {
      throw new Error('SELF_DEMOTE_FORBIDDEN');
    }

    if (nextRole !== 'admin') {
      const otherAdmins = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.role, 'admin'), ne(users.id, targetUserId)))
        .limit(1);
      if (otherAdmins.length === 0) {
        throw new Error('LAST_ADMIN_FORBIDDEN');
      }
    }

    const [updated] = await db
      .update(users)
      .set({ role: nextRole, updatedAt: new Date() })
      .where(eq(users.id, targetUserId))
      .returning();
    if (!updated) return null;
    await logAdminAction(actor, 'UBAH_PERAN', 'Pengelola Admin', `${updated.email} -> ${nextRole}`);
    return toUserRecord(updated);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === 'SELF_DEMOTE_FORBIDDEN' || error.message === 'LAST_ADMIN_FORBIDDEN')
    ) {
      throw error;
    }
    console.error('Failed to update admin role:', error);
    throw new Error('Gagal mengubah peran pengguna.', { cause: error });
  }
}

export async function updateAdminPasswordById(
  actor: AdminUserRecord,
  targetUserId: number,
  passwordHash: string,
): Promise<AdminUserRecord | null> {
  try {
    const targetRows = await db
      .select()
      .from(users)
      .where(eq(users.id, targetUserId))
      .limit(1);
    if (targetRows.length === 0) return null;

    const masterState = await getMasterCredentialState();
    if (
      masterState.configured &&
      constantTimeStringMatch(targetRows[0].email.toLowerCase(), masterState.email)
    ) {
      throw new Error('MASTER_PASSWORD_PANEL_REQUIRED');
    }

    const [updated] = await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, targetUserId))
      .returning();
    if (!updated) return null;
    await logAdminAction(actor, 'ATUR_SANDI', 'Pengelola Admin', updated.email);
    return toUserRecord(updated);
  } catch (error) {
    if (error instanceof Error && error.message === 'MASTER_PASSWORD_PANEL_REQUIRED') {
      throw error;
    }
    console.error('Failed to update admin password:', error);
    throw new Error('Gagal memperbarui kata sandi akun admin.', { cause: error });
  }
}

export async function deleteAdminRecordById(
  actor: AdminUserRecord,
  targetUserId: number,
): Promise<boolean> {
  try {
    if (actor.id === targetUserId) {
      throw new Error('SELF_DELETE_FORBIDDEN');
    }
    const target = await db
      .select()
      .from(users)
      .where(eq(users.id, targetUserId))
      .limit(1);
    if (target.length === 0) return false;

    const masterState = await getMasterCredentialState();
    if (
      masterState.configured &&
      constantTimeStringMatch(target[0].email.toLowerCase(), masterState.email)
    ) {
      throw new Error('MASTER_DELETE_FORBIDDEN');
    }

    if (target[0].role === 'admin') {
      const otherAdmins = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.role, 'admin'), ne(users.id, targetUserId)))
        .limit(1);
      if (otherAdmins.length === 0) {
        throw new Error('LAST_ADMIN_FORBIDDEN');
      }
    }

    const [deleted] = await db
      .delete(users)
      .where(eq(users.id, targetUserId))
      .returning();
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS_AKSES', 'Pengelola Admin', deleted.email);
    return true;
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === 'SELF_DELETE_FORBIDDEN' ||
        error.message === 'LAST_ADMIN_FORBIDDEN' ||
        error.message === 'MASTER_DELETE_FORBIDDEN')
    ) {
      throw error;
    }
    console.error('Failed to delete admin user:', error);
    throw new Error('Gagal menghapus akun admin.', { cause: error });
  }
}

export const MASTER_CREDENTIAL_KEY = 'master_auth_credential';

export interface MasterCredentialState {
  configured: boolean;
  source: 'env' | 'db' | 'none';
  email: string;
  passwordHash: string | null;
}

export async function getMasterCredentialState(): Promise<MasterCredentialState> {
  const envEmail = (process.env['ADMIN_MASTER_EMAIL'] || 'master@fik-unjaya.ac.id')
    .trim()
    .toLowerCase();
  const envPassword = process.env['ADMIN_MASTER_PASSWORD']?.trim();

  if (envPassword) {
    return {
      configured: true,
      source: 'env',
      email: envEmail,
      passwordHash: null,
    };
  }

  const rows = await db
    .select()
    .from(facultySettings)
    .where(eq(facultySettings.settingKey, MASTER_CREDENTIAL_KEY))
    .limit(1);

  const payload = rows[0]?.payload;
  if (
    payload &&
    typeof payload === 'object' &&
    typeof payload['email'] === 'string' &&
    typeof payload['passwordHash'] === 'string' &&
    payload['passwordHash'].startsWith('scrypt$')
  ) {
    return {
      configured: true,
      source: 'db',
      email: payload['email'].trim().toLowerCase(),
      passwordHash: payload['passwordHash'],
    };
  }

  return {
    configured: false,
    source: 'none',
    email: envEmail,
    passwordHash: null,
  };
}

export async function claimMasterCredentialInitial(params: {
  email: string;
  passwordHash: string;
}): Promise<AdminUserRecord> {
  const cleanEmail = params.email.trim().toLowerCase();
  if (process.env['ADMIN_MASTER_PASSWORD']?.trim()) {
    throw new Error('MASTER_ALREADY_CONFIGURED');
  }

  return db.transaction(async (tx) => {
    const insertedCred = await tx
      .insert(facultySettings)
      .values({
        settingKey: MASTER_CREDENTIAL_KEY,
        payload: {
          email: cleanEmail,
          passwordHash: params.passwordHash,
          claimedAt: new Date().toISOString(),
        },
      })
      .onConflictDoNothing({ target: facultySettings.settingKey })
      .returning();

    if (insertedCred.length === 0) {
      throw new Error('MASTER_ALREADY_CONFIGURED');
    }

    const existingUser = await tx
      .select()
      .from(users)
      .where(eq(users.email, cleanEmail))
      .limit(1);

    let adminRow: typeof users.$inferSelect;
    if (existingUser.length > 0) {
      const [updated] = await tx
        .update(users)
        .set({
          role: 'admin',
          displayName: existingUser[0].displayName || 'Master Administrator FIK',
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingUser[0].id))
        .returning();
      adminRow = updated;
    } else {
      const [inserted] = await tx
        .insert(users)
        .values({
          uid: `master:${cleanEmail}`,
          email: cleanEmail,
          displayName: 'Master Administrator FIK',
          photoUrl: null,
          role: 'admin',
        })
        .returning();
      adminRow = inserted;
    }

    await tx.insert(adminActivityLogs).values({
      actorUserId: adminRow.id,
      actorEmail: adminRow.email,
      action: 'AKTIVASI_MASTER',
      module: 'Keamanan Portal',
      targetLabel: `Akun Master ${cleanEmail} diaktivasi`,
      createdAt: new Date(),
    });

    return toUserRecord(adminRow);
  });
}

export async function updateMasterCredentialAuthenticated(
  actor: AdminUserRecord,
  params: { email: string; passwordHash: string },
): Promise<{ email: string }> {
  if (process.env['ADMIN_MASTER_PASSWORD']?.trim()) {
    throw new Error('MASTER_MANAGED_BY_ENV');
  }
  const cleanEmail = params.email.trim().toLowerCase();

  await db.transaction(async (tx) => {
    await tx
      .insert(facultySettings)
      .values({
        settingKey: MASTER_CREDENTIAL_KEY,
        payload: {
          email: cleanEmail,
          passwordHash: params.passwordHash,
          updatedAt: new Date().toISOString(),
        },
        updatedByUserId: actor.id,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: facultySettings.settingKey,
        set: {
          payload: {
            email: cleanEmail,
            passwordHash: params.passwordHash,
            updatedAt: new Date().toISOString(),
          },
          updatedByUserId: actor.id,
          updatedAt: new Date(),
        },
      });

    const existingUser = await tx
      .select()
      .from(users)
      .where(eq(users.email, cleanEmail))
      .limit(1);

    if (existingUser.length > 0) {
      await tx
        .update(users)
        .set({ role: 'admin', updatedAt: new Date() })
        .where(eq(users.id, existingUser[0].id));
    } else {
      await tx.insert(users).values({
        uid: `master:${cleanEmail}`,
        email: cleanEmail,
        displayName: 'Master Administrator FIK',
        photoUrl: null,
        role: 'admin',
      });
    }

    await tx.insert(adminActivityLogs).values({
      actorUserId: actor.id,
      actorEmail: actor.email,
      action: 'PERBARUI_MASTER',
      module: 'Keamanan Portal',
      targetLabel: `Kredensial Akun Master diperbarui (${cleanEmail})`,
      createdAt: new Date(),
    });
  });

  return { email: cleanEmail };
}

export async function ensureMasterAdminUser(
  sessionEmail: string,
): Promise<AdminUserRecord | null> {
  const state = await getMasterCredentialState();
  if (!state.configured || !constantTimeStringMatch(sessionEmail.trim().toLowerCase(), state.email)) {
    return null;
  }

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, state.email))
    .limit(1);

  if (existing.length > 0) {
    if (state.source === 'env' && existing[0].role !== 'admin') {
      const [promoted] = await db
        .update(users)
        .set({ role: 'admin', updatedAt: new Date() })
        .where(eq(users.id, existing[0].id))
        .returning();
      return toUserRecord(promoted);
    }
    return toUserRecord(existing[0]);
  }

  const [inserted] = await db
    .insert(users)
    .values({
      uid: `master:${state.email}`,
      email: state.email,
      displayName: 'Master Administrator FIK',
      photoUrl: null,
      role: 'admin',
    })
    .returning();
  return toUserRecord(inserted);
}

export async function recordMasterLoginAudit(actor: AdminUserRecord): Promise<void> {
  await logAdminAction(actor, 'LOGIN_PORTAL', 'Keamanan Portal', `${actor.email} (${actor.role})`);
}

// # === CRUD GALERI KAMPUS ===
export async function upsertGalleryItemRecord(
  actor: AdminUserRecord,
  data: Omit<GalleryItem, 'id'>,
  editingExternalId?: string,
): Promise<GalleryItem> {
  const rawFotos = Array.isArray(data.fotos)
    ? data.fotos.filter((u) => typeof u === 'string' && u.trim().length > 0)
    : [];
  const cover = data.foto || rawFotos[0] || '';
  const fotos = cover ? [cover, ...rawFotos.filter((u) => u !== cover)] : rawFotos;
  const payload = { ...data, foto: cover, fotos };
  try {
    if (editingExternalId) {
      const [updated] = await db
        .update(galleryItems)
        .set({ ...payload, updatedAt: new Date() })
        .where(eq(galleryItems.externalId, editingExternalId))
        .returning();
      if (!updated) throw new Error('NOT_FOUND');
      await logAdminAction(actor, 'PERBARUI', 'Galeri Kampus', payload.judul);
      return toGalleryItem(updated);
    }
    const externalId = `gal-${Date.now()}`;
    const [inserted] = await db
      .insert(galleryItems)
      .values({ externalId, ...payload })
      .returning();
    await logAdminAction(actor, 'TAMBAH', 'Galeri Kampus', payload.judul);
    return toGalleryItem(inserted);
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') throw error;
    console.error('Failed to upsert gallery item:', error);
    throw new Error('Gagal menyimpan album foto galeri.', { cause: error });
  }
}

export async function deleteGalleryItemRecord(actor: AdminUserRecord, externalId: string) {
  try {
    const [deleted] = await db
      .delete(galleryItems)
      .where(eq(galleryItems.externalId, externalId))
      .returning();
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS', 'Galeri Kampus', deleted.judul);
    return true;
  } catch (error) {
    console.error('Failed to delete gallery item:', error);
    throw new Error('Gagal menghapus foto galeri.', { cause: error });
  }
}

// # === CRUD PENELITIAN & PUBLIKASI ILMIAH ===
export async function upsertResearchItemRecord(
  actor: AdminUserRecord,
  data: Omit<ResearchItem, 'id'>,
  editingExternalId?: string,
): Promise<ResearchItem> {
  const payload = { ...data, foto: data.foto ?? '' };
  try {
    if (editingExternalId) {
      const [updated] = await db
        .update(researchItems)
        .set({ ...payload, updatedAt: new Date() })
        .where(eq(researchItems.externalId, editingExternalId))
        .returning();
      if (!updated) throw new Error('NOT_FOUND');
      await logAdminAction(actor, 'PERBARUI', 'Penelitian', payload.judul);
      return toResearchItem(updated);
    }
    const externalId = `res-${Date.now()}`;
    const [inserted] = await db
      .insert(researchItems)
      .values({ externalId, ...payload })
      .returning();
    await logAdminAction(actor, 'TAMBAH', 'Penelitian', payload.judul);
    return toResearchItem(inserted);
  } catch (error) {
    if (error instanceof Error && error.message === 'NOT_FOUND') throw error;
    console.error('Failed to upsert research item:', error);
    throw new Error('Gagal menyimpan data penelitian.', { cause: error });
  }
}

export async function deleteResearchItemRecord(actor: AdminUserRecord, externalId: string) {
  try {
    const [deleted] = await db
      .delete(researchItems)
      .where(eq(researchItems.externalId, externalId))
      .returning();
    if (!deleted) return false;
    await logAdminAction(actor, 'HAPUS', 'Penelitian', deleted.judul);
    return true;
  } catch (error) {
    console.error('Failed to delete research item:', error);
    throw new Error('Gagal menghapus data penelitian.', { cause: error });
  }
}

// # === PENGHITUNG UNDUHAN PDF KALENDER AKADEMIK ===
export async function incrementCalendarDownloadCount(): Promise<number> {
  const [row] = await db
    .insert(portalCounters)
    .values({
      counterKey: 'calendar_pdf_downloads',
      totalCount: 1,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: portalCounters.counterKey,
      set: {
        totalCount: sql`${portalCounters.totalCount} + 1`,
        updatedAt: new Date(),
      },
    })
    .returning({ totalCount: portalCounters.totalCount });
  return row?.totalCount ?? 1;
}

// # === CACHE TERJEMAHAN OTOMATIS DI POSTGRESQL ===
export async function getCachedTranslations(
  hashes: string[],
  targetLang: string,
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (hashes.length === 0) return map;
  const rows = await db
    .select({
      sourceHash: contentTranslations.sourceHash,
      translatedText: contentTranslations.translatedText,
    })
    .from(contentTranslations)
    .where(
      and(
        eq(contentTranslations.targetLang, targetLang),
        inArray(contentTranslations.sourceHash, hashes),
      ),
    );
  for (const row of rows) {
    map.set(row.sourceHash, row.translatedText);
  }
  return map;
}

export async function saveCachedTranslations(
  entries: { sourceHash: string; targetLang: string; sourceText: string; translatedText: string }[],
): Promise<void> {
  if (entries.length === 0) return;
  await db
    .insert(contentTranslations)
    .values(entries)
    .onConflictDoNothing({ target: contentTranslations.sourceHash });
}
