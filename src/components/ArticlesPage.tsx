// # File halaman Arsip Artikel & Berita (/artikel): memisahkan Artikel Terbaru (bento asimetris kanan/kiri) dan Berita Kampus dengan paginasi kotak
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Search,
  Tag,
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

const ITEMS_PER_PAGE = 6;

function handleTiltMove(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  el.style.setProperty('--rx', `${((0.5 - y) * 4.5).toFixed(2)}deg`);
  el.style.setProperty('--ry', `${((x - 0.5) * 5.5).toFixed(2)}deg`);
  el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
  el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
}

function handleTiltLeave(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
  el.style.setProperty('--gx', '50%');
  el.style.setProperty('--gy', '50%');
}

function WideOverlayCard({
  article,
  catLabel,
  titleText,
  onNavigate,
}: {
  article: Article;
  catLabel: string;
  titleText: string;
  onNavigate: (view: AppView) => void;
}) {
  const detailView: AppView = { name: 'article-detail', slug: article.slug };
  const detailHref = viewToPathname(detailView);

  return (
    <article
      onMouseMove={handleTiltMove}
      onMouseLeave={handleTiltLeave}
      className="tilt-3d-card lg:col-span-2 group relative rounded-2xl overflow-hidden border border-slate-200/80 hover:border-[#ffb72b]/55 bg-[#061332] min-h-[290px] sm:min-h-[320px] shadow-[0_14px_34px_-18px_rgba(11,31,84,0.38)] hover:shadow-[0_24px_48px_-20px_rgba(11,31,84,0.48)] flex flex-col justify-end"
    >
      <a
        href={detailHref}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(detailView);
        }}
        className="absolute inset-0 block"
        aria-label={titleText}
      >
        <ResilientImage
          src={article.foto}
          alt={article.judul}
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
          fallbackTitle={article.judul}
        />
        <div
          className="absolute inset-0 editorial-photo-scrim"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 tilt-3d-sheen pointer-events-none"
          aria-hidden="true"
        />
      </a>

      <div className="relative z-10 p-5 sm:p-6 space-y-2 text-white pointer-events-none">
        <span
          aria-hidden="true"
          className="block w-10 h-[2px] rounded-full bg-[#ffb72b]"
        />
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-wide text-[#FFE2B5]">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Calendar className="w-3 h-3" aria-hidden="true" />
            {formatTanggalIndonesia(article.tanggal)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Tag className="w-3 h-3" aria-hidden="true" />
            {catLabel}
          </span>
        </div>
        <h3 className="font-display text-lg sm:text-xl font-bold leading-snug line-clamp-2 text-white group-hover:text-[#FFE2B5] transition-colors">
          {titleText}
        </h3>
      </div>
    </article>
  );
}

