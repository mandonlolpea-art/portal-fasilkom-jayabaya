// # Halaman Penelitian & Publikasi Ilmiah (/penelitian) — desain Repositori Sitasi Akademik (berbeda tegas dari majalah Artikel) dengan paginasi otomatis
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  ChevronDown,
  FileText,
  Layers,
  Search,
} from 'lucide-react';
import type { ResearchItem, ResearchType } from '../types/faculty';
import { paginateItems, type AppView } from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import type { SiteLang } from '../utils/i18n';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';
import { SquarePagination } from './SquarePagination';

interface PenelitianPageProps {
  lang?: SiteLang;
  researchItems: ResearchItem[];
  onNavigate?: (view: AppView) => void;
}

const RESEARCH_PER_PAGE = 6;

const RESEARCH_TYPES: (
  | 'Semua'
  | 'Jurnal Ilmiah'
  | 'Prosiding'
  | 'Buku'
  | 'HKI'
  | 'Pengabdian'
)[] = ['Semua', 'Jurnal Ilmiah', 'Prosiding', 'Buku', 'HKI', 'Pengabdian'];

const RESEARCH_TYPE_EN: Record<'Semua' | ResearchType, string> = {
  Semua: 'All',
  'Jurnal Ilmiah': 'Scientific Journal',
  'Jurnal Nasional': 'Scientific Journal',
  'Jurnal Internasional': 'Scientific Journal',
  Prosiding: 'Proceedings',
  Buku: 'Book',
  HKI: 'IP Rights (HKI)',
  Pengabdian: 'Community Service',
};

function normalizeResearchType(
  jenis: ResearchType,
): 'Jurnal Ilmiah' | 'Prosiding' | 'Buku' | 'HKI' | 'Pengabdian' {
  if (jenis === 'Jurnal Nasional' || jenis === 'Jurnal Internasional') {
    return 'Jurnal Ilmiah';
  }
  return jenis;
}

function getTypeAccent(
  jenis: 'Jurnal Ilmiah' | 'Prosiding' | 'Buku' | 'HKI' | 'Pengabdian',
) {
  switch (jenis) {
    case 'Jurnal Ilmiah':
      return 'text-[#1e56d9] bg-blue-50/90 border-blue-200/80';
    case 'Prosiding':
      return 'text-[#0e296b] bg-slate-100 border-slate-300/80';
    case 'HKI':
      return 'text-[#9a5b00] bg-amber-50 border-amber-200/90';
    case 'Buku':
      return 'text-emerald-800 bg-emerald-50 border-emerald-200/90';
    default:
      return 'text-sky-800 bg-sky-50 border-sky-200/90';
  }
}

