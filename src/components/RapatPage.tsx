// # File halaman Agenda Rapat (/rapat): tema Deep Sapphire, daftar jadwal & hasil rapat fakultas dengan paginasi otomatis
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, CheckCircle2, Search } from 'lucide-react';
import { MEETING_AGENDAS } from '../data/facultyData';
import type { MeetingAgenda, MeetingStatus } from '../types/faculty';
import { filterMeetingAgendas, paginateItems } from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import type { SiteLang } from '../utils/i18n';
import { PortalCardCircuitCorner, SiliconChipWatermark, TechCornerSheen } from './CircuitBackdrop';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ScrollReveal } from './ScrollReveal';
import { SquarePagination } from './SquarePagination';

type RapatFilter = 'Semua' | MeetingStatus;

const RAPAT_PER_PAGE = 6;

interface RapatPageProps {
  lang?: SiteLang;
  meetingAgendas?: MeetingAgenda[];
}

export function RapatPage({
  lang = 'id',
  meetingAgendas = MEETING_AGENDAS,
}: RapatPageProps) {
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<RapatFilter>('Semua');
  const [currentPage, setCurrentPage] = useState(1);
  const listSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, statusFilter]);

  const textsToTranslate = useMemo(
    () =>
      meetingAgendas.flatMap((item) => [
        item.judul,
        item.ringkas,
        item.tempat,
      ]),
    [meetingAgendas],
  );
  const tr = useAutoTranslator(lang, textsToTranslate);

  const filtered = useMemo(
    () =>
      filterMeetingAgendas(meetingAgendas, {
        query,
        status: statusFilter,
      }),
    [meetingAgendas, query, statusFilter],
  );

  const paged = useMemo(
    () => paginateItems(filtered, currentPage, RAPAT_PER_PAGE),
    [filtered, currentPage],
  );

  const handleReset = () => {
    setQuery('');
    setStatusFilter('Semua');
  };

  const statusLabel = (status: RapatFilter) => {
    if (!isEn) return status;
    if (status === 'Semua') return 'All';
    if (status === 'Direncanakan') return 'Scheduled';
    return 'Completed';
  };

  return (
    <div className="editorial-grid-bg min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Header Tata Kelola Rapat dengan Foto Gedung Akademik */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-akademik-jayabaya.jpg"
          objectPositionClass="object-[center_42%]"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[104px] sm:pt-[114px] lg:pt-[144px] pb-14 sm:pb-16 animate-fade-up flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFE2B5]">
              {isEn ? 'Academic Governance' : 'Tata Kelola Akademik'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold hero-gradient-text">
              {isEn
                ? 'Faculty Meeting Schedule & Agenda'
                : 'Agenda & Jadwal Rapat Fakultas'}
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-soft)]/90 leading-relaxed">
              {isEn
                ? 'Official schedule of faculty leadership meetings, thesis committee reviews, and quality assurance evaluations at the Faculty of Computer Science.'
                : 'Informasi agenda rapat pimpinan, komisi tugas akhir, serta evaluasi penjaminan mutu di lingkungan Fakultas Ilmu Komputer.'}
            </p>
          </div>
          <p className="font-mono text-xs sm:text-sm text-[#FFE2B5] tabular-nums shrink-0">
            <strong className="text-white">{meetingAgendas.length}</strong>{' '}
            {isEn ? 'recorded agendas' : 'agenda tercatat'}
          </p>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <SiliconChipWatermark />
        <div
          ref={listSectionRef}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
        >
          <ScrollReveal>
            <div className="bento-surface rounded-2xl p-4 sm:p-5 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label={
                  isEn
                    ? 'Filter meeting agenda status'
                    : 'Filter status agenda rapat'
                }
                className="flex flex-wrap items-center gap-1.5"
              >
                {(['Semua', 'Direncanakan', 'Terlaksana'] as const).map(
                  (status) => {
                    const isSelected = statusFilter === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setStatusFilter(status)}
                        className={`relative px-3.5 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          isSelected
                            ? 'text-[var(--color-ink)] font-bold'
                            : 'bg-white text-slate-700 border border-[#1e56d9]/18 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="rapat-status-pill"
                            transition={{
                              type: 'spring',
                              stiffness: 460,
                              damping: 36,
                            }}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full bg-[var(--color-accent)] shadow-sm"
                          />
                        )}
                        <span className="relative z-10">
                          {statusLabel(status)}
                        </span>
                      </button>
                    );
                  },
                )}
              </div>

              <div className="relative w-full lg:w-80">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={isEn ? 'Search meeting agenda' : 'Cari agenda rapat'}
                  placeholder={
                    isEn
                      ? 'Search meeting title, room, or chair...'
                      : 'Cari judul rapat, ruang, atau pemimpin...'
                  }
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-full border border-[#1e56d9]/20 bg-white text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[var(--color-primary)] outline-none"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="bento-surface relative overflow-hidden rounded-[1.5rem] p-12 text-center space-y-4">
                <TechCornerSheen tone="light" />
                <p className="relative z-10 text-base font-semibold text-slate-700">
                  {isEn
                    ? 'No meeting agendas match your search.'
                    : 'Tidak ada agenda rapat yang cocok dengan pencarian Anda.'}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="relative z-10 btn-pill-cta px-5 py-2.5 text-xs font-bold cursor-pointer"
                >
                  {isEn ? 'Reset Filter' : 'Reset Filter'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {paged.pageItems.map((item) => (
                  <article
                    key={item.id}
                    className="bento-surface hover-lift-card ledger-row-accent rounded-[1.5rem] relative overflow-hidden p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 group"
                  >
                    <TechCornerSheen tone="light" />
                    <PortalCardCircuitCorner tone="light" />
                    <div className="relative z-10 flex items-start gap-4 sm:gap-5">
                      <div className="w-16 shrink-0 text-center py-2.5 px-2 bg-mesh-sapphire border border-[#60a5fa]/35 text-white rounded-xl shadow-sm">
                        <div className="font-mono text-xl font-bold leading-none tabular-nums">
                          {item.hari}
                        </div>
                        <div className="text-[11px] uppercase tracking-wider text-[#FFE2B5] mt-1">
                          {item.bulan} {item.tahun}
                        </div>
                      </div>

                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono tabular-nums text-[var(--color-primary)] font-semibold">
                            {item.waktu}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{tr(item.tempat)}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {isEn ? 'Chair' : 'Pimpinan'}: {item.pemimpin}
                          </span>
                        </div>
                        <h2 className="font-display text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-primary)] transition-colors">
                          {tr(item.judul)}
                        </h2>
                        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                          {tr(item.ringkas)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`relative z-10 inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-center ${
                        item.status === 'Terlaksana'
                          ? 'text-emerald-700'
                          : 'text-[#C26100]'
                      }`}
                    >
                      {item.status === 'Terlaksana' ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Calendar className="w-4 h-4" aria-hidden="true" />
                      )}
                      {statusLabel(item.status)}
                    </span>
                  </article>
                ))}

                <SquarePagination
                  currentPage={paged.safePage}
                  totalPages={paged.totalPages}
                  lang={lang}
                  totalItems={filtered.length}
                  itemLabel={isEn ? 'agendas' : 'agenda'}
                  ariaLabel={
                    isEn ? 'Meeting agendas pagination' : 'Halaman agenda rapat'
                  }
                  onChange={(nextPage) => {
                    setCurrentPage(nextPage);
                    listSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }}
                />
              </div>
            )}
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
