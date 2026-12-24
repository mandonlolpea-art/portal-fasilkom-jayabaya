// # Halaman Kalender Akademik (/kalender-akademik) — tata letak dokumen ringkas, fokus unduh PDF ramah HP + penghitung unduhan
import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Download,
  List,
  Loader2,
  Printer,
  Search,
} from 'lucide-react';
import { ACADEMIC_CALENDAR } from '../data/facultyData';
import type { AcademicCalendarData } from '../types/faculty';
import { useAutoTranslator } from '../utils/autoTranslate';
import { downloadAcademicCalendarPdf } from '../utils/calendarExport';
import { getAcademicCalendarMonths } from '../utils/calendarMonths';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { recordCalendarPdfDownload } from '../utils/portalApi';
import {
  PortalCardCircuitCorner,
  SiliconChipWatermark,
  TechCornerSheen,
} from './CircuitBackdrop';
import { PageHeaderBackdrop } from './PageHeaderBanner';

type CalendarTab = 'semua' | 'akademik' | 'libur';
type ViewMode = 'daftar' | 'kalender';

interface KalenderAkademikPageProps {
  lang?: SiteLang;
  academicCalendar?: AcademicCalendarData;
  downloadCount?: number;
  onDownloadCountChange?: (nextCount: number) => void;
}

