// # Halaman Arsip Kabar & Artikel (/artikel): tata letak majalah editorial (masthead sorotan besar + spread 2 kolom terbuka + indeks ledger bernomor) agar tidak monoton seperti grid kartu biasa
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Calendar,
  Clock,
  Search,
} from 'lucide-react';
import type { Article, ArticleCategory } from '../types/faculty';
import {
  ARTICLE_CATEGORIES,
  estimateReadMinutes,
  filterArticles,
  formatTanggalIndonesia,
  getExcerpt,
  paginateItems,
  viewToPathname,
  type AppView,
} from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';
import { SquarePagination } from './SquarePagination';

interface ArticlesPageProps {
  articles: Article[];
  onNavigate: (view: AppView) => void;
  lang?: SiteLang;
}

type UnifiedFilter = 'Semua' | 'artikel' | 'berita' | ArticleCategory;
type SortOption = 'terbaru' | 'terlama' | 'judul';

// 9 item per halaman: di halaman 1 = 1 Lead Masthead + 2 Spread Editorial + 6 Indeks Ledger
const ITEMS_PER_PAGE = 9;

function TypeLabel({
  isBerita,
  isEn,
}: {
  isBerita: boolean;
  isEn: boolean;
}) {
  return (
    <span
      className={`text-[11px] font-extrabold uppercase tracking-[0.14em] ${
        isBerita ? 'text-[#1d4ed8]' : 'text-[#b45309]'
      }`}
    >
      {isBerita ? (isEn ? 'News' : 'Berita') : isEn ? 'Article' : 'Artikel'}
    </span>
  );
}

