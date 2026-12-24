// # Halaman Penelitian & Publikasi Ilmiah (/penelitian) — tata letak arsip akademik bersih tanpa kartu berlebihan
import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronUp, Search } from 'lucide-react';
import type { ResearchItem, ResearchType } from '../types/faculty';
import type { AppView } from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import type { SiteLang } from '../utils/i18n';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ResilientImage } from './ResilientImage';

interface PenelitianPageProps {
  lang?: SiteLang;
  researchItems: ResearchItem[];
  onNavigate?: (view: AppView) => void;
}

const RESEARCH_TYPES: ('Semua' | 'Jurnal Ilmiah' | 'Prosiding' | 'Buku' | 'HKI' | 'Pengabdian')[] = [
  'Semua',
  'Jurnal Ilmiah',
  'Prosiding',
  'Buku',
  'HKI',
  'Pengabdian',
];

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

function normalizeResearchType(jenis: ResearchType): 'Jurnal Ilmiah' | 'Prosiding' | 'Buku' | 'HKI' | 'Pengabdian' {
  if (jenis === 'Jurnal Nasional' || jenis === 'Jurnal Internasional') {
    return 'Jurnal Ilmiah';
  }
  return jenis;
}

export function PenelitianPage({
  lang = 'id',
  researchItems,
  onNavigate,
}: PenelitianPageProps) {
  const [activeType, setActiveType] = useState<'Semua' | ResearchType>('Semua');
  const [selectedYear, setSelectedYear] = useState<string>('semua');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Terjemahkan otomatis judul & abstrak penelitian saat mode EN aktif (nama dosen & gelar tetap utuh!)
  const dynamicTexts = useMemo(
    () => researchItems.flatMap((r) => [r.judul, r.abstrak]),
    [researchItems],
  );
  const tr = useAutoTranslator(lang, dynamicTexts);

  const years = useMemo(() => {
    const set = new Set<number>(researchItems.map((r) => r.tahun));
    return Array.from(set).sort((a, b) => b - a);
  }, [researchItems]);

  const metrics = useMemo(() => {
    const total = researchItems.length;
    const journals = researchItems.filter(
      (r) => normalizeResearchType(r.jenis) === 'Jurnal Ilmiah',
    ).length;
    const prosidingHki = researchItems.filter(
      (r) => r.jenis === 'Prosiding' || r.jenis === 'HKI',
    ).length;
    return {
      total,
      journals,
      prosidingHki,
      activeYears: years.length,
    };
  }, [researchItems, years.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return researchItems.filter((item) => {
      if (activeType !== 'Semua' && normalizeResearchType(item.jenis) !== activeType) return false;
      if (selectedYear !== 'semua' && String(item.tahun) !== selectedYear) return false;
      if (q) {
        const hay = `${item.judul} ${item.penulis} ${item.publikasi} ${item.abstrak} ${item.jenis} ${item.tahun}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [researchItems, activeType, selectedYear, query]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="bg-white min-h-[calc(100vh-4rem)] pb-20 text-[var(--color-ink)]">
      {/* Header dengan Foto Gedung Universitas Jayabaya */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-perpustakaan-jayabaya.jpg"
          objectPositionClass="object-[center_42%]"
          variant="centered"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-[108px] sm:pt-[120px] lg:pt-[144px] pb-16 text-center space-y-3">
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#FFE2B5]">
            {lang === 'en' ? 'FACULTY RESEARCH REPOSITORY' : 'REPOSITORI RISET FAKULTAS'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold hero-gradient-text">
            {lang === 'en' ? 'Research & Publications' : 'Penelitian & Publikasi'}
          </h1>
          <p className="text-sm sm:text-base text-white/95 max-w-2xl mx-auto leading-relaxed">
            {lang === 'en'
              ? 'Internal research, IP rights, and published faculty scholarship.'
              : 'Riset internal, HKI, dan karya ilmiah terbitan dosen.'}
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">
        {/* Ringkasan Angka Bersih dengan Garis Pemisah Tipis (Tanpa Kotak Berlebihan) */}
        <section
          aria-label={lang === 'en' ? 'Publication summary' : 'Ringkasan publikasi'}
          className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 divide-y lg:divide-y-0 divide-x-0 sm:divide-x divide-slate-200"
        >
          {[
            {
              label: lang === 'en' ? 'Total Publications' : 'Total Publikasi',
              value: metrics.total,
            },
            {
              label: lang === 'en' ? 'Scientific Journals' : 'Jurnal Ilmiah',
              value: metrics.journals,
            },
            {
              label: lang === 'en' ? 'Proceedings & HKI' : 'Prosiding & HKI',
              value: metrics.prosidingHki,
            },
            {
              label: lang === 'en' ? 'Active Years' : 'Tahun Aktif',
              value: metrics.activeYears,
            },
          ].map((stat) => (
            <div key={stat.label} className="py-5 px-4 sm:px-6 text-center sm:text-left">
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-primary-dark)] tabular-nums">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </section>

        {/* Bilah Pencarian, Filter Tahun, & Tab Jenis Publikasi */}
        <section className="space-y-5">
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
                  lang === 'en'
                    ? 'Search title, author, or journal...'
                    : 'Cari judul, nama dosen, atau jurnal...'
                }
                aria-label={
                  lang === 'en'
                    ? 'Search research publications'
                    : 'Cari publikasi penelitian'
                }
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:border-[var(--color-primary)] outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="research-year-filter" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                {lang === 'en' ? 'Year' : 'Tahun'}
              </label>
              <select
                id="research-year-filter"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:border-[var(--color-primary)] outline-none"
              >
                <option value="semua">{lang === 'en' ? 'All Years' : 'Semua Tahun'}</option>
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
            aria-label={lang === 'en' ? 'Filter by publication type' : 'Filter jenis publikasi'}
            className="flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-1 border-b border-slate-200 pb-0.5"
          >
            {RESEARCH_TYPES.map((typeKey) => {
              const isSelected = activeType === typeKey;
              return (
                <button
                  key={typeKey}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveType(typeKey)}
                  className={`pb-2.5 text-xs sm:text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[var(--color-accent)] text-[var(--color-primary-dark)] font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-900 font-medium'
                  }`}
                >
                  {lang === 'en' ? RESEARCH_TYPE_EN[typeKey] : typeKey}
                </button>
              );
            })}
          </div>
        </section>

        {/* Daftar Publikasi Bergaya Indeks Arsip Akademik */}
        <section>
          {filtered.length === 0 ? (
            <div className="py-16 text-center space-y-3 border-b border-slate-200">
              <p className="text-base font-semibold text-slate-700">
                {lang === 'en'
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
                className="text-sm font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                {lang === 'en' ? 'Reset filters' : 'Tampilkan semua publikasi'}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 border-b border-slate-200">
              {filtered.map((item) => {
                const isExpanded = Boolean(expandedIds[item.id]);
                const rawLink = item.tautan?.trim() ?? '';
                const isInternalArticle = rawLink.startsWith('/artikel/');
                const internalSlug = isInternalArticle
                  ? decodeURIComponent(rawLink.slice('/artikel/'.length))
                  : '';
                const hasExternalLink = Boolean(rawLink) && !isInternalArticle;
                const hasPhoto = Boolean(item.foto?.trim());
                const statusBadge = isInternalArticle
                  ? {
                      label: lang === 'en' ? 'Synced News' : 'Berita PKM',
                      cls: 'text-[#0e296b]',
                    }
                  : hasExternalLink
                    ? {
                        label: lang === 'en' ? 'Published' : 'Terbit',
                        cls: 'text-emerald-700',
                      }
                    : item.jenis === 'HKI'
                      ? {
                          label: lang === 'en' ? 'Registered' : 'Terdaftar',
                          cls: 'text-amber-700',
                        }
                      : {
                          label: lang === 'en' ? 'Archive' : 'Arsip',
                          cls: 'text-slate-500',
                        };

                const openInternalArticle = (e: React.MouseEvent<HTMLAnchorElement>) => {
                  if (isInternalArticle && onNavigate && internalSlug) {
                    e.preventDefault();
                    onNavigate({ name: 'article-detail', slug: internalSlug });
                  }
                };

                return (
                  <li
                    key={item.id}
                    className="py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                  >
                    {/* Kolom Kiri: Tahun, Jenis, & Status Singkat (teks polos tanpa kotak pill) */}
                    <div className="md:col-span-2 flex flex-wrap md:flex-col gap-x-2 gap-y-1 items-center md:items-start">
                      <span className="font-mono text-sm font-bold text-[var(--color-primary-dark)] tabular-nums">
                        {item.tahun}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {lang === 'en'
                          ? RESEARCH_TYPE_EN[item.jenis]
                          : normalizeResearchType(item.jenis)}
                      </span>
                      <span className={`text-xs font-semibold ${statusBadge.cls}`}>
                        {statusBadge.label}
                      </span>
                    </div>

                    {/* Kolom Tengah: Judul, Penulis, Foto PKM (bila ada), & Abstrak */}
                    <div className="md:col-span-8">
                      <div className={`flex flex-col ${hasPhoto ? 'sm:flex-row gap-4 sm:gap-5 items-start' : ''}`}>
                        {hasPhoto && (
                          <div className="w-full sm:w-40 aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                            <ResilientImage
                              src={item.foto || ''}
                              alt={tr(item.judul)}
                              className="w-full h-full object-cover"
                              fallbackTitle={item.judul}
                            />
                          </div>
                        )}
                        <div className="space-y-2 min-w-0 flex-1">
                          <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                            {tr(item.judul)}
                          </h2>
                          <p className="text-sm font-medium text-slate-700">
                            {item.penulis}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-500 italic">
                            {item.publikasi}
                          </p>

                          {item.abstrak && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() => toggleExpand(item.id)}
                                aria-expanded={isExpanded}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                              >
                                <span>
                                  {isExpanded
                                    ? lang === 'en'
                                      ? 'Hide summary'
                                      : 'Tutup ringkasan'
                                    : lang === 'en'
                                      ? 'Read summary'
                                      : 'Lihat ringkasan'}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                              </button>
                              {isExpanded && (
                                <div className="mt-3 pt-3 border-t border-slate-100 space-y-3 max-w-3xl">
                                  <p className="text-sm text-slate-600 leading-relaxed">
                                    {tr(item.abstrak)}
                                  </p>
                                  <div className="pt-2.5 border-t border-dashed border-slate-200 space-y-2 text-xs">
                                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                                      <span className="font-semibold text-slate-500 shrink-0">
                                        {lang === 'en' ? 'Venue / Program:' : 'Wadah / Program:'}
                                      </span>
                                      <span className="text-slate-800 font-medium">
                                        {item.publikasi || '-'}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2 pt-0.5">
                                      {isInternalArticle ? (
                                        <a
                                          href={rawLink}
                                          onClick={openInternalArticle}
                                          className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] hover:underline"
                                        >
                                          <span>
                                            {lang === 'en' ? 'Read full news documentation' : 'Baca berita dokumentasi lengkap'}
                                          </span>
                                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                        </a>
                                      ) : hasExternalLink ? (
                                        <a
                                          href={rawLink}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] hover:underline"
                                        >
                                          <span>
                                            {lang === 'en' ? 'Open external publication' : 'Buka tautan publikasi luar'}
                                          </span>
                                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                        </a>
                                      ) : (
                                        <span className="text-slate-500">
                                          {item.jenis === 'HKI'
                                            ? lang === 'en'
                                              ? 'Registered IP archive (no external link)'
                                              : 'Arsip HKI terdaftar (tanpa tautan luar)'
                                            : lang === 'en'
                                              ? 'Stored in internal faculty archive'
                                              : 'Tersimpan sebagai arsip internal fakultas'}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Kolom Kanan: Tautan DOI / Berita PKM (Opsional) */}
                    <div className="md:col-span-2 md:text-right pt-1">
                      {isInternalArticle ? (
                        <a
                          href={rawLink}
                          onClick={openInternalArticle}
                          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] hover:underline whitespace-nowrap"
                        >
                          <span>{lang === 'en' ? 'Read News' : 'Baca Berita'}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      ) : hasExternalLink ? (
                        <a
                          href={rawLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] hover:underline whitespace-nowrap"
                        >
                          <span>{lang === 'en' ? 'Open Paper' : 'Buka Publikasi'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">
                          {lang === 'en' ? 'Internal archive' : 'Arsip internal'}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