export function KalenderAkademikPage({
  lang = 'id',
  academicCalendar = ACADEMIC_CALENDAR,
  downloadCount = 0,
  onDownloadCountChange,
}: KalenderAkademikPageProps) {
  const t = getTranslation(lang);
  const isEn = lang === 'en';
  const [viewMode, setViewMode] = useState<ViewMode>('daftar');
  const [activeTab, setActiveTab] = useState<CalendarTab>('semua');
  const [query, setQuery] = useState('');
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [localDownloadCount, setLocalDownloadCount] = useState(downloadCount);

  useEffect(() => {
    setLocalDownloadCount(downloadCount);
  }, [downloadCount]);

  const q = query.trim().toLowerCase();

  const filteredPra = useMemo(
    () =>
      academicCalendar.praSemester.filter(
        (r) =>
          !q ||
          `${r.kegiatan} ${r.periode} ${r.bagian}`.toLowerCase().includes(q),
      ),
    [academicCalendar.praSemester, q],
  );

  const filteredKegiatan = useMemo(
    () =>
      academicCalendar.kegiatanAkademik.filter(
        (r) =>
          !q ||
          `${r.kegiatan} ${r.periode} ${r.bagian}`.toLowerCase().includes(q),
      ),
    [academicCalendar.kegiatanAkademik, q],
  );

  const filteredAntara = useMemo(
    () =>
      academicCalendar.semesterAntara.rincian.filter(
        (item) =>
          !q ||
          `${item} semester antara ${academicCalendar.semesterAntara.periode}`
            .toLowerCase()
            .includes(q),
      ),
    [academicCalendar.semesterAntara, q],
  );

  const filteredPelaporan = useMemo(
    () =>
      academicCalendar.batasPelaporan.filter(
        (r) =>
          !q ||
          `${r.kegiatan} ${r.periode} ${r.bagian}`.toLowerCase().includes(q),
      ),
    [academicCalendar.batasPelaporan, q],
  );

  const filteredLibur = useMemo(
    () =>
      academicCalendar.hariLibur.filter(
        (r) =>
          !q ||
          `${r.kegiatan} ${r.periode} ${r.bagian}`.toLowerCase().includes(q),
      ),
    [academicCalendar.hariLibur, q],
  );

  const filteredExtraSections = useMemo(
    () =>
      (academicCalendar.extraSections ?? [])
        .map((sec) => ({
          title: sec.title,
          rows: sec.rows.filter(
            (r) =>
              !q ||
              `${r.kegiatan} ${r.periode} ${r.bagian} ${sec.title}`
                .toLowerCase()
                .includes(q),
          ),
        }))
        .filter((sec) => sec.rows.length > 0),
    [academicCalendar.extraSections, q],
  );

  const monthGroups = useMemo(
    () => getAcademicCalendarMonths(academicCalendar),
    [academicCalendar],
  );

  // # Kumpulkan teks kalender dinamis untuk terjemahan otomatis saat mode Bahasa Inggris aktif
  const autoTexts = useMemo(() => {
    const baseRows = [
      ...academicCalendar.praSemester,
      ...academicCalendar.kegiatanAkademik,
      ...academicCalendar.batasPelaporan,
      ...academicCalendar.hariLibur,
    ];
    const extra = academicCalendar.extraSections ?? [];
    return [
      academicCalendar.judul,
      academicCalendar.subtitle,
      academicCalendar.intro,
      academicCalendar.catatanPenutup,
      academicCalendar.penetapan,
      academicCalendar.semesterAntara.periode,
      ...academicCalendar.semesterAntara.rincian,
      ...baseRows.flatMap((r) => [r.kegiatan, r.periode, r.bagian]),
      ...extra.flatMap((s) => [
        s.title,
        ...s.rows.flatMap((r) => [r.kegiatan, r.periode, r.bagian]),
      ]),
      ...monthGroups.flatMap((g) => [
        g.bulan,
        ...g.events.flatMap((ev) => [ev.tanggal, ev.kegiatan]),
      ]),
    ];
  }, [academicCalendar, monthGroups]);
  const tr = useAutoTranslator(lang, autoTexts);

  const showAkademik = activeTab === 'semua' || activeTab === 'akademik';
  const showLibur = activeTab === 'semua' || activeTab === 'libur';

  const hasAnyResult =
    (showAkademik &&
      (filteredPra.length > 0 ||
        filteredKegiatan.length > 0 ||
        filteredAntara.length > 0 ||
        filteredPelaporan.length > 0 ||
        filteredExtraSections.length > 0)) ||
    (showLibur && filteredLibur.length > 0);

  // # Unduh file PDF ramah HP & tambah hitungan unduhan di database PostgreSQL
  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadAcademicCalendarPdf(academicCalendar, lang);
      try {
        const res = await recordCalendarPdfDownload();
        setLocalDownloadCount(res.count);
        onDownloadCountChange?.(res.count);
      } catch {
        // Jika pencatatan gagal karena jaringan lokal, tetap biarkan file PDF berhasil terunduh
      }
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div className="bg-white-silicon min-h-[calc(100vh-4rem)] pb-16 print:pb-0 text-[var(--color-ink)] relative overflow-hidden print:overflow-visible">
      <div
        className="bg-grid-silicon absolute inset-0 pointer-events-none print:hidden"
        aria-hidden="true"
      />
      <div className="print:hidden pointer-events-none" aria-hidden="true">
        <SiliconChipWatermark />
      </div>

      {/* Header dengan Foto Gedung Akademik (disembunyikan saat cetak agar tidak menutupi dokumen) */}
      <section className="print:hidden relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-akademik-jayabaya.jpg"
          objectPositionClass="object-[center_38%]"
          variant="centered"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-[104px] sm:pt-[114px] lg:pt-[144px] pb-20 text-center space-y-3 animate-fade-up">
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#FFE2B5]">
            {t.calendar.eyebrow}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold hero-gradient-text">
            {tr(academicCalendar.judul)}
          </h1>
        </div>
      </section>

      {/* Lembar Dokumen Resmi */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 print:mt-0 print:max-w-none print:px-0">
        <div className="bento-surface relative overflow-hidden p-5 sm:p-8 lg:p-10 print:border-0 print:shadow-none print:rounded-none print:p-0 print:bg-white">
          <div className="print:hidden pointer-events-none" aria-hidden="true">
            <TechCornerSheen tone="light" variant="featured" />
            <PortalCardCircuitCorner tone="light" />
          </div>

          {/* # Baris Kontrol Atas: Unduh PDF Ramah HP + Penghitung Unduhan + Mode Tampilan */}
          <div className="print:hidden relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isDownloadingPdf}
                onClick={handleDownloadPdf}
                className="btn-lift inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] disabled:opacity-70 rounded-full cursor-pointer transition-colors shadow-2xs"
              >
                {isDownloadingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {isDownloadingPdf
                    ? lang === 'en'
                      ? 'Preparing PDF...'
                      : 'Menyiapkan PDF...'
                    : lang === 'en'
                      ? 'Download Calendar (PDF)'
                      : 'Unduh Kalender (PDF)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="btn-lift inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white/90 border border-[var(--color-primary-dark)]/18 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] rounded-full cursor-pointer transition-colors"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Print' : 'Cetak'}</span>
              </button>

              <span className="text-xs text-slate-600 tabular-nums">
                {lang === 'en'
                  ? `Downloaded ${localDownloadCount} ${localDownloadCount === 1 ? 'time' : 'times'}`
                  : `Diunduh ${localDownloadCount} kali`}
              </span>
            </div>

            <div
              role="group"
              aria-label={isEn ? 'Calendar view mode' : 'Mode tampilan kalender'}
              className="inline-flex rounded-full overflow-hidden border border-[var(--color-primary)] bg-white/90 p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'daftar'}
                onClick={() => setViewMode('daftar')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full cursor-pointer transition-colors ${
                  viewMode === 'daftar'
                    ? 'bg-[var(--color-primary)] text-white shadow-xs'
                    : 'bg-transparent text-[var(--color-primary)] hover:bg-[var(--color-soft)]'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.calendar.viewList}</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'kalender'}
                onClick={() => setViewMode('kalender')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full cursor-pointer transition-colors ${
                  viewMode === 'kalender'
                    ? 'bg-[var(--color-primary)] text-white shadow-xs'
                    : 'bg-transparent text-[var(--color-primary)] hover:bg-[var(--color-soft)]'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.calendar.viewCalendar}</span>
              </button>
            </div>
          </div>

          {/* # Judul Resmi Terpusat di Lembar Dokumen */}
          <header className="relative z-10 text-center max-w-2xl mx-auto pt-4 print:pt-0 pb-6">
            <h2 className="font-display text-lg sm:text-xl font-semibold tracking-wide text-[var(--color-primary-dark)] uppercase leading-snug">
              {t.calendar.docTitleTop}
              <br />
              {t.calendar.docTitleUniv}
              <br />
              {academicCalendar.subtitle &&
              academicCalendar.subtitle.trim().toLowerCase() !== 'universitas jayabaya'
                ? tr(academicCalendar.subtitle)
                : t.calendar.docTitleTerm}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              {tr(academicCalendar.intro)}
            </p>
          </header>

          <hr className="border-[var(--color-primary-dark)]/12" />

          {viewMode === 'daftar' ? (
            <>
              {/* # Bilah Filter & Cari Ringan di Dalam Dokumen */}
              <div className="print:hidden relative z-10 py-4 border-b border-[var(--color-primary-dark)]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label={t.calendar.filterAria}
                  className="flex flex-wrap items-center gap-4 text-xs sm:text-sm"
                >
                  {(
                    [
                      ['semua', t.calendar.tabAll],
                      ['akademik', t.calendar.tabAcademic],
                      ['libur', t.calendar.tabHolidays],
                    ] as const
                  ).map(([tabKey, label]) => (
                    <button
                      key={tabKey}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tabKey}
                      onClick={() => setActiveTab(tabKey)}
                      className={`pb-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === tabKey
                          ? 'border-[var(--color-accent)] text-[var(--color-primary-dark)] font-bold'
                          : 'border-transparent text-slate-600 hover:text-slate-900 font-medium'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-72">
                  <Search
                    className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label={t.calendar.searchPlaceholder}
                    placeholder={t.calendar.searchPlaceholder}
                    className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm rounded-full border border-[var(--color-primary-dark)]/20 bg-white/85 text-[var(--color-ink)] focus:border-[var(--color-primary)] outline-none"
                  />
                </div>
              </div>

              {!hasAnyResult ? (
                <div className="py-12 text-center space-y-3">
                  <p className="text-sm font-medium text-slate-700">
                    {t.calendar.emptyText}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveTab('semua');
                    }}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] rounded cursor-pointer"
                  >
                    {t.calendar.resetBtn}
                  </button>
                </div>
              ) : (
                <div className="relative z-10 space-y-8 pt-6">
                  {showAkademik && (
                    <>
                      {/* # A. Pra Semester */}
                      {filteredPra.length > 0 && (
                        <div>
                          <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-primary-dark)]">
                            {isEn ? 'A. Pre-Semester' : 'A. Pra Semester'}
                          </h3>
                          <p className="text-xs sm:text-sm font-semibold text-slate-600 mb-2">
                            {tr(academicCalendar.subtitle)}
                          </p>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse border-t border-[var(--color-primary-dark)]/14 text-xs sm:text-sm">
                              <thead>
                                <tr className="border-b border-[var(--color-primary-dark)]/12 bg-[#e4edfc]/80">
                                  <th
                                    scope="col"
                                    className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-7/12"
                                  >
                                    {t.calendar.colActivity}
                                  </th>
                                  <th
                                    scope="col"
                                    className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-5/12"
                                  >
                                    {t.calendar.colDate}
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredPra.map((row) => (
                                  <tr
                                    key={row.id}
                                    className="border-b border-[var(--color-primary-dark)]/10 hover:bg-white/60"
                                  >
                                    <td className="py-2.5 pl-6 sm:pl-10 pr-3 text-slate-800">
                                      <span
                                        className="text-[var(--color-primary)] font-bold mr-2.5"
                                        aria-hidden="true"
                                      >
                                        •
                                      </span>
                                      <span>{tr(row.kegiatan)}</span>
                                    </td>
                                    <td className="py-2.5 px-3 text-slate-700 font-medium tabular-nums">
                                      {tr(row.periode)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* # B. Kegiatan Akademik */}
                      {filteredKegiatan.length > 0 && (
                        <div>
                          <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-primary-dark)]">
                            {isEn ? 'B. Academic Activities' : 'B. Kegiatan Akademik'}
                          </h3>
                          <p className="text-xs sm:text-sm font-semibold text-slate-600 mb-2">
                            {isEn
                              ? 'Lectures, Examinations, and Interim Semester'
                              : 'Perkuliahan, Ujian, dan Semester Antara'}
                          </p>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse border-t border-[var(--color-primary-dark)]/14 text-xs sm:text-sm">
                              <thead>
                                <tr className="border-b border-[var(--color-primary-dark)]/12 bg-[#e4edfc]/80">
                                  <th
                                    scope="col"
                                    className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-7/12"
                                  >
                                    {t.calendar.colActivity}
                                  </th>
                                  <th
                                    scope="col"
                                    className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-5/12"
                                  >
                                    {t.calendar.colDate}
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredKegiatan.map((row) => (
                                  <tr
                                    key={row.id}
                                    className="border-b border-[var(--color-primary-dark)]/10 hover:bg-white/60"
                                  >
                                    <td className="py-2.5 pl-6 sm:pl-10 pr-3 text-slate-800">
                                      <span
                                        className="text-[var(--color-primary)] font-bold mr-2.5"
                                        aria-hidden="true"
                                      >
                                        •
                                      </span>
                                      <span>{tr(row.kegiatan)}</span>
                                    </td>
                                    <td className="py-2.5 px-3 text-slate-700 font-medium tabular-nums">
                                      {tr(row.periode)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* # C. Semester Antara */}
                      {filteredAntara.length > 0 && (
                        <div>
                          <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-primary-dark)]">
                            {isEn ? 'C. Interim Semester' : 'C. Semester Antara'}
                          </h3>
                          <p className="text-xs sm:text-sm font-semibold text-slate-600 mb-2 tabular-nums">
                            {isEn ? 'Period' : 'Periode'} {tr(academicCalendar.semesterAntara.periode)}
                          </p>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse border-t border-[var(--color-primary-dark)]/14 text-xs sm:text-sm">
                              <thead>
                                <tr className="border-b border-[var(--color-primary-dark)]/12 bg-[#e4edfc]/80">
                                  <th
                                    scope="col"
                                    className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-7/12"
                                  >
                                    {isEn
                                      ? 'Interim Semester Activity Details'
                                      : 'Rincian Kegiatan Semester Antara'}
                                  </th>
                                  <th
                                    scope="col"
                                    className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-5/12"
                                  >
                                    {t.calendar.colDate}
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredAntara.map((point) => (
                                  <tr
                                    key={point}
                                    className="border-b border-[var(--color-primary-dark)]/10 hover:bg-white/60"
                                  >
                                    <td className="py-2.5 pl-6 sm:pl-10 pr-3 text-slate-800">
                                      <span
                                        className="text-[var(--color-primary)] font-bold mr-2.5"
                                        aria-hidden="true"
                                      >
                                        •
                                      </span>
                                      <span>{tr(point)}</span>
                                    </td>
                                    <td className="py-2.5 px-3 text-slate-700 font-medium tabular-nums">
                                      {tr(academicCalendar.semesterAntara.periode)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* # D. Batas Akhir Pelaporan Akademik */}
                      {filteredPelaporan.length > 0 && (
                        <div>
                          <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-primary-dark)]">
                            {isEn
                              ? 'D. Academic Reporting Deadlines'
                              : 'D. Batas Akhir Pelaporan Akademik'}
                          </h3>
                          <p className="text-xs sm:text-sm font-semibold text-slate-600 mb-2">
                            {isEn
                              ? 'Graduation Clearance and Neo Feeder Reporting'
                              : 'Yudisium dan Pelaporan Neo Feeder'}
                          </p>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse border-t border-[var(--color-primary-dark)]/14 text-xs sm:text-sm">
                              <thead>
                                <tr className="border-b border-[var(--color-primary-dark)]/12 bg-[#e4edfc]/80">
                                  <th
                                    scope="col"
                                    className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-7/12"
                                  >
                                    {t.calendar.colActivity}
                                  </th>
                                  <th
                                    scope="col"
                                    className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-5/12"
                                  >
                                    {t.calendar.colDeadline}
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredPelaporan.map((row) => (
                                  <tr
                                    key={row.id}
                                    className="border-b border-[var(--color-primary-dark)]/10 hover:bg-white/60"
                                  >
                                    <td className="py-2.5 pl-6 sm:pl-10 pr-3 text-slate-800">
                                      <span
                                        className="text-[#C26100] font-bold mr-2.5"
                                        aria-hidden="true"
                                      >
                                        •
                                      </span>
                                      <span>{tr(row.kegiatan)}</span>
                                    </td>
                                    <td className="py-2.5 px-3 text-[#C26100] font-semibold tabular-nums">
                                      {tr(row.periode)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* # Kelompok Kustom yang Ditulis Sendiri oleh Admin */}
                      {filteredExtraSections.map((section) => (
                        <div key={section.title}>
                          <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-primary-dark)] mb-2">
                            {tr(section.title)}
                          </h3>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse border-t border-[var(--color-primary-dark)]/14 text-xs sm:text-sm">
                              <thead>
                                <tr className="border-b border-[var(--color-primary-dark)]/12 bg-[#e4edfc]/80">
                                  <th
                                    scope="col"
                                    className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-7/12"
                                  >
                                    {t.calendar.colActivity}
                                  </th>
                                  <th
                                    scope="col"
                                    className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-5/12"
                                  >
                                    {t.calendar.colDate}
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {section.rows.map((row) => (
                                  <tr
                                    key={row.id}
                                    className="border-b border-[var(--color-primary-dark)]/10 hover:bg-white/60"
                                  >
                                    <td className="py-2.5 pl-6 sm:pl-10 pr-3 text-slate-800">
                                      <span
                                        className="text-[var(--color-primary)] font-bold mr-2.5"
                                        aria-hidden="true"
                                      >
                                        •
                                      </span>
                                      <span>{tr(row.kegiatan)}</span>
                                    </td>
                                    <td className="py-2.5 px-3 text-slate-700 font-medium tabular-nums">
                                      {tr(row.periode)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </>
                  )}

                  {/* # E. Hari Libur dan Cuti Bersama */}
                  {showLibur && filteredLibur.length > 0 && (
                    <div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-primary-dark)]">
                        {isEn
                          ? 'E. National Holidays and Joint Leave'
                          : 'E. Hari Libur dan Cuti Bersama'}
                      </h3>
                      <p className="text-xs sm:text-sm font-semibold text-slate-600 mb-2">
                        {isEn
                          ? 'National Calendar & Joint Leave'
                          : 'Kalender Nasional & Cuti Bersama'}
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse border-t border-[var(--color-primary-dark)]/14 text-xs sm:text-sm">
                          <thead>
                            <tr className="border-b border-[var(--color-primary-dark)]/12 bg-[#e4edfc]/80">
                              <th
                                scope="col"
                                className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-7/12"
                              >
                                {t.calendar.colHolidayNote}
                              </th>
                              <th
                                scope="col"
                                className="py-2 px-3 font-semibold uppercase tracking-wide text-slate-700 text-xs w-5/12"
                              >
                                {t.calendar.colDate}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredLibur.map((row) => (
                              <tr
                                key={row.id}
                                className="border-b border-[var(--color-primary-dark)]/10 hover:bg-white/60"
                              >
                                <td className="py-2.5 pl-6 sm:pl-10 pr-3 text-slate-800">
                                  <span
                                    className="text-[var(--color-primary)] font-bold mr-2.5"
                                    aria-hidden="true"
                                  >
                                    •
                                  </span>
                                  <span>{tr(row.kegiatan)}</span>
                                </td>
                                <td className="py-2.5 px-3 text-slate-700 font-medium tabular-nums">
                                  {tr(row.periode)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            /* # Mode Tampilan Kalender (Ringkasan Bulanan) */
            <div className="relative z-10 pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {monthGroups.map((group) => (
                <div
                  key={group.id}
                  className="border border-[var(--color-primary-dark)]/14 rounded-2xl overflow-hidden bg-white/85 flex flex-col shadow-2xs"
                >
                  <div className="px-4 py-3 bg-[#e4edfc]/85 border-b border-[var(--color-primary-dark)]/12 flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-[var(--color-primary-dark)]">
                      {tr(group.bulan)}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {group.events.length} {isEn ? (group.events.length === 1 ? 'event' : 'events') : 'agenda'}
                    </span>
                  </div>
                  <ul className="divide-y divide-[var(--color-primary-dark)]/10 text-xs flex-1">
                    {group.events.map((ev, idx) => (
                      <li
                        key={`${group.id}-${idx}`}
                        className="px-4 py-2.5 space-y-0.5"
                      >
                        <p
                          className={`font-mono font-semibold tabular-nums ${
                            ev.jenis === 'batas'
                              ? 'text-[#C26100]'
                              : ev.jenis === 'libur'
                                ? 'text-[var(--color-primary-dark)]'
                                : 'text-[var(--color-primary)]'
                          }`}
                        >
                          {tr(ev.tanggal)}
                        </p>
                        <p className="text-slate-700 leading-snug">
                          {tr(ev.kegiatan)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* # Catatan Penutup Resmi di Bagian Bawah Dokumen */}
          <footer className="relative z-10 border-t border-[var(--color-primary-dark)]/12 mt-10 pt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-xs text-slate-600">
            <div className="space-y-1 max-w-2xl">
              <p className="leading-relaxed">
                *) {tr(academicCalendar.catatanPenutup)}
              </p>
              <p className="font-semibold text-[var(--color-primary-dark)]">
                {tr(academicCalendar.penetapan)}
              </p>
            </div>
            <p className="text-slate-500 sm:text-right shrink-0">
              {isEn ? 'Source:' : 'Sumber:'}{' '}
              <span className="text-[var(--color-primary)] font-medium">
                {t.calendar.sourceLabel}
              </span>
            </p>
          </footer>
        </div>
      </section>
    </div>
  );
}