export function PenelitianPage({
  lang = 'id',
  researchItems,
  onNavigate,
}: PenelitianPageProps) {
  const isEn = lang === 'en';
  const [activeType, setActiveType] = useState<'Semua' | ResearchType>('Semua');
  const [selectedYear, setSelectedYear] = useState<string>('semua');
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const ledgerSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeType, selectedYear, query]);

  const dynamicTexts = useMemo(
    () => researchItems.flatMap((r) => [r.judul, r.abstrak]),
    [researchItems],
  );
  const tr = useAutoTranslator(lang, dynamicTexts);

  const years = useMemo(() => {
    const set = new Set<number>(researchItems.map((r) => r.tahun));
    return Array.from(set).sort((a, b) => b - a);
  }, [researchItems]);

  const typeCounts = useMemo(() => {
    const map: Record<string, number> = { Semua: researchItems.length };
    for (const item of researchItems) {
      const normalized = normalizeResearchType(item.jenis);
      map[normalized] = (map[normalized] ?? 0) + 1;
    }
    return map;
  }, [researchItems]);

  const metrics = useMemo(() => {
    const total = researchItems.length;
    const journals = typeCounts['Jurnal Ilmiah'] ?? 0;
    const prosidingHki =
      (typeCounts.Prosiding ?? 0) + (typeCounts.HKI ?? 0);
    return {
      total,
      journals,
      prosidingHki,
      activeYears: years.length,
    };
  }, [researchItems.length, typeCounts, years.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return researchItems.filter((item) => {
      if (
        activeType !== 'Semua' &&
        normalizeResearchType(item.jenis) !== activeType
      ) {
        return false;
      }
      if (selectedYear !== 'semua' && String(item.tahun) !== selectedYear) {
        return false;
      }
      if (q) {
        const hay =
          `${item.judul} ${item.penulis} ${item.publikasi} ${item.abstrak} ${item.jenis} ${item.tahun}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [researchItems, activeType, selectedYear, query]);

  const paged = useMemo(
    () => paginateItems(filtered, currentPage, RESEARCH_PER_PAGE),
    [filtered, currentPage],
  );

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="editorial-grid-bg min-h-[calc(100vh-4rem)] pb-20 text-[var(--color-ink)]">
      {/* Masthead Akademik Terpusat */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-perpustakaan-jayabaya.jpg"
          objectPositionClass="object-[center_42%]"
          variant="centered"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-[108px] sm:pt-[120px] lg:pt-[144px] pb-16 text-center space-y-3 animate-fade-up">
          <p className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-[0.22em] uppercase text-[#FFE2B5]">
            <BookMarked className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isEn ? 'FACULTY SCHOLARLY ARCHIVE' : 'REPOSITORI RISET & SITASI'}
            </span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold hero-gradient-text">
            {isEn ? 'Research & Publications' : 'Penelitian & Publikasi'}
          </h1>
          <p className="text-sm sm:text-base text-white/90 max-w-2xl mx-auto leading-relaxed">
            {isEn
              ? 'Indexed catalog of peer-reviewed journals, proceedings, books, IP rights, and community service reports.'
              : 'Indeks terstruktur jurnal ilmiah, prosiding, buku ajar, HKI terdaftar, dan laporan pengabdian dosen.'}
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-10 space-y-8">
        {/* Ringkasan Metrik Repositori Akademik */}
        <ScrollReveal>
          <section
            aria-label={isEn ? 'Publication summary' : 'Ringkasan publikasi'}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            {[
              {
                label: isEn ? 'Total Records' : 'Total Publikasi',
                value: metrics.total,
                accent: 'from-[#0e296b] to-[#1e56d9]',
                icon: Layers,
              },
              {
                label: isEn ? 'Scientific Journals' : 'Jurnal Ilmiah',
                value: metrics.journals,
                accent: 'from-[#1e56d9] to-[#38bdf8]',
                icon: FileText,
              },
              {
                label: isEn ? 'Proceedings & HKI' : 'Prosiding & HKI',
                value: metrics.prosidingHki,
                accent: 'from-[#1e56d9] via-[#3b82f6] to-[#ff9814]',
                icon: BookMarked,
              },
              {
                label: isEn ? 'Active Years' : 'Tahun Aktif',
                value: metrics.activeYears,
                accent: 'from-[#059669] to-[#10b981]',
                icon: FileText,
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="hover-lift-card relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 shadow-[0_12px_28px_-20px_rgba(11,31,84,0.28)] px-5 py-5"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${stat.accent}`}
                  />
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-mono text-3xl sm:text-4xl font-extrabold text-[#0b1f50] tabular-nums leading-none">
                      {String(stat.value).padStart(2, '0')}
                    </p>
                    <Icon
                      className="w-4 h-4 text-slate-300 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs font-semibold text-slate-600 mt-2">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </section>
        </ScrollReveal>

        {/* Bilah Pencarian & Tab Jenis Publikasi dengan Indikator Hitung */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_8px_24px_-18px_rgba(11,31,84,0.18)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search citation title, author, or venue...'
                    : 'Cari judul sitasi, penulis, atau jurnal...'
                }
                aria-label={
                  isEn
                    ? 'Search research publications'
                    : 'Cari publikasi penelitian'
                }
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300/90 rounded-lg bg-[#f8faff] focus:bg-white text-slate-900 focus:border-[var(--color-primary)] outline-none transition-colors"
              />
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="research-year-filter"
                className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap"
              >
                {isEn ? 'Year' : 'Tahun'}
              </label>
              <select
                id="research-year-filter"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300/90 rounded-lg bg-[#f8faff] focus:bg-white text-slate-900 focus:border-[var(--color-primary)] outline-none"
              >
                <option value="semua">
                  {isEn ? 'All Years' : 'Semua Tahun'}
                </option>
                {years.map((yr) => (
                  <option key={yr} value={String(yr)}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            role="tablist"
            aria-label={
              isEn ? 'Filter by publication type' : 'Filter jenis publikasi'
            }
            className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-slate-100 pt-4"
          >
            {RESEARCH_TYPES.map((typeKey) => {
              const isSelected = activeType === typeKey;
              const count = typeCounts[typeKey] ?? 0;
              return (
                <button
                  key={typeKey}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveType(typeKey)}
                  className={`relative pb-2.5 text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-[#0b1f50] font-bold'
                      : 'text-slate-500 hover:text-slate-900 font-medium'
                  }`}
                >
                  <span>{isEn ? RESEARCH_TYPE_EN[typeKey] : typeKey}</span>
                  <span className="ml-1.5 font-mono text-[11px] tabular-nums text-slate-400">
                    {String(count).padStart(2, '0')}
                  </span>
                  {isSelected && (
                    <motion.span
                      layoutId="research-type-underline"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#1e56d9]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Buku Indeks Sitasi Akademik (Berbeda dari layout foto majalah Artikel) */}
        <section ref={ledgerSectionRef} className="space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/90 py-16 px-6 text-center space-y-3 shadow-xs">
              <p className="text-base font-semibold text-slate-700">
                {isEn
                  ? 'No matching publications found.'
                  : 'Tidak ada publikasi penelitian yang cocok.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveType('Semua');
                  setSelectedYear('semua');
                }}
                className="btn-pill-cta px-5 py-2 text-xs font-bold cursor-pointer"
              >
                {isEn ? 'Reset filters' : 'Tampilkan semua publikasi'}
              </button>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_14px_34px_-24px_rgba(11,31,84,0.22)] overflow-hidden">
                {/* Bar Judul Kolom Ledger (Desktop) */}
                <div
                  aria-hidden="true"
                  className="hidden md:grid grid-cols-12 gap-6 px-7 py-3 bg-[#0b1f50] text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#ffd166]"
                >
                  <div className="col-span-2">
                    {isEn ? 'Index / Year' : 'Indeks / Tahun'}
                  </div>
                  <div className="col-span-8">
                    {isEn ? 'Citation & Scholarly Record' : 'Sitasi & Karya Ilmiah'}
                  </div>
                  <div className="col-span-2 text-right">
                    {isEn ? 'Access' : 'Akses'}
                  </div>
                </div>

                <ul className="divide-y divide-slate-200/85">
                  {paged.pageItems.map((item, idx) => {
                    const isExpanded = Boolean(expandedIds[item.id]);
                    const rawLink = item.tautan?.trim() ?? '';
                    const isInternalArticle = rawLink.startsWith('/artikel/');
                    const internalSlug = isInternalArticle
                      ? decodeURIComponent(rawLink.slice('/artikel/'.length))
                      : '';
                    const hasExternalLink =
                      Boolean(rawLink) && !isInternalArticle;
                    const hasPhoto = Boolean(item.foto?.trim());
                    const normalizedType = normalizeResearchType(item.jenis);
                    const indexNumber = String(
                      (paged.safePage - 1) * RESEARCH_PER_PAGE + idx + 1,
                    ).padStart(2, '0');

                    const statusBadge = isInternalArticle
                      ? {
                          label: isEn ? 'Synced News' : 'Berita PKM',
                          cls: 'text-[#0e296b]',
                        }
                      : hasExternalLink
                        ? {
                            label: isEn ? 'Published' : 'Terbit',
                            cls: 'text-emerald-700',
                          }
                        : item.jenis === 'HKI'
                          ? {
                              label: isEn ? 'Registered' : 'Terdaftar',
                              cls: 'text-amber-700',
                            }
                          : {
                              label: isEn ? 'Archive' : 'Arsip',
                              cls: 'text-slate-500',
                            };

                    const openInternalArticle = (
                      e: React.MouseEvent<HTMLAnchorElement>,
                    ) => {
                      if (isInternalArticle && onNavigate && internalSlug) {
                        e.preventDefault();
                        onNavigate({ name: 'article-detail', slug: internalSlug });
                      }
                    };

                    return (
                      <li
                        key={item.id}
                        className="ledger-row-accent px-5 sm:px-7 py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start hover:bg-[#f4f7fc]/85 transition-colors group"
                      >
                        {/* Kolom Kiri: Indeks Monospace + Tahun + Label Jenis */}
                        <div className="md:col-span-2 flex flex-wrap md:flex-col gap-x-3 gap-y-1.5 items-center md:items-start">
                          <div className="flex items-baseline gap-2">
                            <span className="font-mono text-xs font-bold text-slate-400 tabular-nums">
                              #{indexNumber}
                            </span>
                            <span className="font-mono text-base font-extrabold text-[#0b1f50] tabular-nums">
                              {item.tahun}
                            </span>
                          </div>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${getTypeAccent(
                              normalizedType,
                            )}`}
                          >
                            {isEn ? RESEARCH_TYPE_EN[item.jenis] : normalizedType}
                          </span>
                          <span className={`text-[11px] font-semibold ${statusBadge.cls}`}>
                            {statusBadge.label}
                          </span>
                        </div>

                        {/* Kolom Tengah: Judul Serif Akademik, Penulis, Wadah Publikasi & Abstrak */}
                        <div className="md:col-span-8">
                          <div
                            className={`flex flex-col ${
                              hasPhoto ? 'sm:flex-row gap-4 sm:gap-5 items-start' : ''
                            }`}
                          >
                            {hasPhoto && (
                              <div className="w-full sm:w-36 aspect-[16/10] rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                <ResilientImage
                                  src={item.foto || ''}
                                  alt={tr(item.judul)}
                                  className="w-full h-full object-cover"
                                  fallbackTitle={item.judul}
                                />
                              </div>
                            )}

                            <div className="space-y-1.5 min-w-0 flex-1">
                              <h2 className="font-serif text-lg sm:text-[19px] font-bold text-[#0b1f50] group-hover:text-[var(--color-primary)] leading-snug transition-colors">
                                {tr(item.judul)}
                              </h2>
                              <p className="text-sm font-medium text-slate-700">
                                {item.penulis}
                              </p>
                              <p className="text-xs sm:text-sm text-slate-500 italic">
                                {item.publikasi}
                              </p>

                              {item.abstrak && (
                                <div className="pt-1.5">
                                  <button
                                    type="button"
                                    onClick={() => toggleExpand(item.id)}
                                    aria-expanded={isExpanded}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:text-[#0b1f50] cursor-pointer transition-colors"
                                  >
                                    <span>
                                      {isExpanded
                                        ? isEn
                                          ? 'Hide abstract'
                                          : 'Tutup abstrak'
                                        : isEn
                                          ? 'Read abstract'
                                          : 'Lihat abstrak'}
                                    </span>
                                    <ChevronDown
                                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                        isExpanded ? 'rotate-180' : ''
                                      }`}
                                      aria-hidden="true"
                                    />
                                  </button>

                                  <AnimatePresence initial={false}>
                                    {isExpanded && (
                                      <motion.div
                                        key="abstract"
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{
                                          duration: 0.24,
                                          ease: [0.22, 1, 0.36, 1],
                                        }}
                                        className="overflow-hidden"
                                      >
                                        <div className="mt-3 pl-4 border-l-2 border-[#ff9814] space-y-2.5 py-1 max-w-3xl">
                                          <p className="font-serif text-sm text-slate-600 leading-relaxed">
                                            {tr(item.abstrak)}
                                          </p>
                                          <p className="text-xs text-slate-500">
                                            <span className="font-semibold text-slate-700">
                                              {isEn ? 'Venue / Program: ' : 'Wadah / Program: '}
                                            </span>
                                            {item.publikasi || '-'}
                                          </p>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Kolom Kanan: Tombol Akses Tegas */}
                        <div className="md:col-span-2 flex md:justify-end pt-0.5">
                          {isInternalArticle ? (
                            <a
                              href={rawLink}
                              onClick={openInternalArticle}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#0b1f50] bg-[#eef4fc] border border-[#1e56d9]/20 hover:bg-[#0b1f50] hover:text-white transition-colors whitespace-nowrap"
                            >
                              <span>{isEn ? 'Read News' : 'Baca Berita'}</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          ) : hasExternalLink ? (
                            <a
                              href={rawLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#0b1f50] bg-[#eef4fc] border border-[#1e56d9]/20 hover:bg-[#0b1f50] hover:text-white transition-colors whitespace-nowrap"
                            >
                              <span>{isEn ? 'Open Paper' : 'Buka Karya'}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="font-mono text-[11px] text-slate-400">
                              {isEn ? 'Internal archive' : 'Arsip internal'}
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <SquarePagination
                currentPage={paged.safePage}
                totalPages={paged.totalPages}
                lang={lang}
                totalItems={filtered.length}
                itemLabel={isEn ? 'publications' : 'publikasi'}
                ariaLabel={
                  isEn ? 'Publications pagination' : 'Halaman publikasi penelitian'
                }
                onChange={(nextPage) => {
                  setCurrentPage(nextPage);
                  ledgerSectionRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                }}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
