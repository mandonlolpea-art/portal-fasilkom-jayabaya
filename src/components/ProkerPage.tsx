// # Halaman Program Kerja Fakultas (/proker): tata letak bento editorial modern (1 sorotan lebar + 1 vertikal, 2 split horizontal, & baris kartu vertikal) lengkap dengan filter bidang, pencarian, & modal detail
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { WORK_PROGRAMS } from '../data/facultyData';
import type { WorkProgram } from '../types/faculty';
import { paginateItems } from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';
import { SquarePagination } from './SquarePagination';

const PROKER_PER_PAGE = 6;

interface ProkerPageProps {
  lang?: SiteLang;
  workPrograms?: WorkProgram[];
}

function getProgramBullets(proker: WorkProgram, isEn: boolean): string[] {
  const bullets: string[] = [];
  if (proker.tanggal) bullets.push(`${isEn ? 'Schedule' : 'Jadwal'}: ${proker.tanggal}`);
  if (proker.penanggungJawab) bullets.push(proker.penanggungJawab);
  if (proker.targetPeserta) bullets.push(proker.targetPeserta);
  return bullets.slice(0, 3);
}

function statusPillClasses(status: WorkProgram['status']): string {
  if (status === 'Terlaksana') {
    return 'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]';
  }
  if (status === 'Berjalan') {
    return 'bg-[#fff7e6] text-[#b45309] border-[#fde68a]';
  }
  return 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]';
}

