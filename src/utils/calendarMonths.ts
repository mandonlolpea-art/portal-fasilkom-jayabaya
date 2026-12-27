// # Pembentuk ringkasan bulanan Kalender Akademik & pengurai rentang tanggal Indonesia/Inggris (dipakai bersama oleh tampilan bulanan dan ekspor .ics)
import { ACADEMIC_CALENDAR } from '../data/facultyData';
import type { AcademicCalendarData } from '../types/faculty';

export type CalendarEventKind = 'akademik' | 'libur' | 'batas';

export interface CalendarMonthEvent {
  tanggal: string;
  kegiatan: string;
  jenis: CalendarEventKind;
}

export interface CalendarMonthGroup {
  id: string;
  bulan: string;
  events: CalendarMonthEvent[];
}

export interface CalendarDateSpan {
  /** Inclusive start date as YYYYMMDD */
  start: string;
  /** Exclusive end date as YYYYMMDD (RFC 5545 DTEND;VALUE=DATE) */
  end: string;
}

const MONTH_INDEX_BY_NAME: Record<string, number> = {
  januari: 0,
  january: 0,
  jan: 0,
  februari: 1,
  february: 1,
  feb: 1,
  maret: 2,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  mei: 4,
  may: 4,
  juni: 5,
  june: 5,
  jun: 5,
  juli: 6,
  july: 6,
  jul: 6,
  agustus: 7,
  august: 7,
  agu: 7,
  aug: 7,
  september: 8,
  sep: 8,
  oktober: 9,
  october: 9,
  okt: 9,
  oct: 9,
  november: 10,
  nov: 10,
  desember: 11,
  december: 11,
  des: 11,
  dec: 11,
};

function formatYmd(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function addDaysUtc(year: number, monthIdx: number, day: number, delta: number): Date {
  return new Date(Date.UTC(year, monthIdx, day + delta));
}

function lookupMonth(token: string): number | undefined {
  return MONTH_INDEX_BY_NAME[token.trim().toLowerCase()];
}

/**
 * Mengurai teks periode kalender bahasa Indonesia/Inggris menjadi rentang tanggal iCalendar (YYYYMMDD).
 * Mendukung:
 * - Tanggal tunggal: "8 Maret 2027"
 * - Rentang satu bulan: "26 – 30 April 2027"
 * - Rentang lintas bulan/tahun: "15 Februari – 9 April 2027"
 * - Daftar hari dalam satu bulan: "9, 12, dan 15 Maret 2027"
 */
export function parseIndonesianDateSpans(text: string): CalendarDateSpan[] {
  const normalized = text.replace(/\u2013|\u2014|—/g, '–').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];

  // 1. Daftar beberapa tanggal dalam bulan & tahun yang sama: "9, 12, dan 15 Maret 2027"
  const listMatch = normalized.match(
    /^(\d{1,2}(?:\s*,\s*\d{1,2})*(?:\s*,?\s*(?:dan|and)\s*\d{1,2}))\s+([A-Za-z]+)\s+(\d{4})$/i,
  );
  if (listMatch) {
    const [, dayListStr, monthStr, yearStr] = listMatch;
    const monthIdx = lookupMonth(monthStr);
    const year = Number(yearStr);
    if (monthIdx !== undefined && Number.isFinite(year)) {
      const days = dayListStr.match(/\d{1,2}/g)?.map(Number) ?? [];
      return days
        .filter((d) => d >= 1 && d <= 31)
        .map((d) => ({
          start: formatYmd(addDaysUtc(year, monthIdx, d, 0)),
          end: formatYmd(addDaysUtc(year, monthIdx, d, 1)),
        }));
    }
  }

  // 2. Rentang lintas bulan (dengan atau tanpa tahun awal): "15 Februari – 9 April 2027"
  const crossMonthMatch = normalized.match(
    /^(\d{1,2})\s+([A-Za-z]+)(?:\s+(\d{4}))?\s*[–-]\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/i,
  );
  if (crossMonthMatch) {
    const [, d1Str, m1Str, y1Str, d2Str, m2Str, y2Str] = crossMonthMatch;
    const m1 = lookupMonth(m1Str);
    const m2 = lookupMonth(m2Str);
    const y2 = Number(y2Str);
    const y1 = y1Str ? Number(y1Str) : m1 !== undefined && m2 !== undefined && m1 > m2 ? y2 - 1 : y2;
    const d1 = Number(d1Str);
    const d2 = Number(d2Str);
    if (m1 !== undefined && m2 !== undefined && d1 >= 1 && d2 >= 1) {
      return [
        {
          start: formatYmd(addDaysUtc(y1, m1, d1, 0)),
          end: formatYmd(addDaysUtc(y2, m2, d2, 1)),
        },
      ];
    }
  }

  // 3. Rentang satu bulan: "26 – 30 April 2027"
  const sameMonthMatch = normalized.match(
    /^(\d{1,2})\s*[–-]\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/i,
  );
  if (sameMonthMatch) {
    const [, d1Str, d2Str, monthStr, yearStr] = sameMonthMatch;
    const monthIdx = lookupMonth(monthStr);
    const year = Number(yearStr);
    const d1 = Number(d1Str);
    const d2 = Number(d2Str);
    if (monthIdx !== undefined && d1 >= 1 && d2 >= d1) {
      return [
        {
          start: formatYmd(addDaysUtc(year, monthIdx, d1, 0)),
          end: formatYmd(addDaysUtc(year, monthIdx, d2, 1)),
        },
      ];
    }
  }

  // 4. Tanggal tunggal: "8 Maret 2027"
  const singleMatch = normalized.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/i);
  if (singleMatch) {
    const [, dStr, monthStr, yearStr] = singleMatch;
    const monthIdx = lookupMonth(monthStr);
    const year = Number(yearStr);
    const d = Number(dStr);
    if (monthIdx !== undefined && d >= 1 && d <= 31) {
      return [
        {
          start: formatYmd(addDaysUtc(year, monthIdx, d, 0)),
          end: formatYmd(addDaysUtc(year, monthIdx, d, 1)),
        },
      ];
    }
  }

  return [];
}

