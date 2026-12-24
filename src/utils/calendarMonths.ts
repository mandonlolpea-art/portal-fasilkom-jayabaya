// # Pembentuk ringkasan bulanan Kalender Akademik dari sumber dinamis database AcademicCalendarData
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
      jenis: 'akademik',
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
    [praKrs?.id, praBayar?.id, perkuliahan?.id, uts?.id, mingguTenang?.id, uas?.id, antara?.id, yudisium?.id, neoFeeder?.id].filter(
      Boolean,
    ),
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
