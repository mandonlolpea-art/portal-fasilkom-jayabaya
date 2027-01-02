import { eq, sql } from 'drizzle-orm';
import {
  ACADEMIC_CALENDAR,
  ALUMNI_STORIES,
  DEFAULT_IKATAN_ALUMNI,
  FACULTY_GOALS,
  FACULTY_HIGHLIGHTS,
  FACULTY_MISI,
  FACULTY_PROFILE_INFO,
  FACULTY_VISI,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ARTICLES,
  INITIAL_GALLERY_ITEMS,
  INITIAL_RESEARCH_ITEMS,
  LECTURERS,
  MEETING_AGENDAS,
  SCHOLARSHIPS,
  WORK_PROGRAMS,
} from '../data/facultyData.ts';
import type { FacultySettingsPayload, HeroConfig } from '../types/faculty.ts';
import { DEFAULT_ORMAWA_ITEMS } from '../utils/serverValidation.ts';
import { db } from './index.ts';
import {
  academicCalendarEvents,
  adminActivityLogs,
  alumniStories,
  announcements,
  articles,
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

export const DEFAULT_HERO_CONFIG: HeroConfig = {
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

export const DEFAULT_FACULTY_SETTINGS: FacultySettingsPayload = {
  highlights: FACULTY_HIGHLIGHTS,
  profile: FACULTY_PROFILE_INFO,
  visi: FACULTY_VISI,
  misi: FACULTY_MISI,
  goals: FACULTY_GOALS,
  academicCalendarMeta: {
    judul: ACADEMIC_CALENDAR.judul,
    subtitle: ACADEMIC_CALENDAR.subtitle,
    intro: ACADEMIC_CALENDAR.intro,
    penetapan: ACADEMIC_CALENDAR.penetapan,
    catatanPenutup: ACADEMIC_CALENDAR.catatanPenutup,
    semesterAntara: ACADEMIC_CALENDAR.semesterAntara,
  },
  contactInfo: {
    email: 'fik@jayabaya.ac.id',
    telepon: '(021) 4700-1234',
    jamLayanan: 'Senin – Jumat · 08.00 – 16.00 WIB',
    alamat: 'Jl. Pulomas Selatan Kav. 23, Jakarta Timur 13210',
  },
  heroConfig: DEFAULT_HERO_CONFIG,
  ikatanAlumni: DEFAULT_IKATAN_ALUMNI,
  ormawa: DEFAULT_ORMAWA_ITEMS,
};

let seedPromise: Promise<void> | null = null;

async function runIdempotentSeed(): Promise<void> {
  const bootstrapEmail = (
    process.env['ADMIN_BOOTSTRAP_EMAIL'] || 'mandonlolpea@gmail.com'
  )
    .trim()
    .toLowerCase();

  // Skema dikelola melalui Drizzle Kit (npm run db:push) / UpdateSchema agar aman bagi user non-owner
  await db.transaction(async (tx) => {
    const existingAdmin = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, 'admin'))
      .limit(1);

    if (existingAdmin.length === 0 && bootstrapEmail) {
      await tx
        .insert(users)
        .values({
          uid: `pending-bootstrap:${bootstrapEmail}`,
          email: bootstrapEmail,
          displayName: 'Administrator Utama FIK',
          photoUrl: null,
          role: 'admin',
        })
        .onConflictDoNothing({ target: users.email });
    }

    const existingSettings = await tx
      .select({ id: facultySettings.id, payload: facultySettings.payload })
      .from(facultySettings)
      .where(eq(facultySettings.settingKey, 'portal_main'))
      .limit(1);

    if (existingSettings.length === 0) {
      await tx
        .insert(facultySettings)
        .values({
          settingKey: 'portal_main',
          payload: DEFAULT_FACULTY_SETTINGS as unknown as Record<string, unknown>,
        })
        .onConflictDoNothing({ target: facultySettings.settingKey });
      await tx
        .insert(portalCounters)
        .values({ counterKey: 'seed_goals_v2_2', totalCount: 1 })
        .onConflictDoNothing({ target: portalCounters.counterKey });
    } else {
      // # Sinkronisasi satu kali daftar Tujuan Utama menjadi 2 fokus ringkas
      const goalsFlag = await tx
        .select({ id: portalCounters.id })
        .from(portalCounters)
        .where(eq(portalCounters.counterKey, 'seed_goals_v2_2'))
        .limit(1);
      if (goalsFlag.length === 0) {
        const currentPayload = (existingSettings[0]?.payload ?? {}) as Record<
          string,
          unknown
        >;
        await tx
          .update(facultySettings)
          .set({
            payload: { ...currentPayload, goals: FACULTY_GOALS },
            updatedAt: new Date(),
          })
          .where(eq(facultySettings.settingKey, 'portal_main'));
        await tx
          .insert(portalCounters)
          .values({ counterKey: 'seed_goals_v2_2', totalCount: 1 })
          .onConflictDoNothing({ target: portalCounters.counterKey });
      }
    }

    const existingArticles = await tx
      .select({ id: articles.id })
      .from(articles)
      .limit(1);
    if (existingArticles.length === 0) {
      await tx
        .insert(articles)
        .values(
          INITIAL_ARTICLES.map((art) => ({
            externalId: art.id,
            slug: art.slug,
            judul: art.judul,
            tipe: art.tipe ?? 'artikel',
            kategori: art.kategori,
            isi: art.isi,
            foto: art.foto,
            caption: art.caption ?? null,
            penulis: art.penulis,
            status: art.status,
            tanggal: art.tanggal,
          })),
        )
        .onConflictDoNothing();
      await tx
        .insert(portalCounters)
        .values({ counterKey: 'seed_articles_v2_6x6', totalCount: 1 })
        .onConflictDoNothing({ target: portalCounters.counterKey });
    } else {
      // # Isi tambahan 3 artikel + 3 berita (total 6 artikel & 6 berita) satu kali saja
      const backfillFlag = await tx
        .select({ id: portalCounters.id })
        .from(portalCounters)
        .where(eq(portalCounters.counterKey, 'seed_articles_v2_6x6'))
        .limit(1);
      if (backfillFlag.length === 0) {
        const extraIds = new Set(['art-9', 'art-10', 'art-11', 'art-12', 'art-13', 'art-14']);
        const extraRows = INITIAL_ARTICLES.filter((art) => extraIds.has(art.id));
        if (extraRows.length > 0) {
          await tx
            .insert(articles)
            .values(
              extraRows.map((art) => ({
                externalId: art.id,
                slug: art.slug,
                judul: art.judul,
                tipe: art.tipe ?? 'artikel',
                kategori: art.kategori,
                isi: art.isi,
                foto: art.foto,
                caption: art.caption ?? null,
                penulis: art.penulis,
                status: art.status,
                tanggal: art.tanggal,
              })),
            )
            .onConflictDoNothing();
        }
        await tx
          .insert(portalCounters)
          .values({ counterKey: 'seed_articles_v2_6x6', totalCount: 1 })
          .onConflictDoNothing({ target: portalCounters.counterKey });
      }
    }

    const existingAnnouncements = await tx
      .select({ id: announcements.id })
      .from(announcements)
      .limit(1);
    if (existingAnnouncements.length === 0) {
      await tx
        .insert(announcements)
        .values(
          INITIAL_ANNOUNCEMENTS.map((ann, idx) => ({
            externalId: ann.id,
            label: ann.label,
            judul: ann.judul,
            tanggal: ann.tanggal,
            ringkas: ann.ringkas,
            targetSlug: ann.targetSlug ?? null,
            targetView: ann.targetView ?? null,
            sortOrder: idx + 1,
          })),
        )
        .onConflictDoNothing();
    }

    const existingCalendar = await tx
      .select({ id: academicCalendarEvents.id })
      .from(academicCalendarEvents)
      .limit(1);
    if (existingCalendar.length === 0) {
      const rows = [
        ...ACADEMIC_CALENDAR.praSemester,
        ...ACADEMIC_CALENDAR.kegiatanAkademik,
        ...ACADEMIC_CALENDAR.batasPelaporan,
        ...ACADEMIC_CALENDAR.hariLibur,
      ];
      await tx
        .insert(academicCalendarEvents)
        .values(
          rows.map((row, idx) => ({
            externalId: row.id,
            bagian: row.bagian,
            kegiatan: row.kegiatan,
            periode: row.periode,
            sortOrder: idx + 1,
          })),
        )
        .onConflictDoNothing();
    }

    const existingProker = await tx
      .select({ id: workPrograms.id })
      .from(workPrograms)
      .limit(1);
    if (existingProker.length === 0) {
      await tx
        .insert(workPrograms)
        .values(
          WORK_PROGRAMS.map((p) => ({
            externalId: p.id,
            judul: p.judul,
            bidang: p.bidang,
            tanggal: p.tanggal,
            status: p.status,
            foto: p.foto,
            ringkasan: p.ringkasan,
            penanggungJawab: p.penanggungJawab,
            targetPeserta: p.targetPeserta,
          })),
        )
        .onConflictDoNothing();
      await tx
        .insert(portalCounters)
        .values({ counterKey: 'seed_proker_v2_10', totalCount: 1 })
        .onConflictDoNothing({ target: portalCounters.counterKey });
    } else {
      // # Isi tambahan 4 program kerja (pk-7 s.d. pk-10) satu kali saja
      const prokerFlag = await tx
        .select({ id: portalCounters.id })
        .from(portalCounters)
        .where(eq(portalCounters.counterKey, 'seed_proker_v2_10'))
        .limit(1);
      if (prokerFlag.length === 0) {
        const extraIds = new Set(['pk-7', 'pk-8', 'pk-9', 'pk-10']);
        const extraProker = WORK_PROGRAMS.filter((p) => extraIds.has(p.id));
        if (extraProker.length > 0) {
          await tx
            .insert(workPrograms)
            .values(
              extraProker.map((p) => ({
                externalId: p.id,
                judul: p.judul,
                bidang: p.bidang,
                tanggal: p.tanggal,
                status: p.status,
                foto: p.foto,
                ringkasan: p.ringkasan,
                penanggungJawab: p.penanggungJawab,
                targetPeserta: p.targetPeserta,
              })),
            )
            .onConflictDoNothing();
        }
        await tx
          .insert(portalCounters)
          .values({ counterKey: 'seed_proker_v2_10', totalCount: 1 })
          .onConflictDoNothing({ target: portalCounters.counterKey });
      }
    }

    const existingMeetings = await tx
      .select({ id: meetingAgendas.id })
      .from(meetingAgendas)
      .limit(1);
    if (existingMeetings.length === 0) {
      await tx
        .insert(meetingAgendas)
        .values(
          MEETING_AGENDAS.map((m) => ({
            externalId: m.id,
            hari: m.hari,
            bulan: m.bulan,
            tahun: m.tahun,
            judul: m.judul,
            waktu: m.waktu,
            tempat: m.tempat,
            pemimpin: m.pemimpin,
            ringkas: m.ringkas,
            status: m.status,
          })),
        )
        .onConflictDoNothing();
    }

    const existingLecturers = await tx
      .select({ id: lecturers.id })
      .from(lecturers)
      .limit(1);
    if (existingLecturers.length === 0) {
      await tx
        .insert(lecturers)
        .values(
          LECTURERS.map((l) => ({
            externalId: l.id,
            nama: l.nama,
            nidn: l.nidn || '',
            jabatan: l.jabatan,
            prodi: l.prodi,
            konsentrasi: l.konsentrasi,
            keahlian: l.keahlian,
            pendidikan: l.pendidikan,
            email: l.email,
            foto: l.foto,
            risetFokus: l.risetFokus || '',
          })),
        )
        .onConflictDoNothing();
      await tx
        .insert(portalCounters)
        .values({ counterKey: 'seed_lecturers_v2_10', totalCount: 1 })
        .onConflictDoNothing({ target: portalCounters.counterKey });
    } else {
      // # Isi tambahan 6 dosen (dsn-5 s.d. dsn-10) satu kali saja
      const lecturerFlag = await tx
        .select({ id: portalCounters.id })
        .from(portalCounters)
        .where(eq(portalCounters.counterKey, 'seed_lecturers_v2_10'))
        .limit(1);
      if (lecturerFlag.length === 0) {
        const extraIds = new Set([
          'dsn-5',
          'dsn-6',
          'dsn-7',
          'dsn-8',
          'dsn-9',
          'dsn-10',
        ]);
        const extraLecturers = LECTURERS.filter((l) => extraIds.has(l.id));
        if (extraLecturers.length > 0) {
          await tx
            .insert(lecturers)
            .values(
              extraLecturers.map((l) => ({
                externalId: l.id,
                nama: l.nama,
                nidn: l.nidn || '',
                jabatan: l.jabatan,
                prodi: l.prodi,
                konsentrasi: l.konsentrasi,
                keahlian: l.keahlian,
                pendidikan: l.pendidikan,
                email: l.email,
                foto: l.foto,
                risetFokus: l.risetFokus || '',
              })),
            )
            .onConflictDoNothing();
        }
        await tx
          .insert(portalCounters)
          .values({ counterKey: 'seed_lecturers_v2_10', totalCount: 1 })
          .onConflictDoNothing({ target: portalCounters.counterKey });
      }
    }

    const existingAlumni = await tx
      .select({ id: alumniStories.id })
      .from(alumniStories)
      .limit(1);
    if (existingAlumni.length === 0) {
      await tx
        .insert(alumniStories)
        .values(
          ALUMNI_STORIES.map((a) => ({
            externalId: a.id,
            nama: a.nama,
            angkatan: a.angkatan ?? null,
            prodi: a.prodi ?? 'Sistem Informasi',
            konsentrasi: a.konsentrasi ?? '',
            peran: a.peran,
            perusahaan: a.perusahaan,
            kutipan: a.kutipan,
            capaian: a.capaian ?? '',
            foto: a.foto,
          })),
        )
        .onConflictDoNothing();
    }

    const existingScholarships = await tx
      .select({ id: scholarships.id })
      .from(scholarships)
      .limit(1);
    if (existingScholarships.length === 0) {
      await tx
        .insert(scholarships)
        .values(
          SCHOLARSHIPS.map((s) => ({
            externalId: s.id,
            nama: s.nama,
            penyelenggara: s.penyelenggara,
            kategori: s.kategori,
            ringkas: s.ringkas,
            manfaat: s.manfaat,
            syaratUtama: s.syaratUtama,
          })),
        )
        .onConflictDoNothing();
    }

    const existingGallery = await tx
      .select({ id: galleryItems.id })
      .from(galleryItems)
      .limit(1);
    if (existingGallery.length === 0) {
      await tx
        .insert(galleryItems)
        .values(
          INITIAL_GALLERY_ITEMS.map((g) => ({
            externalId: g.id,
            judul: g.judul,
            kategori: g.kategori,
            tanggal: g.tanggal,
            foto: g.foto,
            fotos: g.fotos && g.fotos.length > 0 ? g.fotos : [g.foto],
            caption: g.caption,
          })),
        )
        .onConflictDoNothing();
    }

    const existingResearch = await tx
      .select({ id: researchItems.id })
      .from(researchItems)
      .limit(1);
    if (existingResearch.length === 0) {
      await tx
        .insert(researchItems)
        .values(
          INITIAL_RESEARCH_ITEMS.map((r) => ({
            externalId: r.id,
            judul: r.judul,
            penulis: r.penulis,
            tahun: r.tahun,
            jenis: r.jenis,
            publikasi: r.publikasi,
            tautan: r.tautan,
            abstrak: r.abstrak,
            foto: r.foto ?? '',
          })),
        )
        .onConflictDoNothing();
    }

    // Pastikan penghitung unduhan PDF kalender akademik tersedia
    await tx
      .insert(portalCounters)
      .values({
        counterKey: 'calendar_pdf_downloads',
        totalCount: 0,
      })
      .onConflictDoNothing({ target: portalCounters.counterKey });

    const existingLogs = await tx
      .select({ id: adminActivityLogs.id })
      .from(adminActivityLogs)
      .limit(1);
    if (existingLogs.length === 0) {
      await tx.insert(adminActivityLogs).values({
        actorUserId: null,
        actorEmail: bootstrapEmail || 'system@jayabaya.ac.id',
        action: 'INISIALISASI',
        module: 'Basis Data Portal',
        targetLabel: 'Inisialisasi data awal FIK Unjaya selesai',
        createdAt: new Date(),
      });
    }
  });
}

// # Inisialisasi data awal (seeding) langsung ke database PostgreSQL jika tabel masih kosong
export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runIdempotentSeed().catch((err) => {
      seedPromise = null;
      console.error(
        '[Portal FIK] Gagal menghubungkan ke database PostgreSQL. Pastikan layanan PostgreSQL berjalan dan variabel SQL_* di .env sudah sesuai:',
        err instanceof Error ? err.message : err,
      );
      throw err;
    });
  }
  return seedPromise;
}