export function ProkerPage({
  lang = 'id',
  workPrograms = WORK_PROGRAMS,
}: ProkerPageProps) {
  const t = getTranslation(lang);
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');
  const [bidangFilter, setBidangFilter] = useState<string>('Semua');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProker, setSelectedProker] = useState<WorkProgram | null>(null);
  const listSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, bidangFilter]);

  useEffect(() => {
    if (!selectedProker) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProker(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProker]);

  const bidangOptions = useMemo(() => {
    const unique = Array.from(
      new Set(workPrograms.map((p) => p.bidang.trim()).filter(Boolean)),
    );
    return ['Semua', ...unique];
  }, [workPrograms]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workPrograms.filter((p) => {
      if (bidangFilter !== 'Semua' && p.bidang !== bidangFilter) return false;
      if (!q) return true;
      return (
        p.judul.toLowerCase().includes(q) ||
        p.ringkasan.toLowerCase().includes(q) ||
        p.bidang.toLowerCase().includes(q) ||
        p.penanggungJawab.toLowerCase().includes(q) ||
        p.targetPeserta.toLowerCase().includes(q)
      );
    });
  }, [workPrograms, query, bidangFilter]);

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
    setBidangFilter('Semua');
  };

  const formatBidangLabel = (val: string) => {
    if (val === 'Semua') return isEn ? 'All Programs' : 'Semua Program';
    if (val === 'Penelitian') return isEn ? 'Research' : 'Penelitian & Riset';
    if (val === 'Pengabdian') return isEn ? 'Community Service' : 'Pengabdian Masyarakat';
    return tr(val);
  };

  // Tata letak bento halaman 1:
  // Row 1: leadItem (8 kol) + sideItem (4 kol)
  // Row 2: midItems (2 kartu horizontal split)
  // Row 3: bottomItems (2–3 kartu vertikal seimbang)
  const items = paged.pageItems;
  const leadItem = items[0];
  const sideItem = items[1];
  const midItems = items.slice(2, 4);
  const bottomItems = items.slice(4);

  return (
    <div className="bg-[#f4f7fb] min-h-[calc(100vh-4rem)] text-[var(--color-ink)] pt-[82px] sm:pt-[96px] lg:pt-[116px]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">
        <div ref={listSectionRef} className="space-y-9">
          {/* Header Bersih Sesuai Referensi: Judul Kiri + Search & Filter Pills Kanan */}
          <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b45309]">
                {isEn
                  ? 'Strategic Agenda · Fasilkom Jayabaya'
                  : 'Agenda Strategis · Fasilkom Jayabaya'}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.35rem] font-extrabold tracking-[-0.025em] text-[#0b1f50] leading-[1.12]">
                {isEn ? 'Faculty Work Programs' : 'Program Kerja Fakultas'}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isEn
                  ? 'Strategic initiatives and work programs of the Faculty of Computer Science, Universitas Jayabaya in academics, research, student affairs, and community service.'
                  : 'Inisiatif dan program kerja strategis Fakultas Ilmu Komputer Universitas Jayabaya dalam pengembangan akademik, riset, kemahasiswaan, dan pengabdian masyarakat.'}
              </p>
            </div>

            <div className="flex flex-col items-stretch lg:items-end gap-3 shrink-0">
              <div className="relative w-full lg:w-[410px]">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={t.proker.searchAria}
                  placeholder={isEn ? 'Search work programs...' : 'Cari program kerja...'}
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200/95 bg-white text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[#0b1f50] outline-none shadow-[0_2px_10px_-6px_rgba(11,31,80,0.14)]"
                />
              </div>

              <div
                role="tablist"
                aria-label={isEn ? 'Filter work programs' : 'Filter bidang program kerja'}
                className="flex flex-wrap items-center gap-2 lg:justify-end"
              >
                {bidangOptions.map((bidang) => {
                  const isSelected = bidangFilter === bidang;
                  return (
                    <button
                      key={bidang}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setBidangFilter(bidang)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-[#0b1f50] text-white border-[#0b1f50] shadow-[0_6px_16px_-10px_rgba(11,31,80,0.7)]'
                          : 'bg-white text-slate-600 border-slate-200/95 hover:border-[#0b1f50]/40 hover:text-[#0b1f50]'
                      }`}
                    >
                      {formatBidangLabel(bidang)}
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-4 shadow-sm">
              <p className="text-base font-semibold text-slate-700">
                {t.proker.emptyText}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="btn-pill-cta px-5 py-2.5 text-xs font-bold cursor-pointer"
              >
                {t.proker.resetBtn}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* BARIS 1 BENTO: 1 Sorotan Horizontal Lebar (8 kol) + 1 Vertikal (4 kol) */}
              {leadItem && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
                  <ScrollReveal className={sideItem ? 'lg:col-span-8 flex' : 'lg:col-span-12 flex'}>
                    <article
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedProker(leadItem)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedProker(leadItem);
                        }
                      }}
                      aria-label={tr(leadItem.judul)}
                      className="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff9408] focus-visible:ring-offset-2 w-full bg-white rounded-3xl border border-slate-200/90 hover:border-[#ffb72b]/80 shadow-[0_14px_34px_-24px_rgba(11,31,80,0.22)] hover:shadow-[0_22px_48px_-24px_rgba(11,31,80,0.3)] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-center transition-all duration-300"
                    >
                      <div className="md:col-span-6 h-full">
                        <div className="relative aspect-[4/3] md:aspect-auto md:h-full md:min-h-[290px] rounded-2xl overflow-hidden bg-slate-100">
                          <ResilientImage
                            src={leadItem.foto}
                            alt={leadItem.judul}
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                            fallbackTitle={leadItem.judul}
                          />
                        </div>
                      </div>

                      <div className="md:col-span-6 flex flex-col justify-between gap-4 py-1 pr-1 sm:pr-2">
                        <div className="space-y-3">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#fff5db] border border-[#fde68a] text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-[#b45309]">
                            {tr(leadItem.bidang)} · {t.proker.statusLabels[leadItem.status]}
                          </span>

                          <h2 className="font-display text-xl sm:text-[1.55rem] font-extrabold leading-[1.22] text-[#0b1f50] group-hover:text-[#1e56d9] transition-colors">
                            {tr(leadItem.judul)}
                          </h2>

                          <p className="text-xs sm:text-[13.5px] text-slate-600 leading-relaxed line-clamp-3">
                            {tr(leadItem.ringkasan)}
                          </p>

                          <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
                            {getProgramBullets(leadItem, isEn).map((line) => (
                              <li key={line} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] shrink-0 mt-1.5"
                                />
                                <span className="line-clamp-1">{line}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-3 pt-1">
                          <p className="text-[11.5px] text-slate-500 leading-snug line-clamp-2">
                            <span className="font-semibold text-slate-700">
                              {t.proker.targetLabel}:
                            </span>{' '}
                            {tr(leadItem.targetPeserta)}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProker(leadItem);
                            }}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#ff9408] to-[#ffb72b] group-hover:brightness-105 text-[#071436] text-xs font-extrabold shadow-[0_8px_20px_-10px_rgba(255,148,8,0.8)] transition-all cursor-pointer"
                          >
                            <span>{isEn ? 'Learn More' : 'Selengkapnya'}</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  </ScrollReveal>

                  {sideItem && (
                    <ScrollReveal delayMs={60} className="lg:col-span-4 flex">
                      <article
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedProker(sideItem)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedProker(sideItem);
                          }
                        }}
                        aria-label={tr(sideItem.judul)}
                        className="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff9408] focus-visible:ring-offset-2 w-full bg-white rounded-3xl border border-slate-200/90 hover:border-[#1e56d9]/45 shadow-[0_14px_34px_-24px_rgba(11,31,80,0.22)] hover:shadow-[0_22px_48px_-24px_rgba(11,31,80,0.3)] overflow-hidden flex flex-col transition-all duration-300"
                      >
                        <div className="aspect-[16/9] bg-slate-100 overflow-hidden shrink-0">
                          <ResilientImage
                            src={sideItem.foto}
                            alt={sideItem.judul}
                            className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                            fallbackTitle={sideItem.judul}
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2.5">
                            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#b45309]">
                              {tr(sideItem.bidang)} · {t.proker.statusLabels[sideItem.status]}
                            </p>
                            <h3 className="font-display text-lg font-extrabold leading-snug text-[#0b1f50] group-hover:text-[#1e56d9] transition-colors">
                              {tr(sideItem.judul)}
                            </h3>
                            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                              {tr(sideItem.ringkasan)}
                            </p>
                            <ul className="space-y-1 text-[11.5px] text-slate-600 pt-1">
                              {getProgramBullets(sideItem, isEn).map((line) => (
                                <li key={line} className="flex items-start gap-2">
                                  <span
                                    aria-hidden="true"
                                    className="w-1 h-1 rounded-full bg-slate-400 shrink-0 mt-1.5"
                                  />
                                  <span className="line-clamp-1">{line}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProker(sideItem);
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200/95 group-hover:border-[#0b1f50] bg-white group-hover:bg-[#0b1f50] text-[#0b1f50] group-hover:text-white text-xs font-bold transition-colors w-fit cursor-pointer"
                          >
                            <span>
                              {isEn ? 'View Activity Detail' : 'Lihat Detail Kegiatan'}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </button>
                        </div>
                      </article>
                    </ScrollReveal>
                  )}
                </div>
              )}

              {/* BARIS 2 BENTO: 2 Kartu Horizontal Split */}
              {midItems.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-stretch">
                  {midItems.map((proker, idx) => (
                    <ScrollReveal key={proker.id} delayMs={idx * 60} className="flex">
                      <article
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedProker(proker)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedProker(proker);
                          }
                        }}
                        aria-label={tr(proker.judul)}
                        className="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff9408] focus-visible:ring-offset-2 w-full bg-white rounded-3xl border border-slate-200/90 hover:border-[#1e56d9]/45 shadow-[0_12px_30px_-24px_rgba(11,31,80,0.2)] hover:shadow-[0_20px_42px_-24px_rgba(11,31,80,0.28)] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-stretch transition-all duration-300"
                      >
                        <div className="sm:col-span-5">
                          <div className="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[190px] rounded-2xl overflow-hidden bg-slate-100">
                            <ResilientImage
                              src={proker.foto}
                              alt={proker.judul}
                              className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                              fallbackTitle={proker.judul}
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-7 flex flex-col justify-between gap-3 py-0.5">
                          <div className="space-y-2">
                            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#b45309]">
                              {tr(proker.bidang)}
                            </p>
                            <h3 className="font-display text-base sm:text-[17px] font-extrabold leading-snug text-[#0b1f50] group-hover:text-[#1e56d9] transition-colors">
                              {tr(proker.judul)}
                            </h3>
                            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                              {tr(proker.ringkasan)}
                            </p>
                            <ul className="space-y-1 text-[11.5px] text-slate-600">
                              {getProgramBullets(proker, isEn).slice(0, 3).map((line) => (
                                <li key={line} className="flex items-start gap-2">
                                  <span
                                    aria-hidden="true"
                                    className="w-1 h-1 rounded-full bg-slate-400 shrink-0 mt-1.5"
                                  />
                                  <span className="line-clamp-1">{line}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProker(proker);
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200/95 group-hover:border-[#0b1f50] bg-white group-hover:bg-[#0b1f50] text-[#0b1f50] group-hover:text-white text-xs font-bold transition-colors w-fit cursor-pointer"
                          >
                            <span>{isEn ? 'Explore Program' : 'Pelajari Program'}</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </button>
                        </div>
                      </article>
                    </ScrollReveal>
                  ))}
                </div>
              )}

              {/* BARIS 3 BENTO: Kartu Vertikal Seimbang (2 kolom bila 2 item, 3 kolom bila ≥3 item) */}
              {bottomItems.length > 0 && (
                <div
                  className={`grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-stretch ${
                    bottomItems.length >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
                  }`}
                >
                  {bottomItems.map((proker, idx) => (
                    <ScrollReveal key={proker.id} delayMs={idx * 60} className="flex">
                      <article
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedProker(proker)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedProker(proker);
                          }
                        }}
                        aria-label={tr(proker.judul)}
                        className="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff9408] focus-visible:ring-offset-2 w-full bg-white rounded-3xl border border-slate-200/90 hover:border-[#1e56d9]/45 shadow-[0_12px_30px_-24px_rgba(11,31,80,0.2)] hover:shadow-[0_20px_42px_-24px_rgba(11,31,80,0.28)] overflow-hidden flex flex-col transition-all duration-300"
                      >
                        <div className="p-4 pb-0">
                          <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-slate-100">
                            <ResilientImage
                              src={proker.foto}
                              alt={proker.judul}
                              className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                              fallbackTitle={proker.judul}
                            />
                          </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#b45309]">
                                {tr(proker.bidang)}
                              </p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusPillClasses(
                                  proker.status,
                                )}`}
                              >
                                {t.proker.statusLabels[proker.status]}
                              </span>
                            </div>

                            <h3 className="font-display text-lg font-extrabold leading-snug text-[#0b1f50] group-hover:text-[#1e56d9] transition-colors">
                              {tr(proker.judul)}
                            </h3>

                            <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                              {tr(proker.ringkasan)}
                            </p>

                            <ul className="space-y-1 text-[11.5px] text-slate-600 pt-1">
                              {getProgramBullets(proker, isEn).map((line) => (
                                <li key={line} className="flex items-start gap-2">
                                  <span
                                    aria-hidden="true"
                                    className="w-1 h-1 rounded-full bg-slate-400 shrink-0 mt-1.5"
                                  />
                                  <span className="line-clamp-1">{line}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProker(proker);
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200/95 group-hover:border-[#0b1f50] bg-white group-hover:bg-[#0b1f50] text-[#0b1f50] group-hover:text-white text-xs font-bold transition-colors w-fit cursor-pointer"
                          >
                            <span>{isEn ? 'Explore Program' : 'Pelajari Program'}</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </button>
                        </div>
                      </article>
                    </ScrollReveal>
                  ))}
                </div>
              )}

              {paged.totalPages > 1 && (
                <div className="pt-4">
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
            </div>
          )}
        </div>
      </section>

      {/* Modal Detail Program Kerja */}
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
              className="bg-white text-[var(--color-ink)] rounded-3xl border border-slate-200 max-w-4xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh]"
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
                      <span className="font-extrabold uppercase tracking-wider text-[#b45309]">
                        {tr(selectedProker.bidang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{selectedProker.tanggal}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${statusPillClasses(
                          selectedProker.status,
                        )}`}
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
                    className="font-display text-xl sm:text-2xl font-extrabold text-[#0b1f50] leading-snug"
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
                    <dd className="text-[#0b1f50] mt-1 font-semibold">
                      {selectedProker.penanggungJawab}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500 uppercase tracking-wider">
                      {t.proker.targetLabel}
                    </dt>
                    <dd className="text-[#0b1f50] mt-1 font-semibold">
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