export function ArticlesPage({
  articles,
  onNavigate,
  lang = 'id',
}: ArticlesPageProps) {
  const t = getTranslation(lang);
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<UnifiedFilter>('Semua');
  const [sortBy, setSortBy] = useState<SortOption>('terbaru');
  const [currentPage, setCurrentPage] = useState(1);

  const listSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, activeFilter, sortBy]);

  const allPublished = useMemo(
    () => filterArticles(articles, { status: 'terbit' }),
    [articles],
  );
  const countArtikel = useMemo(
    () => allPublished.filter((a) => (a.tipe ?? 'artikel') === 'artikel').length,
    [allPublished],
  );
  const countBerita = useMemo(
    () => allPublished.filter((a) => a.tipe === 'berita').length,
    [allPublished],
  );

  const filteredItems = useMemo(() => {
    const base = filterArticles(articles, {
      status: 'terbit',
      type:
        activeFilter === 'artikel' || activeFilter === 'berita'
          ? activeFilter
          : undefined,
      category:
        activeFilter !== 'Semua' &&
        activeFilter !== 'artikel' &&
        activeFilter !== 'berita'
          ? activeFilter
          : 'Semua',
      query,
    });

    const sorted = [...base];
    if (sortBy === 'terlama') {
      sorted.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    } else if (sortBy === 'judul') {
      sorted.sort((a, b) => a.judul.localeCompare(b.judul, 'id'));
    } else {
      sorted.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
    }
    return sorted;
  }, [articles, activeFilter, query, sortBy]);

  const paged = useMemo(
    () => paginateItems(filteredItems, currentPage, ITEMS_PER_PAGE),
    [filteredItems, currentPage],
  );

  const textsToTranslate = useMemo(
    () =>
      paged.pageItems.flatMap((a) => [
        a.judul,
        getExcerpt(a.isi, 220),
        getExcerpt(a.isi, 155),
        getExcerpt(a.isi, 130),
      ]),
    [paged.pageItems],
  );
  const tr = useAutoTranslator(lang, textsToTranslate);

  const handleReset = () => {
    setQuery('');
    setActiveFilter('Semua');
    setSortBy('terbaru');
  };

  const isFirstEditorialPage = paged.safePage === 1 && paged.pageItems.length >= 1;
  const leadItem = isFirstEditorialPage ? paged.pageItems[0] : undefined;
  const spreadItems = isFirstEditorialPage ? paged.pageItems.slice(1, 3) : [];
  const ledgerItems = isFirstEditorialPage
    ? paged.pageItems.slice(3)
    : paged.pageItems;
  const ledgerStartNumber = isFirstEditorialPage
    ? 4
    : (paged.safePage - 1) * ITEMS_PER_PAGE + 1;

  const openArticle = (slug: string) => (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    onNavigate({ name: 'article-detail', slug });
  };

  return (
    <div className="bg-[#fafbfe] min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Banner Header Biru Safir */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-kampus-pulomas.png"
          objectPositionClass="object-[center_35%]"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[108px] sm:pt-[120px] lg:pt-[148px] pb-14 sm:pb-16 animate-fade-up">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#ffd166]">
                {isEn
                  ? 'Editorial Desk · Fasilkom Jayabaya'
                  : 'Rubrik Editorial · Fasilkom Jayabaya'}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold text-white tracking-[-0.02em] leading-[1.12]">
                {isEn
                  ? 'Faculty News & Articles'
                  : 'Kabar & Artikel Fakultas'}
              </h1>
              <p className="text-sm sm:text-[15px] text-blue-100/88 leading-relaxed">
                {isEn
                  ? 'Campus dispatches, student achievements, academic essays, and Information Systems perspectives curated in one editorial archive.'
                  : 'Liputan kegiatan kampus, capaian mahasiswa, tulisan akademik, dan gagasan seputar Sistem Informasi dalam satu arsip terpadu.'}
              </p>
            </div>

            <div className="flex items-center gap-4 sm:gap-5 font-mono text-xs sm:text-sm text-[#ffe2b5] tabular-nums shrink-0 bg-[#071538]/55 border border-white/15 backdrop-blur-md rounded-2xl px-4 py-2.5">
              <span>
                <strong className="text-white">{allPublished.length}</strong>{' '}
                {isEn ? 'total' : 'kabar'}
              </span>
              <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />
              <span>
                <strong className="text-white">{countArtikel}</strong>{' '}
                {isEn ? 'articles' : 'artikel'}
              </span>
              <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />
              <span>
                <strong className="text-white">{countBerita}</strong>{' '}
                {isEn ? 'news' : 'berita'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Bar Filter, Pencarian & Urutan */}
      <div className="bg-white border-b border-slate-200/90 shadow-[0_6px_22px_-18px_rgba(11,31,80,0.14)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label={isEn ? 'Filter news and articles' : 'Filter kabar dan artikel'}
            className="flex items-center gap-x-5 gap-y-2 overflow-x-auto pb-1 xl:pb-0 min-w-0"
          >
            {(
              [
                {
                  key: 'Semua',
                  label: `${isEn ? 'All' : 'Semua'} (${allPublished.length})`,
                },
                {
                  key: 'artikel',
                  label: `${isEn ? 'Articles' : 'Artikel'} (${countArtikel})`,
                },
                {
                  key: 'berita',
                  label: `${isEn ? 'News' : 'Berita'} (${countBerita})`,
                },
                ...ARTICLE_CATEGORIES.map((cat) => ({
                  key: cat,
                  label: t.articlesPage.catLabels[cat],
                })),
              ] as const
            ).map((item) => {
              const isSelected = activeFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(item.key)}
                  className={`relative py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-[#0b1f50]'
                      : 'text-slate-500 hover:text-[#0b1f50]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#ff9408]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <div className="relative w-full sm:w-56">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t.articlesPage.searchAria}
                placeholder={
                  isEn
                    ? 'Search articles or news...'
                    : 'Cari artikel atau berita...'
                }
                className="w-full pl-10 pr-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-[#fafbfe] text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[#0b1f50] focus:bg-white outline-none transition-colors"
              />
            </div>

            <div className="relative shrink-0">
              <ArrowUpDown
                className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label={isEn ? 'Sort updates' : 'Urutkan kabar'}
                className="w-full sm:w-auto pl-8 pr-7 py-2 text-xs font-bold rounded-xl border border-slate-200 bg-[#fafbfe] text-[#0b1f50] focus:border-[#0b1f50] focus:bg-white outline-none cursor-pointer transition-colors"
              >
                <option value="terbaru">{isEn ? 'Newest' : 'Terbaru'}</option>
                <option value="terlama">{isEn ? 'Oldest' : 'Terlama'}</option>
                <option value="judul">{isEn ? 'Title A–Z' : 'Judul A–Z'}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Isi Majalah Editorial */}
      <section
        ref={listSectionRef}
        id="kabar-artikel"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
      >
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3">
            <p className="font-serif text-lg font-semibold text-[#0b1f50]">
              {isEn
                ? 'No updates match your current filter.'
                : 'Belum ada kabar atau artikel yang cocok dengan filter ini.'}
            </p>
            <p className="text-xs sm:text-sm text-slate-500">
              {isEn
                ? 'Try resetting the filter or using a broader keyword.'
                : 'Coba reset filter atau gunakan kata kunci pencarian yang lebih umum.'}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="btn-pill-cta px-5 py-2.5 text-xs font-bold cursor-pointer mt-2"
            >
              {t.articlesPage.resetBtn}
            </button>
          </div>
        ) : (
          <div>
            {/* 1. LEAD FEATURE MASTHEAD (Asimetris 7/5 Tanpa Kotak Template) */}
            {leadItem && (() => {
              const detailHref = viewToPathname({
                name: 'article-detail',
                slug: leadItem.slug,
              });
              const isBerita = leadItem.tipe === 'berita';
              return (
                <ScrollReveal className="pb-12 border-b-2 border-[#0b1f50]/12">
                  <article className="group grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-11 items-center">
                    <a
                      href={detailHref}
                      onClick={openArticle(leadItem.slug)}
                      className="lg:col-span-7 relative block aspect-[16/10] rounded-3xl overflow-hidden bg-slate-100 shadow-[0_24px_60px_-28px_rgba(11,31,80,0.32)]"
                    >
                      <ResilientImage
                        src={leadItem.foto}
                        alt={leadItem.judul}
                        className="w-full h-full object-cover group-hover:scale-[1.035] transition-transform duration-700"
                        fallbackTitle={leadItem.judul}
                      />
                      <span className="absolute top-4 left-4 font-mono text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-[#061332]/82 text-[#ffd166] backdrop-blur-md">
                        01 · {isBerita ? (isEn ? 'Lead Story' : 'Laporan Utama') : (isEn ? 'Lead Essay' : 'Tulisan Utama')}
                      </span>
                    </a>

                    <div className="lg:col-span-5 flex flex-col gap-4">
                      <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                        <TypeLabel isBerita={isBerita} isEn={isEn} />
                        <span aria-hidden="true" className="text-slate-300">
                          /
                        </span>
                        <span className="text-[#0b1f50]">
                          {t.articlesPage.catLabels[leadItem.kategori]}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3 h-3" aria-hidden="true" />
                          {formatTanggalIndonesia(leadItem.tanggal)}
                        </span>
                      </div>

                      <h2 className="font-serif text-2xl sm:text-3xl lg:text-[2.15rem] font-semibold leading-[1.2] text-[#0b1f50] tracking-[-0.015em]">
                        <a
                          href={detailHref}
                          onClick={openArticle(leadItem.slug)}
                          className="group-hover:text-[var(--color-primary)] transition-colors"
                        >
                          {tr(leadItem.judul)}
                        </a>
                      </h2>

                      <p className="text-sm sm:text-[15.5px] text-slate-600 leading-[1.72] line-clamp-4">
                        {tr(getExcerpt(leadItem.isi, 220))}
                      </p>

                      <div className="pt-4 border-t border-slate-200/85 flex flex-wrap items-center justify-between gap-4">
                        <div className="text-xs text-slate-500 font-medium space-y-0.5">
                          <p className="font-bold text-[#0b1f50]">{leadItem.penulis}</p>
                          <p className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {estimateReadMinutes(leadItem.isi)}{' '}
                            {isEn ? 'min read' : 'menit baca'}
                          </p>
                        </div>
                        <a
                          href={detailHref}
                          onClick={openArticle(leadItem.slug)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#ff9408] to-[#ffb72b] hover:brightness-105 text-[#071436] text-xs font-extrabold shadow-[0_10px_24px_-12px_rgba(255,148,8,0.8)] transition-all whitespace-nowrap"
                        >
                          <span>{isEn ? 'Read Story' : 'Baca Selengkapnya'}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })()}

            {/* 2. SPREAD EDITORIAL 2 KOLOM TERBUKA (Tanpa Kartu Putih Seragam) */}
            {spreadItems.length > 0 && (
              <div className="py-12 border-b border-slate-200/90 grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12">
                {spreadItems.map((article, idx) => {
                  const detailHref = viewToPathname({
                    name: 'article-detail',
                    slug: article.slug,
                  });
                  const isBerita = article.tipe === 'berita';
                  return (
                    <ScrollReveal
                      key={article.id}
                      delayMs={idx * 70}
                      className={`group flex flex-col gap-4 ${
                        idx === 1 ? 'md:pl-10 lg:pl-12 md:border-l md:border-slate-200/85' : ''
                      }`}
                    >
                      <a
                        href={detailHref}
                        onClick={openArticle(article.slug)}
                        className="block aspect-[16/9] rounded-2xl overflow-hidden bg-slate-100"
                      >
                        <ResilientImage
                          src={article.foto}
                          alt={article.judul}
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                          fallbackTitle={article.judul}
                        />
                      </a>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                        <span className="font-mono text-slate-400 tabular-nums">
                          {String(idx + 2).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <TypeLabel isBerita={isBerita} isEn={isEn} />
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="tabular-nums">
                          {formatTanggalIndonesia(article.tanggal)}
                        </span>
                      </div>

                      <h3 className="font-display text-xl sm:text-[1.45rem] font-extrabold leading-[1.26] text-[#0b1f50]">
                        <a
                          href={detailHref}
                          onClick={openArticle(article.slug)}
                          className="group-hover:text-[var(--color-primary)] transition-colors"
                        >
                          {tr(article.judul)}
                        </a>
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {tr(getExcerpt(article.isi, 155))}
                      </p>

                      <div className="mt-auto pt-2 flex items-center justify-between gap-3 text-xs">
                        <span className="text-slate-500 font-medium truncate">
                          {article.penulis} · {estimateReadMinutes(article.isi)}{' '}
                          {isEn ? 'min' : 'mnt'}
                        </span>
                        <a
                          href={detailHref}
                          onClick={openArticle(article.slug)}
                          className="inline-flex items-center gap-1 font-extrabold text-[#0b1f50] group-hover:text-[#b45309] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>
                            {isBerita
                              ? isEn ? 'Read News' : 'Baca Berita'
                              : isEn ? 'Read Article' : 'Baca Artikel'}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            )}

            {/* 3. INDEKS LEDGER TIPOGRAFI (Baris Elegan Bernomor + Thumbnail Kanan) */}
            {ledgerItems.length > 0 && (
              <div className="pt-10">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#0b1f50]/15">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#0b1f50]">
                    {isEn ? 'Archive Index' : 'Indeks Arsip Lengkap'}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {filteredItems.length} {isEn ? 'entries' : 'publikasi'}
                  </p>
                </div>

                <ol className="divide-y divide-slate-200/85">
                  {ledgerItems.map((article, idx) => {
                    const indexNumber = String(ledgerStartNumber + idx).padStart(2, '0');
                    const detailHref = viewToPathname({
                      name: 'article-detail',
                      slug: article.slug,
                    });
                    const isBerita = article.tipe === 'berita';
                    return (
                      <ScrollReveal key={article.id} delayMs={(idx % 4) * 40}>
                        <li className="group py-7 sm:py-8">
                          <a
                            href={detailHref}
                            onClick={openArticle(article.slug)}
                            className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-7 items-center"
                          >
                            {/* Nomor Indeks Tipografi */}
                            <div className="hidden md:flex md:col-span-1 items-start self-start pt-1">
                              <span className="font-mono text-lg font-extrabold text-slate-300 group-hover:text-[#ff9408] tabular-nums transition-colors">
                                {indexNumber}
                              </span>
                            </div>

                            {/* Konten Teks */}
                            <div className="md:col-span-8 space-y-2 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                                <span className="md:hidden font-mono text-[#ff9408] tabular-nums">
                                  {indexNumber}
                                </span>
                                <TypeLabel isBerita={isBerita} isEn={isEn} />
                                <span aria-hidden="true" className="text-slate-300">
                                  ·
                                </span>
                                <span className="text-[#0b1f50]">
                                  {t.articlesPage.catLabels[article.kategori]}
                                </span>
                                <span aria-hidden="true" className="text-slate-300">
                                  ·
                                </span>
                                <span className="tabular-nums">
                                  {formatTanggalIndonesia(article.tanggal)}
                                </span>
                              </div>

                              <h3 className="font-display text-lg sm:text-xl font-extrabold leading-snug text-[#0b1f50] group-hover:text-[var(--color-primary)] transition-colors">
                                {tr(article.judul)}
                              </h3>

                              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 max-w-2xl">
                                {tr(getExcerpt(article.isi, 130))}
                              </p>

                              <div className="pt-1 flex items-center gap-3 text-xs text-slate-500 font-medium">
                                <span className="truncate">{article.penulis}</span>
                                <span aria-hidden="true" className="text-slate-300">
                                  ·
                                </span>
                                <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
                                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                  {estimateReadMinutes(article.isi)} {isEn ? 'min' : 'mnt'}
                                </span>
                                <span className="ml-2 inline-flex items-center gap-1 font-extrabold text-[#b45309] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shrink-0">
                                  <span>{isEn ? 'Read' : 'Baca'}</span>
                                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                              </div>
                            </div>

                            {/* Thumbnail Lanskap Kanan */}
                            <div className="md:col-span-3">
                              <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/75">
                                <ResilientImage
                                  src={article.foto}
                                  alt={article.judul}
                                  className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500"
                                  fallbackTitle={article.judul}
                                />
                              </div>
                            </div>
                          </a>
                        </li>
                      </ScrollReveal>
                    );
                  })}
                </ol>
              </div>
            )}

            {/* Paginasi */}
            <div className="pt-10">
              <SquarePagination
                currentPage={paged.safePage}
                totalPages={paged.totalPages}
                lang={lang}
                totalItems={filteredItems.length}
                itemLabel={isEn ? 'updates' : 'kabar & artikel'}
                ariaLabel={
                  isEn
                    ? 'News and articles pagination'
                    : 'Halaman kabar dan artikel'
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
          </div>
        )}
      </section>
    </div>
  );
}