function CompactArticleCard({
  article,
  catLabel,
  titleText,
  indexLabel,
  readLabel,
  onNavigate,
}: {
  article: Article;
  catLabel: string;
  titleText: string;
  indexLabel?: string;
  readLabel?: string;
  onNavigate: (view: AppView) => void;
}) {
  const detailView: AppView = { name: 'article-detail', slug: article.slug };
  const detailHref = viewToPathname(detailView);
  const openArticle = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(detailView);
  };

  return (
    <article className="top-rule-sweep hover-lift-card lg:col-span-1 group bg-white rounded-2xl border border-slate-200/90 hover:border-[#1e56d9]/40 shadow-[0_6px_20px_-16px_rgba(11,31,84,0.2)] flex flex-col">
      <a
        href={detailHref}
        onClick={openArticle}
        className="relative block aspect-[16/10] bg-slate-100 overflow-hidden"
      >
        <ResilientImage
          src={article.foto}
          alt={article.judul}
          className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
          fallbackTitle={article.judul}
        />
        {indexLabel && (
          <span
            aria-hidden="true"
            className="absolute top-3 left-3 font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded bg-[#061332]/75 text-[#ffd166] backdrop-blur-sm"
          >
            {indexLabel}
          </span>
        )}
      </a>
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-col gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <span className="inline-flex items-center gap-1 tabular-nums text-[#8a3a18]">
              <Calendar className="w-3 h-3" aria-hidden="true" />
              {formatTanggalIndonesia(article.tanggal)}
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--color-primary)]">
              <Tag className="w-3 h-3" aria-hidden="true" />
              {catLabel}
            </span>
          </div>
          <h3 className="font-display text-[15px] font-bold leading-snug line-clamp-3">
            <a
              href={detailHref}
              onClick={openArticle}
              className="text-[var(--color-ink)] hover:text-[var(--color-primary)] group-hover:text-[var(--color-primary)] transition-colors"
            >
              {titleText}
            </a>
          </h3>
        </div>
        {readLabel && (
          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-slate-500">
            <span className="tabular-nums">{readLabel}</span>
            <ArrowRight
              className="w-3.5 h-3.5 text-[var(--color-primary)] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
              aria-hidden="true"
            />
          </div>
        )}
      </div>
    </article>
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
  const [selectedCategory, setSelectedCategory] = useState<
    ArticleCategory | 'Semua'
  >('Semua');
  const [articlePage, setArticlePage] = useState(1);
  const [newsPage, setNewsPage] = useState(1);

  const artikelSectionRef = useRef<HTMLElement | null>(null);
  const beritaSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setArticlePage(1);
    setNewsPage(1);
  }, [query, selectedCategory]);

  const filteredArtikel = useMemo(
    () =>
      filterArticles(articles, {
        status: 'terbit',
        type: 'artikel',
        category: selectedCategory,
        query,
      }),
    [articles, selectedCategory, query],
  );

  const filteredBerita = useMemo(
    () =>
      filterArticles(articles, {
        status: 'terbit',
        type: 'berita',
        category: selectedCategory,
        query,
      }),
    [articles, selectedCategory, query],
  );

  const artikelPaged = useMemo(
    () => paginateItems(filteredArtikel, articlePage, ITEMS_PER_PAGE),
    [filteredArtikel, articlePage],
  );

  const beritaPaged = useMemo(
    () => paginateItems(filteredBerita, newsPage, ITEMS_PER_PAGE),
    [filteredBerita, newsPage],
  );

  const textsToTranslate = useMemo(
    () => [
      ...artikelPaged.pageItems.flatMap((a) => [a.judul, getExcerpt(a.isi, 110)]),
      ...beritaPaged.pageItems.flatMap((a) => [a.judul, getExcerpt(a.isi, 110)]),
    ],
    [artikelPaged.pageItems, beritaPaged.pageItems],
  );
  const tr = useAutoTranslator(lang, textsToTranslate);

  const handleReset = () => {
    setQuery('');
    setSelectedCategory('Semua');
  };

  // Baris 1: 2 kartu ringkas di KIRI + 1 kartu foto lebar di KANAN (dibalik sesuai permintaan)
  const row1 = artikelPaged.pageItems.slice(0, 3);
  const row1Wide = row1.length === 3 ? row1[2] : row1[row1.length - 1];
  const row1Compact = row1.length === 3 ? row1.slice(0, 2) : row1.slice(0, -1);

  // Baris 2: 1 kartu foto lebar di KIRI + 2 kartu ringkas di KANAN
  const row2 = artikelPaged.pageItems.slice(3, 6);
  const row2Wide = row2[0];
  const row2Compact = row2.slice(1, 3);

  return (
    <div className="editorial-grid-bg min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Banner Header dengan Foto Gedung Jayabaya */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-kampus-pulomas.png"
          objectPositionClass="object-[center_35%]"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-[108px] sm:pt-[120px] lg:pt-[148px] pb-14 sm:pb-16 animate-fade-up">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFE2B5]">
                {isEn ? 'Articles & Campus News' : 'Artikel & Berita Kampus'}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold hero-gradient-text">
                {t.articlesPage.title}
              </h1>
              <p className="text-sm sm:text-[15px] text-[var(--color-soft)]/90 leading-relaxed">
                {isEn
                  ? 'Featured faculty articles and official campus news presented in separate sections.'
                  : 'Tulisan wawasan fakultas dan kabar kegiatan kampus disajikan dalam dua bagian terpisah agar mudah dibaca.'}
              </p>
            </div>

            <div className="flex items-center gap-5 font-mono text-xs sm:text-sm text-[#FFE2B5] tabular-nums shrink-0">
              <span>
                <strong className="text-white">{filteredArtikel.length}</strong>{' '}
                {isEn ? 'articles' : 'artikel'}
              </span>
              <span className="h-3.5 w-px bg-white/30" aria-hidden="true" />
              <span>
                <strong className="text-white">{filteredBerita.length}</strong>{' '}
                {isEn ? 'news' : 'berita'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Kategori & Pencarian Terpadu */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label={t.articlesPage.title}
            className="flex items-center gap-6 overflow-x-auto"
          >
            {(['Semua', ...ARTICLE_CATEGORIES] as const).map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative py-2 text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-[var(--color-primary-dark)] font-bold'
                      : 'text-slate-500 hover:text-slate-900 font-medium'
                  }`}
                >
                  {t.articlesPage.catLabels[cat]}
                  {isSelected && (
                    <motion.span
                      layoutId="articles-page-tab-underline"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[var(--color-accent)]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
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
                isEn ? 'Search articles or news...' : 'Cari artikel atau berita...'
              }
              className="w-full pl-10 pr-3.5 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 bg-white text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[var(--color-primary)] outline-none"
            />
          </div>
        </div>
      </div>

      {/* Bagian 1: Artikel Terbaru (Grid Asimetris: Baris 1 kartu lebar di KANAN, Baris 2 di KIRI) */}
      <section
        ref={artikelSectionRef}
        id="artikel-terbaru"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8"
      >
        <ScrollReveal className="flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0e296b]">
              {isEn ? 'Latest ' : 'Artikel '}
              <span className="text-[var(--color-accent)]">
                {isEn ? 'Articles' : 'Terbaru'}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {isEn
                ? 'In-depth academic features, student achievements, and opinion pieces.'
                : 'Tulisan mendalam, sorotan akademik, dan capaian sivitas akademika.'}
            </p>
          </div>
          <p className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
            {filteredArtikel.length} {isEn ? 'items' : 'artikel'}
          </p>
        </ScrollReveal>

        {filteredArtikel.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-700">
              {isEn
                ? 'No articles match your current filter.'
                : 'Belum ada artikel yang cocok dengan filter atau pencarian ini.'}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="btn-pill-cta px-5 py-2 text-xs font-bold cursor-pointer"
            >
              {t.articlesPage.resetBtn}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Baris 1: 3 kartu pakai bento asimetris (2 ringkas kiri + 1 lebar kanan); 1–2 kartu tetap memenuhi lebar baris */}
            {row1.length === 1 && (
              <div className="grid grid-cols-1 gap-5 lg:gap-6">
                <WideOverlayCard
                  article={row1[0]}
                  catLabel={t.articlesPage.catLabels[row1[0].kategori]}
                  titleText={tr(row1[0].judul)}
                  onNavigate={onNavigate}
                />
              </div>
            )}
            {row1.length === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-stretch">
                {row1.map((article, idx) => (
                  <CompactArticleCard
                    key={article.id}
                    article={article}
                    catLabel={t.articlesPage.catLabels[article.kategori]}
                    titleText={tr(article.judul)}
                    indexLabel={String((artikelPaged.safePage - 1) * ITEMS_PER_PAGE + idx + 1).padStart(2, '0')}
                    readLabel={`${estimateReadMinutes(article.isi)} ${t.articlesPage.readMinutes}`}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            )}
            {row1.length === 3 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
                {row1Compact.map((article, idx) => (
                  <CompactArticleCard
                    key={article.id}
                    article={article}
                    catLabel={t.articlesPage.catLabels[article.kategori]}
                    titleText={tr(article.judul)}
                    indexLabel={String((artikelPaged.safePage - 1) * ITEMS_PER_PAGE + idx + 1).padStart(2, '0')}
                    readLabel={`${estimateReadMinutes(article.isi)} ${t.articlesPage.readMinutes}`}
                    onNavigate={onNavigate}
                  />
                ))}
                {row1Wide && (
                  <WideOverlayCard
                    article={row1Wide}
                    catLabel={t.articlesPage.catLabels[row1Wide.kategori]}
                    titleText={tr(row1Wide.judul)}
                    onNavigate={onNavigate}
                  />
                )}
              </div>
            )}

            {/* Baris 2: 3 kartu pakai bento asimetris (1 lebar kiri + 2 ringkas kanan); 1–2 kartu tetap memenuhi lebar baris */}
            {row2.length === 1 && (
              <div className="grid grid-cols-1 gap-5 lg:gap-6">
                <WideOverlayCard
                  article={row2[0]}
                  catLabel={t.articlesPage.catLabels[row2[0].kategori]}
                  titleText={tr(row2[0].judul)}
                  onNavigate={onNavigate}
                />
              </div>
            )}
            {row2.length === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-stretch">
                {row2.map((article, idx) => (
                  <CompactArticleCard
                    key={article.id}
                    article={article}
                    catLabel={t.articlesPage.catLabels[article.kategori]}
                    titleText={tr(article.judul)}
                    indexLabel={String((artikelPaged.safePage - 1) * ITEMS_PER_PAGE + idx + 4).padStart(2, '0')}
                    readLabel={`${estimateReadMinutes(article.isi)} ${t.articlesPage.readMinutes}`}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            )}
            {row2.length === 3 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
                {row2Wide && (
                  <WideOverlayCard
                    article={row2Wide}
                    catLabel={t.articlesPage.catLabels[row2Wide.kategori]}
                    titleText={tr(row2Wide.judul)}
                    onNavigate={onNavigate}
                  />
                )}
                {row2Compact.map((article, idx) => (
                  <CompactArticleCard
                    key={article.id}
                    article={article}
                    catLabel={t.articlesPage.catLabels[article.kategori]}
                    titleText={tr(article.judul)}
                    indexLabel={String((artikelPaged.safePage - 1) * ITEMS_PER_PAGE + idx + 5).padStart(2, '0')}
                    readLabel={`${estimateReadMinutes(article.isi)} ${t.articlesPage.readMinutes}`}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            )}

            <SquarePagination
              currentPage={artikelPaged.safePage}
              totalPages={artikelPaged.totalPages}
              lang={lang}
              totalItems={filteredArtikel.length}
              itemLabel={isEn ? 'articles' : 'artikel'}
              ariaLabel={isEn ? 'Articles pagination' : 'Halaman artikel'}
              onChange={(nextPage) => {
                setArticlePage(nextPage);
                artikelSectionRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }}
            />
          </div>
        )}
      </section>

      {/* Bagian 2: Berita Kampus (Dipisah Tegas dari Artikel) */}
      <section
        ref={beritaSectionRef}
        id="berita-kampus"
        className="bg-white border-t border-slate-200"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
          <ScrollReveal className="flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="space-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0e296b]">
                {isEn ? 'Campus ' : 'Berita '}
                <span className="text-[var(--color-accent)]">
                  {isEn ? 'News' : 'Kampus'}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                {isEn
                  ? 'Latest announcements, activities, and event reports around campus.'
                  : 'Kabar kegiatan, liputan acara, dan informasi terbaru seputar kampus.'}
              </p>
            </div>
            <p className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
              {filteredBerita.length} {isEn ? 'news' : 'berita'}
            </p>
          </ScrollReveal>

          {filteredBerita.length === 0 ? (
            <div className="bg-[#f8faff] border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-700">
                {isEn
                  ? 'No campus news match your current filter.'
                  : 'Belum ada berita kampus yang cocok dengan filter atau pencarian ini.'}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="btn-pill-cta px-5 py-2 text-xs font-bold cursor-pointer"
              >
                {t.articlesPage.resetBtn}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
                {beritaPaged.pageItems.map((article, idx) => {
                  const detailView: AppView = {
                    name: 'article-detail',
                    slug: article.slug,
                  };
                  const detailHref = viewToPathname(detailView);
                  const openArticle = (e: React.MouseEvent<HTMLAnchorElement>) => {
                    e.preventDefault();
                    onNavigate(detailView);
                  };
                  const itemNum = String(
                    (beritaPaged.safePage - 1) * ITEMS_PER_PAGE + idx + 1,
                  ).padStart(2, '0');

                  return (
                    <article
                      key={article.id}
                      className="ledger-row-accent hover-lift-card group bg-[#f8faff] hover:bg-white rounded-2xl border border-slate-200/90 hover:border-[#1e56d9]/40 overflow-hidden flex flex-col sm:flex-row items-stretch transition-colors"
                    >
                      <a
                        href={detailHref}
                        onClick={openArticle}
                        className="relative sm:w-48 lg:w-52 aspect-[16/10] sm:aspect-auto bg-slate-100 overflow-hidden shrink-0"
                      >
                        <ResilientImage
                          src={article.foto}
                          alt={article.judul}
                          className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500"
                          fallbackTitle={article.judul}
                        />
                        <span
                          aria-hidden="true"
                          className="absolute top-2.5 left-2.5 font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded bg-[#061332]/75 text-[#ffd166] backdrop-blur-sm"
                        >
                          {itemNum}
                        </span>
                      </a>

                      <div className="p-5 flex-1 flex flex-col justify-between gap-3.5 min-w-0">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wide text-slate-500">
                            <span className="font-bold text-[var(--color-primary)]">
                              {t.articlesPage.catLabels[article.kategori]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatTanggalIndonesia(article.tanggal)}
                            </span>
                          </div>

                          <h3 className="font-display text-base sm:text-[17px] font-bold leading-snug line-clamp-2">
                            <a
                              href={detailHref}
                              onClick={openArticle}
                              className="text-[var(--color-ink)] hover:text-[var(--color-primary)] group-hover:text-[var(--color-primary)] transition-colors"
                            >
                              {tr(article.judul)}
                            </a>
                          </h3>

                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                            {tr(getExcerpt(article.isi, 105))}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-200/75 flex items-center justify-between gap-3 text-xs text-slate-500">
                          <span className="truncate font-mono text-[11px] tabular-nums">
                            {estimateReadMinutes(article.isi)}{' '}
                            {t.articlesPage.readMinutes}
                          </span>
                          <a
                            href={detailHref}
                            onClick={openArticle}
                            className="inline-flex items-center gap-1 font-bold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] whitespace-nowrap shrink-0"
                          >
                            <span>{isEn ? 'Read' : 'Baca'}</span>
                            <ArrowRight
                              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <SquarePagination
                currentPage={beritaPaged.safePage}
                totalPages={beritaPaged.totalPages}
                lang={lang}
                totalItems={filteredBerita.length}
                itemLabel={isEn ? 'news' : 'berita'}
                ariaLabel={isEn ? 'Campus news pagination' : 'Halaman berita kampus'}
                onChange={(nextPage) => {
                  setNewsPage(nextPage);
                  beritaSectionRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                }}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
