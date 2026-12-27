// # File halaman Program Kerja (/proker): desain baris horizontal ledger dengan paginasi otomatis (« 1 2 3 ») & modal detail
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { WORK_PROGRAMS } from '../data/facultyData';
import type { WorkProgram, WorkProgramStatus } from '../types/faculty';
import { filterWorkPrograms, paginateItems } from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { SiliconChipWatermark, TechCornerSheen } from './CircuitBackdrop';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';
import { SquarePagination } from './SquarePagination';

type WorkFilter = 'Semua' | WorkProgramStatus;

const PROKER_PER_PAGE = 6;

interface ProkerPageProps {
  lang?: SiteLang;
  workPrograms?: WorkProgram[];
}

export function ProkerPage({
  lang = 'id',
  workPrograms = WORK_PROGRAMS,
}: ProkerPageProps) {
  const t = getTranslation(lang);
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<WorkFilter>('Semua');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProker, setSelectedProker] = useState<WorkProgram | null>(
    null,
  );
  const listSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, statusFilter]);

  useEffect(() => {
    if (!selectedProker) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProker(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProker]);

  const counts = useMemo(
    () => ({
      running: workPrograms.filter((p) => p.status === 'Berjalan').length,
      planned: workPrograms.filter((p) => p.status === 'Direncanakan').length,
      done: workPrograms.filter((p) => p.status === 'Terlaksana').length,
    }),
    [workPrograms],
  );

  const filtered = useMemo(
    () =>
      filterWorkPrograms(workPrograms, {
        query,
        status: statusFilter,
      }),
    [workPrograms, query, statusFilter],
  );

  const paged = useMemo(
    () => paginateItems(filtered, currentPage, PROKER_PER_PAGE),
    [filtered, currentPage],
  );

  const textsToTranslate = useMemo(
    () =>
      workPrograms.flatMap((p) => [
        p.judul,
        p.bidang,
        p.ringkasan,
        p.targetPeserta,
      ]),
    [workPrograms],
  );
  const tr = useAutoTranslator(lang, textsToTranslate);

  const handleReset = () => {
    setQuery('');
    setStatusFilter('Semua');
  };

  return (
    <div className="editorial-grid-bg min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Header Program Kerja dengan Foto Gedung Rektorat */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-rektorat-jayabaya.jpg"
          objectPositionClass="object-[center_38%]"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[104px] sm:pt-[114px] lg:pt-[144px] pb-14 sm:pb-16 animate-fade-up grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFE2B5]">
              {t.proker.eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold hero-gradient-text">
              {t.proker.title}
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-soft)]/90 leading-relaxed max-w-2xl">
              {t.proker.desc}
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3">
            <div className="tech-glass-card relative overflow-hidden rounded-2xl p-4">
              <TechCornerSheen tone="dark" />
              <p className="relative z-10 font-mono text-2xl sm:text-3xl font-bold text-[var(--color-accent)] tabular-nums">
                {counts.running}
              </p>
              <p className="relative z-10 text-xs text-[var(--color-soft)] mt-1">
                {t.proker.statRunning}
              </p>
            </div>
            <div className="tech-glass-card relative overflow-hidden rounded-2xl p-4">
              <TechCornerSheen tone="dark" />
              <p className="relative z-10 font-mono text-2xl sm:text-3xl font-bold text-[#93c5fd] tabular-nums">
                {counts.planned}
              </p>
              <p className="relative z-10 text-xs text-[var(--color-soft)] mt-1">
                {t.proker.statPlanned}
              </p>
            </div>
            <div className="tech-glass-card relative overflow-hidden rounded-2xl p-4">
              <TechCornerSheen tone="dark" />
              <p className="relative z-10 font-mono text-2xl sm:text-3xl font-bold text-[var(--color-soft)] tabular-nums">
                {counts.done}
              </p>
              <p className="relative z-10 text-xs text-[var(--color-soft)] mt-1">
                {t.proker.statDone}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <SiliconChipWatermark />
        <div
          ref={listSectionRef}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
        >
          <ScrollReveal>
            {/* Bar Filter Status & Pencarian */}
            <div className="bento-surface rounded-2xl p-4 sm:p-5 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label={t.proker.title}
                className="flex flex-wrap items-center gap-1.5"
              >
                {(
                  ['Semua', 'Berjalan', 'Direncanakan', 'Terlaksana'] as const
                ).map((status) => {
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
                          layoutId="proker-status-pill"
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
                        {t.proker.statusLabels[status]}
                      </span>
                    </button>
                  );
                })}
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
                  aria-label={t.proker.searchAria}
                  placeholder={t.proker.searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-full border border-[#1e56d9]/20 bg-white text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[var(--color-primary)] outline-none"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="bento-surface relative overflow-hidden rounded-[1.5rem] p-12 text-center space-y-4">
                <TechCornerSheen tone="light" />
                <p className="relative z-10 text-base font-semibold text-slate-700">
                  {t.proker.emptyText}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="relative z-10 btn-pill-cta px-5 py-2.5 text-xs font-bold cursor-pointer"
                >
                  {t.proker.resetBtn}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Daftar Baris Editorial Terang dengan Paginasi Otomatis */}
                <div className="bento-surface relative rounded-[1.75rem] overflow-hidden divide-y divide-slate-200/80 group">
                  <TechCornerSheen tone="light" variant="featured" />
                  {paged.pageItems.map((proker, idx) => {
                    const rowNum = String(
                      (paged.safePage - 1) * PROKER_PER_PAGE + idx + 1,
                    ).padStart(2, '0');
                    return (
                      <button
                        key={proker.id}
                        type="button"
                        onClick={() => setSelectedProker(proker)}
                        className="ledger-row-accent relative z-10 w-full py-6 px-5 sm:px-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center text-left hover:bg-[var(--color-soft)]/70 transition-colors cursor-pointer group/row focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                      >
                        {/* Thumbnail Dokumentasi Ringkas */}
                        <div className="hidden sm:block lg:col-span-2">
                          <div className="aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                            <ResilientImage
                              src={proker.foto}
                              alt={proker.judul}
                              className="w-full h-full object-cover group-hover/row:scale-[1.05] transition-transform duration-300"
                              fallbackTitle={proker.judul}
                            />
                          </div>
                        </div>

                        {/* Ringkasan Utama & Judul */}
                        <div className="lg:col-span-7 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono text-[11px] font-bold text-[var(--color-primary)] tabular-nums">
                              {rowNum}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[var(--color-primary)]">
                              {tr(proker.bidang)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{proker.tanggal}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`font-semibold ${
                                proker.status === 'Terlaksana'
                                  ? 'text-emerald-700'
                                  : proker.status === 'Berjalan'
                                    ? 'text-[#C26100]'
                                    : 'text-[var(--color-primary)]'
                              }`}
                            >
                              {t.proker.statusLabels[proker.status]}
                            </span>
                          </div>

                          <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--color-ink)] group-hover/row:text-[var(--color-primary)] leading-snug transition-colors">
                            {tr(proker.judul)}
                          </h2>
                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 max-w-2xl">
                            {tr(proker.ringkasan)}
                          </p>
                        </div>

                        {/* Pelaksana Ringkas & Penanda Klik Halus */}
                        <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-4 pt-1 lg:pt-0">
                          <div className="text-left lg:text-right min-w-0">
                            <p className="text-[11px] font-semibold text-slate-500">
                              {t.proker.pjLabel}
                            </p>
                            <p className="text-xs font-semibold text-[var(--color-ink)] mt-0.5 line-clamp-1">
                              {proker.penanggungJawab}
                            </p>
                          </div>
                          <ArrowUpRight
                            className="w-4 h-4 text-slate-400 group-hover/row:text-[var(--color-primary)] group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <SquarePagination
                  currentPage={paged.safePage}
                  totalPages={paged.totalPages}
                  lang={lang}
                  totalItems={filtered.length}
                  itemLabel={isEn ? 'programs' : 'program kerja'}
                  ariaLabel={
                    isEn ? 'Work programs pagination' : 'Halaman program kerja'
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

      <AnimatePresence>
        {selectedProker && (
          <motion.div
            key="proker-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="proker-page-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071436]/65 backdrop-blur-xs"
            onClick={() => setSelectedProker(null)}
          >
            <motion.div
              key="proker-modal-panel"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white text-[var(--color-ink)] rounded-2xl border border-slate-200 max-w-4xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="md:col-span-5 bg-slate-100 relative min-h-[210px] md:min-h-[340px] border-b md:border-b-0 md:border-r border-slate-200">
                <ResilientImage
                  src={selectedProker.foto}
                  alt={selectedProker.judul}
                  className="w-full h-full object-cover"
                  fallbackTitle={selectedProker.judul}
                />
              </div>
              <div className="md:col-span-7 bg-white p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-y-auto">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-1">
                      <span className="font-semibold text-[var(--color-primary)]">
                        {tr(selectedProker.bidang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {selectedProker.tanggal}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          selectedProker.status === 'Terlaksana'
                            ? 'text-emerald-700'
                            : selectedProker.status === 'Berjalan'
                              ? 'text-[#C26100]'
                              : 'text-[var(--color-primary)]'
                        }`}
                      >
                        {t.proker.statusLabels[selectedProker.status]}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedProker(null)}
                      aria-label={t.proker.closeAria}
                      className="w-9 h-9 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-[var(--color-ink)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <h3
                    id="proker-page-modal-title"
                    className="font-display text-xl sm:text-2xl font-bold text-[var(--color-ink)] leading-snug"
                  >
                    {tr(selectedProker.judul)}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {tr(selectedProker.ringkasan)}
                  </p>
                </div>
                <dl className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <dt className="font-semibold text-slate-500 uppercase tracking-wider">
                      {t.proker.pjLabel}
                    </dt>
                    <dd className="text-[var(--color-ink)] mt-1 font-semibold">
                      {selectedProker.penanggungJawab}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500 uppercase tracking-wider">
                      {t.proker.targetLabel}
                    </dt>
                    <dd className="text-[var(--color-ink)] mt-1 font-semibold">
                      {tr(selectedProker.targetPeserta)}
                    </dd>
                  </div>
                </dl>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
