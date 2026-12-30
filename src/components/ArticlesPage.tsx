// # Halaman Arsip Kabar & Artikel (/artikel): 1 sorotan utama horizontal + 3 kartu vertikal sejajar + daftar ringkas 2 kolom (Berita & Artikel Lainnya)
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Search,
} from 'lucide-react';
import type { Article, ArticleCategory } from '../types/faculty';
import {
  ARTICLE_CATEGORIES,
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

// 8 item per halaman: di halaman 1 = 1 Sorotan Utama Horizontal + 3 Kartu Vertikal + 4 (2x2) Berita & Artikel Lainnya
const ITEMS_PER_PAGE = 8;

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
        getExcerpt(a.isi, 210),
        getExcerpt(a.isi, 145),
      ]),
    [paged.pageItems],
  );
  const tr = useAutoTranslator(lang, textsToTranslate);

  const handleReset = () => {
    setQuery('');
    setActiveFilter('Semua');
    setSortBy('terbaru');
  };

  const isFirstShowcasePage = paged.safePage === 1 && paged.pageItems.length >= 1;
  const leadItem = isFirstShowcasePage ? paged.pageItems[0] : undefined;
  const featuredRowItems = isFirstShowcasePage ? paged.pageItems.slice(1, 4) : [];
  const otherItems = isFirstShowcasePage
    ? paged.pageItems.slice(4)
    : paged.pageItems;

  const openArticle = (slug: string) => (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    onNavigate({ name: 'article-detail', slug });
  };

  return (
    <div className="bg-[#f4f7fb] min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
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

      {/* Isi Halaman Artikel & Berita */}
      <section
        ref={listSectionRef}
        id="kabar-artikel"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14"
      >
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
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
          <div className="space-y-8">
            {/* BARIS 1: 1 Kartu Sorotan Utama Horizontal Lebar Penuh */}
            {leadItem && (() => {
              const detailHref = viewToPathname({
                name: 'article-detail',
                slug: leadItem.slug,
              });
              const categoryLabel = t.articlesPage.catLabels[leadItem.kategori];
              return (
                <ScrollReveal>
                  <article className="group relative bg-white rounded-2xl border border-slate-200/90 hover:border-[#0b1f50]/25 overflow-hidden shadow-[0_14px_34px_-24px_rgba(11,31,80,0.28)] hover:shadow-[0_20px_42px_-24px_rgba(11,31,80,0.34)] transition-all duration-300 grid grid-cols-1 lg:grid-cols-12">
                    <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto lg:min-h-[340px] bg-slate-100 overflow-hidden">
                      <ResilientImage
                        src={leadItem.foto}
                        alt={leadItem.judul}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                        fallbackTitle={leadItem.judul}
                      />
                      <span className="absolute top-4 left-4 z-10 inline-flex items-center px-3 py-1 rounded-md bg-[#ffd166] text-[#0b1f50] text-[10.5px] font-extrabold uppercase tracking-[0.08em] shadow-sm">
                        {categoryLabel}
                      </span>
                    </div>

                    <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                      <div className="space-y-3.5">
                        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#d97706]">
                          {categoryLabel}
                        </p>

                        <h2 className="font-serif text-2xl sm:text-[1.9rem] lg:text-[2.1rem] font-semibold leading-[1.22] text-[#0b1f50] tracking-[-0.015em]">
                          <a
                            href={detailHref}
                            onClick={openArticle(leadItem.slug)}
                            className="group-hover:text-[var(--color-primary)] transition-colors after:absolute after:inset-0 focus:outline-none"
                          >
                            {tr(leadItem.judul)}
                          </a>
                        </h2>

                        <p className="text-sm sm:text-[15px] text-slate-600 leading-[1.7] line-clamp-4">
                          {tr(getExcerpt(leadItem.isi, 210))}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-2">
                        <span className="text-xs sm:text-[13px] font-medium text-slate-500 tabular-nums">
                          {formatTanggalIndonesia(leadItem.tanggal)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#0b1f50] group-hover:text-[#b45309] transition-colors whitespace-nowrap">
                          <span>{isEn ? 'Read More' : 'Baca Selengkapnya'}</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })()}

            {/* BARIS 2: 3 Kartu Vertikal Sejajar */}
            {featuredRowItems.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {featuredRowItems.map((article, idx) => {
                  const detailHref = viewToPathname({
                    name: 'article-detail',
                    slug: article.slug,
                  });
                  const isBerita = article.tipe === 'berita';
                  const categoryLabel = t.articlesPage.catLabels[article.kategori];
                  return (
                    <ScrollReveal key={article.id} delayMs={idx * 60} className="flex">
                      <article className="group relative w-full bg-white rounded-2xl border border-slate-200/90 hover:border-[#0b1f50]/25 overflow-hidden shadow-[0_10px_28px_-22px_rgba(11,31,80,0.24)] hover:shadow-[0_16px_36px_-22px_rgba(11,31,80,0.3)] transition-all duration-300 flex flex-col">
                        <div className="aspect-[16/10] bg-slate-100 overflow-hidden shrink-0">
                          <ResilientImage
                            src={article.foto}
                            alt={article.judul}
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                            fallbackTitle={article.judul}
                          />
                        </div>

                        <div className="p-5 sm:p-6 flex-1 flex flex-col gap-2.5">
                          <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#d97706]">
                            {categoryLabel}
                          </p>

                          <h3 className="font-display text-base sm:text-[1.1rem] font-extrabold leading-[1.35] text-[#0b1f50] line-clamp-3">
                            <a
                              href={detailHref}
                              onClick={openArticle(article.slug)}
                              className="group-hover:text-[var(--color-primary)] transition-colors after:absolute after:inset-0 focus:outline-none"
                            >
                              {tr(article.judul)}
                            </a>
                          </h3>

                          <p className="text-xs sm:text-[13.5px] text-slate-600 leading-relaxed line-clamp-3">
                            {tr(getExcerpt(article.isi, 145))}
                          </p>

                          <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                            <span className="text-xs font-medium text-slate-500 tabular-nums truncate">
                              {formatTanggalIndonesia(article.tanggal)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0b1f50] group-hover:text-[#b45309] transition-colors whitespace-nowrap shrink-0">
                              <span>
                                {isBerita
                                  ? isEn ? 'Read News' : 'Baca Berita'
                                  : isEn ? 'Read Article' : 'Baca Artikel'}
                              </span>
                              <ArrowRight
                                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                        </div>
                      </article>
                    </ScrollReveal>
                  );
                })}
              </div>
            )}

            {/* BARIS 3: Daftar Ringkas 2 Kolom — Berita & Artikel Lainnya */}
            {otherItems.length > 0 && (
              <div className="pt-4">
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200/90">
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#0b1f50]">
                    {isEn ? 'More News & Articles' : 'Berita & Artikel Lainnya'}
                  </h2>
                  <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                    {filteredItems.length} {isEn ? 'entries' : 'publikasi'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 pt-4">
                  {otherItems.map((article, idx) => {
                    const detailHref = viewToPathname({
                      name: 'article-detail',
                      slug: article.slug,
                    });
                    const categoryLabel = t.articlesPage.catLabels[article.kategori];
                    return (
                      <ScrollReveal key={article.id} delayMs={(idx % 4) * 35}>
                        <article className="group relative py-3.5 border-b border-slate-200/75 flex items-start gap-4 hover:bg-white/80 rounded-xl px-2.5 -mx-2.5 transition-colors duration-200">
                          <div className="w-28 sm:w-32 aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0">
                            <ResilientImage
                              src={article.foto}
                              alt={article.judul}
                              className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                              fallbackTitle={article.judul}
                            />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <h3 className="font-display text-sm sm:text-[15px] font-bold leading-snug text-[#0b1f50] line-clamp-2">
                              <a
                                href={detailHref}
                                onClick={openArticle(article.slug)}
                                className="group-hover:text-[var(--color-primary)] transition-colors after:absolute after:inset-0 focus:outline-none"
                              >
                                {tr(article.judul)}
                              </a>
                            </h3>

                            <p className="text-xs text-slate-500 tabular-nums">
                              {formatTanggalIndonesia(article.tanggal)}
                            </p>

                            <div>
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white border border-slate-200/90 text-[11px] font-medium text-slate-600">
                                {categoryLabel}
                              </span>
                            </div>
                          </div>
                        </article>
                      </ScrollReveal>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Paginasi */}
            <div className="pt-4">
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