export function getAcademicCalendarMonths(
  calendar: AcademicCalendarData = ACADEMIC_CALENDAR,
): CalendarMonthGroup[] {
  const findByKeyword = (
    rows: AcademicCalendarData['praSemester'],
    keyword: string,
    fallbackIdx: number,
  ) =>
    rows.find((r) => r.kegiatan.toLowerCase().includes(keyword.toLowerCase())) ??
    rows[fallbackIdx];

  const praKrs = findByKeyword(calendar.praSemester, 'krs', 0);
  const praBayar = findByKeyword(calendar.praSemester, 'pembayaran', 1);
  const perkuliahan = findByKeyword(calendar.kegiatanAkademik, 'perkuliahan', 0);
  const uts = findByKeyword(calendar.kegiatanAkademik, 'tengah semester', 1);
  const mingguTenang = findByKeyword(calendar.kegiatanAkademik, 'minggu tenang', 2);
  const uas = findByKeyword(calendar.kegiatanAkademik, 'akhir semester', 3);
  const antara = findByKeyword(calendar.kegiatanAkademik, 'antara', 4);
  const yudisium = findByKeyword(calendar.batasPelaporan, 'yudisium', 0);
  const neoFeeder = findByKeyword(calendar.batasPelaporan, 'feeder', 1);

  const filterLiburByMonth = (monthKeyword: string) =>
    calendar.hariLibur.filter((r) =>
      r.periode.toLowerCase().includes(monthKeyword.toLowerCase()),
    );

  const febEvents: CalendarMonthEvent[] = [];
  if (praKrs) {
    febEvents.push({
      tanggal: praKrs.periode,
      kegiatan: praKrs.kegiatan,
      jenis: 'akademik',
    });
  }
  if (praBayar) {
    febEvents.push({
      tanggal: praBayar.periode,
      kegiatan: praBayar.kegiatan,
      jenis: 'akademik',
    });
  }
  filterLiburByMonth('februari').forEach((row) =>
    febEvents.push({ tanggal: row.periode, kegiatan: row.kegiatan, jenis: 'libur' }),
  );

  const marEvents: CalendarMonthEvent[] = [];
  if (perkuliahan) {
    marEvents.push({
      tanggal: perkuliahan.periode,
      kegiatan: perkuliahan.kegiatan,
      jenis: 'akademik',
    });
  }
  filterLiburByMonth('maret').forEach((row) =>
    marEvents.push({ tanggal: row.periode, kegiatan: row.kegiatan, jenis: 'libur' }),
  );

  const aprEvents: CalendarMonthEvent[] = [];
  if (praKrs) {
    aprEvents.push({
      tanggal: praKrs.periode,
      kegiatan: 'Batas akhir Pengisian KRS & Pembayaran Biaya Pendidikan',
      jenis: 'batas',
    });
  }
  if (uts) {
    aprEvents.push({
      tanggal: uts.periode,
      kegiatan: uts.kegiatan,
      jenis: 'akademik',
    });
  }
  filterLiburByMonth('april').forEach((row) =>
    aprEvents.push({ tanggal: row.periode, kegiatan: row.kegiatan, jenis: 'libur' }),
  );

  const meiEvents: CalendarMonthEvent[] = filterLiburByMonth('mei').map((row) => ({
    tanggal: row.periode,
    kegiatan: row.kegiatan,
    jenis: 'libur' as const,
  }));

  const junEvents: CalendarMonthEvent[] = filterLiburByMonth('juni').map((row) => ({
    tanggal: row.periode,
    kegiatan: row.kegiatan,
    jenis: 'libur' as const,
  }));
  if (perkuliahan) {
    junEvents.push({
      tanggal: perkuliahan.periode,
      kegiatan: `Akhir masa ${perkuliahan.kegiatan}`,
      jenis: 'akademik',
    });
  }
  if (mingguTenang) {
    junEvents.push({
      tanggal: mingguTenang.periode,
      kegiatan: mingguTenang.kegiatan,
      jenis: 'akademik',
    });
  }
  if (uas) {
    junEvents.push({
      tanggal: uas.periode,
      kegiatan: uas.kegiatan,
      jenis: 'akademik',
    });
  }

  const julEvents: CalendarMonthEvent[] = [];
  if (uas) {
    julEvents.push({
      tanggal: uas.periode,
      kegiatan: `${uas.kegiatan} (hari terakhir)`,
      jenis: 'akademik',
    });
  }
  if (antara) {
    julEvents.push({
      tanggal: antara.periode,
      kegiatan: `${antara.kegiatan}${
        calendar.semesterAntara.rincian.length > 0
          ? ` — ${calendar.semesterAntara.rincian.join(' ')}`
          : ''
      }`,
      jenis: 'akademik',
    });
  }
  filterLiburByMonth('juli').forEach((row) =>
    julEvents.push({ tanggal: row.periode, kegiatan: row.kegiatan, jenis: 'libur' }),
  );

  const augEvents: CalendarMonthEvent[] = [];
  filterLiburByMonth('agustus').forEach((row) =>
    augEvents.push({ tanggal: row.periode, kegiatan: row.kegiatan, jenis: 'libur' }),
  );
  if (yudisium) {
    augEvents.push({
      tanggal: yudisium.periode,
      kegiatan: yudisium.kegiatan,
      jenis: 'batas',
    });
  }
  if (neoFeeder) {
    augEvents.push({
      tanggal: neoFeeder.periode,
      kegiatan: neoFeeder.kegiatan,
      jenis: 'batas',
    });
  }

  const extraEvents: CalendarMonthEvent[] = [];
  const knownIds = new Set(
    [
      praKrs?.id,
      praBayar?.id,
      perkuliahan?.id,
      uts?.id,
      mingguTenang?.id,
      uas?.id,
      antara?.id,
      yudisium?.id,
      neoFeeder?.id,
    ].filter(Boolean),
  );
  for (const row of [
    ...calendar.praSemester,
    ...calendar.kegiatanAkademik,
    ...calendar.batasPelaporan,
  ]) {
    if (!knownIds.has(row.id)) {
      extraEvents.push({
        tanggal: row.periode,
        kegiatan: row.kegiatan,
        jenis: row.bagian.startsWith('D.') ? 'batas' : 'akademik',
      });
    }
  }
  const knownMonths = ['februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus'];
  for (const row of calendar.hariLibur) {
    const lower = row.periode.toLowerCase();
    if (!knownMonths.some((m) => lower.includes(m))) {
      extraEvents.push({
        tanggal: row.periode,
        kegiatan: row.kegiatan,
        jenis: 'libur',
      });
    }
  }
  if (calendar.extraSections) {
    for (const sec of calendar.extraSections) {
      for (const row of sec.rows) {
        extraEvents.push({
          tanggal: row.periode,
          kegiatan: `${sec.title} — ${row.kegiatan}`,
          jenis: 'akademik',
        });
      }
    }
  }

  const groups: CalendarMonthGroup[] = [
    { id: '2027-02', bulan: 'Februari 2027', events: febEvents },
    { id: '2027-03', bulan: 'Maret 2027', events: marEvents },
    { id: '2027-04', bulan: 'April 2027', events: aprEvents },
    { id: '2027-05', bulan: 'Mei 2027', events: meiEvents },
    { id: '2027-06', bulan: 'Juni 2027', events: junEvents },
    { id: '2027-07', bulan: 'Juli 2027', events: julEvents },
    { id: '2027-08', bulan: 'Agustus 2027', events: augEvents },
  ].filter((g) => g.events.length > 0);

  if (extraEvents.length > 0) {
    groups.push({
      id: 'extra-events',
      bulan: 'Agenda Tambahan',
      events: extraEvents,
    });
  }

  return groups;
}
