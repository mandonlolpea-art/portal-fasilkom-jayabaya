// # Halaman Baca Artikel (/artikel/:slug) — Hero horizontal 7/5 memakai foto asli artikel, progres baca GPU, tata letak 8/4 (kolom baca vertikal nyaman + sidebar sticky editorial), & navigasi prev/next
import { useMemo, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Link2,
  User,
} from 'lucide-react';
import type { Article } from '../types/faculty';
import {
  estimateReadMinutes,
  filterArticles,
  formatTanggalIndonesia,
  getArticleType,
  getExcerpt,
  splitParagraphs,
  viewToPathname,
  type AppView,
} from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface ArticleDetailPageProps {
  article: Article | undefined;
  allArticles: Article[];
  onNavigate: (view: AppView) => void;
  lang?: SiteLang;
}

export function ArticleDetailPage({
  article,
  allArticles,
  onNavigate,
  lang = 'id',
}: ArticleDetailPageProps) {
  const t = getTranslation(lang);
  const isEn = lang === 'en';
  const [copied, setCopied] = useState(false);
  const articleBodyRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: articleBodyRef,
    offset: ['start start', 'end end'],
  });
  const readingProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const publishedList = useMemo(
    () => filterArticles(allArticles, { status: 'terbit' }),
    [allArticles],
  );

  const { prevArticle, nextArticle, related } = useMemo(() => {
    if (!article) {
      return { prevArticle: undefined, nextArticle: undefined, related: [] as Article[] };
    }
    const idx = publishedList.findIndex((a) => a.id === article.id);
    const prev = idx > 0 ? publishedList[idx - 1] : undefined;
    const next =
      idx >= 0 && idx < publishedList.length - 1
        ? publishedList[idx + 1]
        : undefined;
    const others = publishedList
      .filter((a) => a.id !== article.id)
      .slice(0, 3);
    return { prevArticle: prev, nextArticle: next, related: others };
  }, [publishedList, article]);

  const paragraphs = useMemo(
    () => (article ? splitParagraphs(article.isi) : []),
    [article],
  );

  const textsToTranslate = useMemo(() => {
    if (!article) return [];
    return [
      article.judul,
      article.caption,
      ...paragraphs,
      ...(prevArticle ? [prevArticle.judul] : []),
      ...(nextArticle ? [nextArticle.judul] : []),
      ...related.flatMap((r) => [r.judul, getExcerpt(r.isi, 85)]),
    ];
  }, [article, paragraphs, prevArticle, nextArticle, related]);
  const tr = useAutoTranslator(lang, textsToTranslate);

  const handleCopyLink = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  if (!article) {
    return (
      <div className="editorial-grid-bg min-h-[calc(100vh-4rem)] pt-[116px] lg:pt-[156px] pb-20 px-4 sm:px-6 flex items-center justify-center">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs max-w-xl w-full p-8 sm:p-10 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-[var(--color-ink)]">
            {t.articlesPage.notFoundTitle}
          </h1>
          <p className="text-sm text-slate-600">
            {t.articlesPage.notFoundDesc}
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'articles' })}
            className="btn-pill-cta inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.articlesPage.backToList}</span>
          </button>
        </div>
      </div>
    );
  }

  const readMins = estimateReadMinutes(article.isi);
  const articleTypeLabel =
    getArticleType(article) === 'berita'
      ? isEn
        ? 'Campus News'
        : 'Berita Kampus'
      : isEn
        ? 'Editorial Article'
        : 'Artikel Fakultas';
  const categoryLabel =
    t.articlesPage.catLabels[article.kategori] ?? article.kategori;

  return (
    <div className="editorial-grid-bg relative min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Progres baca emas-biru tipis yang menempel di bawah header */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: readingProgress }}
        className="fixed top-0 inset-x-0 h-[3px] origin-left bg-gradient-to-r from-[#1e56d9] via-[#ffb72b] to-[#ffd166] z-[70] pointer-events-none"
      />

      {/* HERO ARTIKEL HORIZONTAL (7/5): Latar atmosferik foto asli artikel + metadata tajam + frame foto utama */}
      <header className="relative bg-[#071535] text-white border-b border-white/12 overflow-hidden">
        {/* Foto artikel sendiri sebagai latar atmosferik gelap agar tiap artikel punya nuansa unik */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <ResilientImage
            src={article.foto || '/images/gedung-rektorat-jayabaya.jpg'}
            alt=""
            className="w-full h-full object-cover object-center opacity-28 scale-105"
            fallbackTitle={article.judul}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(108deg, rgba(5, 16, 44, 0.96) 0%, rgba(9, 28, 74, 0.9) 54%, rgba(6, 19, 50, 0.86) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="bg-dot-matrix-light opacity-20 absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(rgba(147, 197, 253, 0.22) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#ffb72b]/65 to-transparent"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[108px] sm:pt-[118px] lg:pt-[148px] pb-12 lg:pb-16 animate-fade-up">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Kiri (7 kolom): Breadcrumb, Metadata, Judul, Penulis & Tombol Salin */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-blue-100/75">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'home' })}
                  className="hover:text-[#ffd166] transition-colors cursor-pointer"
                >
                  {isEn ? 'Home' : 'Beranda'}
                </button>
                <span aria-hidden="true" className="text-white/35">
                  /
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'articles' })}
                  className="hover:text-[#ffd166] transition-colors cursor-pointer"
                >
                  {isEn ? 'Articles & News' : 'Artikel & Berita'}
                </button>
                <span aria-hidden="true" className="text-white/35">
                  /
                </span>
                <span className="font-semibold text-[#ffd166]">
                  {categoryLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#061332] bg-[#ffb72b] px-2.5 py-1 rounded">
                  {categoryLabel}
                </span>
                <span className="text-xs font-medium text-[#bae6fd]">
                  {articleTypeLabel}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-white leading-[1.16] tracking-[-0.022em] [text-wrap:balance]">
                {tr(article.judul)}
              </h1>

              {/* Baris metadata horizontal bersih */}
              <div className="pt-4 border-t border-white/14 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs sm:text-[13px] text-slate-200/90">
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#ffd166]" aria-hidden="true" />
                  <span className="font-semibold text-white">{article.penulis}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#ffd166]" aria-hidden="true" />
                  <span>{formatTanggalIndonesia(article.tanggal)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#ffd166]" aria-hidden="true" />
                  <span>
                    {readMins} {t.articlesPage.readMinutes}
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'articles' })}
                  className="btn-lift inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/22 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.articlesPage.backToList}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="btn-lift inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#061332] bg-[#ffd166] hover:bg-[#ffb72b] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isEn ? 'Link Copied' : 'Tautan Tersalin'}</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isEn ? 'Copy Link' : 'Salin Tautan'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Kanan (5 kolom): Bingkai Foto Utama Artikel 16:10 Tajam dengan Siku Emas */}
            <div className="lg:col-span-5">
              <figure className="relative p-2 rounded-2xl bg-white/[0.06] border border-white/18 shadow-[0_24px_56px_-22px_rgba(0,0,0,0.72)]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 -left-1 w-5 h-5 border-l-2 border-t-2 border-[#ffb72b]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1 -right-1 w-5 h-5 border-r-2 border-b-2 border-[#ffb72b]"
                />
                <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#0b1f50]">
                  <ResilientImage
                    src={article.foto}
                    alt={tr(article.judul)}
                    className="w-full h-full object-cover"
                    fallbackTitle={article.judul}
                  />
                </div>
                {article.caption && (
                  <figcaption className="px-2 pt-2.5 pb-1 text-[11px] font-serif italic text-slate-200/85 leading-snug">
                    {tr(article.caption)}
                  </figcaption>
                )}
              </figure>
            </div>
          </div>
        </div>
      </header>

      {/* ISI UTAMA 2-KOLOM (8/4): Kolom baca vertikal nyaman + Sidebar sticky editorial kanan */}
      <section ref={articleBodyRef} className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Kolom Baca Utama (8 kolom, lebar teks terkendali agar mata nyaman) */}
            <article className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl shadow-[0_12px_32px_-24px_rgba(11,31,84,0.22)] p-6 sm:p-10 lg:p-12 animate-fade-up">
              <div className="max-w-[68ch] mx-auto space-y-6 text-base sm:text-[17.5px] text-slate-700 leading-[1.85] font-serif">
                {paragraphs.map((para, idx) => (
                  <p
                    key={`${article.id}-p-${idx}`}
                    className={
                      idx === 0
                        ? 'first-letter:text-[2.95rem] sm:first-letter:text-[3.35rem] first-letter:font-serif first-letter:font-bold first-letter:text-[#0b1f50] first-letter:float-left first-letter:mr-2 first-letter:mt-0.5 first-letter:leading-[0.82]'
                        : ''
                    }
                  >
                    {tr(para)}
                  </p>
                ))}
              </div>

              {/* Penutup artikel: Info penulis & tombol salin tautan */}
              <div className="max-w-[68ch] mx-auto mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#eef4fc] border border-[#1e56d9]/20 text-[#0b1f50] flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                      {isEn ? 'Published by' : 'Diterbitkan oleh'}
                    </p>
                    <p className="text-sm font-bold text-[#0b1f50] truncate">
                      {article.penulis}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-[#0b1f50] bg-[#f1f5fb] border border-slate-200 hover:border-[#1e56d9]/40 hover:bg-[#e8effa] transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">
                        {isEn ? 'Link Copied' : 'Tautan Tersalin'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isEn ? 'Share Article' : 'Salin Tautan Artikel'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Navigasi Artikel Sebelumnya / Berikutnya */}
              {(prevArticle || nextArticle) && (
                <nav
                  aria-label={isEn ? 'Article navigation' : 'Navigasi antar artikel'}
                  className="max-w-[68ch] mx-auto mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {prevArticle ? (
                    <a
                      href={viewToPathname({
                        name: 'article-detail',
                        slug: prevArticle.slug,
                      })}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate({
                          name: 'article-detail',
                          slug: prevArticle.slug,
                        });
                      }}
                      className="group rounded-xl border border-slate-200/90 hover:border-[#1e56d9]/45 bg-[#f8faff] hover:bg-white p-4 transition-colors"
                    >
                      <p className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                        <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                        <span>{isEn ? 'Previous' : 'Sebelumnya'}</span>
                      </p>
                      <p className="mt-1.5 font-display text-sm font-bold text-[#0b1f50] group-hover:text-[var(--color-primary)] line-clamp-2 transition-colors">
                        {tr(prevArticle.judul)}
                      </p>
                    </a>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  {nextArticle && (
                    <a
                      href={viewToPathname({
                        name: 'article-detail',
                        slug: nextArticle.slug,
                      })}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate({
                          name: 'article-detail',
                          slug: nextArticle.slug,
                        });
                      }}
                      className="group rounded-xl border border-slate-200/90 hover:border-[#1e56d9]/45 bg-[#f8faff] hover:bg-white p-4 text-right transition-colors"
                    >
                      <p className="inline-flex items-center justify-end gap-1 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                        <span>{isEn ? 'Next' : 'Berikutnya'}</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </p>
                      <p className="mt-1.5 font-display text-sm font-bold text-[#0b1f50] group-hover:text-[var(--color-primary)] line-clamp-2 transition-colors">
                        {tr(nextArticle.judul)}
                      </p>
                    </a>
                  )}
                </nav>
              )}
            </article>

            {/* Sidebar Editorial Kanan (4 kolom, sticky saat scroll desktop) */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-[104px]">
              {/* Ringkasan Detail Artikel */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-[0_10px_28px_-22px_rgba(11,31,84,0.2)] space-y-4">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)] pb-3 border-b border-slate-100">
                  {isEn ? 'Article Details' : 'Ringkasan Artikel'}
                </p>
                <dl className="space-y-3 text-xs sm:text-[13px]">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-500 shrink-0">
                      {isEn ? 'Category' : 'Kategori'}
                    </dt>
                    <dd className="font-bold text-[#0b1f50] text-right">
                      {categoryLabel}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-500 shrink-0">
                      {isEn ? 'Format' : 'Format'}
                    </dt>
                    <dd className="font-semibold text-slate-800 text-right">
                      {articleTypeLabel}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-500 shrink-0">
                      {isEn ? 'Published' : 'Tanggal Terbit'}
                    </dt>
                    <dd className="font-mono font-semibold text-slate-800 tabular-nums text-right">
                      {formatTanggalIndonesia(article.tanggal)}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-500 shrink-0">
                      {isEn ? 'Reading Time' : 'Waktu Baca'}
                    </dt>
                    <dd className="font-mono font-semibold text-slate-800 tabular-nums text-right">
                      {readMins} {t.articlesPage.readMinutes}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Baca Juga (Daftar Bernomor Ringkas) */}
              {related.length > 0 && (
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-[0_10px_28px_-22px_rgba(11,31,84,0.2)] space-y-4">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#0b1f50]">
                      {isEn ? 'Recommended' : 'Baca Juga'}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'articles' })}
                      className="text-[11px] font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                    >
                      {isEn ? 'All' : 'Semua'} &rarr;
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {related.map((item, idx) => {
                      const detailView: AppView = {
                        name: 'article-detail',
                        slug: item.slug,
                      };
                      const detailHref = viewToPathname(detailView);
                      return (
                        <a
                          key={`side-${item.id}`}
                          href={detailHref}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(detailView);
                          }}
                          className="group py-3.5 first:pt-0 last:pb-0 flex items-start gap-3"
                        >
                          <div className="w-18 aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0">
                            <ResilientImage
                              src={item.foto}
                              alt={tr(item.judul)}
                              className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-300"
                              fallbackTitle={item.judul}
                            />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <p className="text-[10.5px] font-mono text-slate-400 tabular-nums">
                              {String(idx + 1).padStart(2, '0')} ·{' '}
                              <span className="font-sans font-semibold text-[var(--color-primary)]">
                                {t.articlesPage.catLabels[item.kategori]}
                              </span>
                            </p>
                            <p className="font-display text-[13px] font-bold text-[#0b1f50] group-hover:text-[var(--color-primary)] leading-snug line-clamp-2 transition-colors">
                              {tr(item.judul)}
                            </p>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Kartu Ajakan Program Studi & PMB */}
              <div className="relative overflow-hidden services-hub-bg text-white rounded-2xl border border-white/12 p-6 space-y-3 shadow-[0_14px_30px_-18px_rgba(6,19,50,0.65)]">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#ffb72b]/80 to-transparent"
                />
                <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#ffd166]">
                  {isEn ? 'Universitas Jayabaya' : 'Program Studi Unggulan'}
                </p>
                <h2 className="font-display text-lg font-bold leading-snug">
                  {isEn
                    ? 'Explore B.Sc. Information Systems'
                    : 'Kenali S1 Sistem Informasi'}
                </h2>
                <p className="text-xs text-slate-200/85 leading-relaxed">
                  {isEn
                    ? 'Outcome-based curriculum covering enterprise systems, data analytics, and IT governance.'
                    : 'Kurikulum berbasis luaran (OBE) dengan fokus sistem enterprise, analitika data, dan tata kelola TI.'}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'sistem-informasi' })}
                    className="btn-pill-cta inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold cursor-pointer"
                  >
                    <span>{isEn ? 'View Program' : 'Lihat Prodi'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <a
                    href="https://pmb.jayabaya.ac.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-colors"
                  >
                    <span>{isEn ? 'Admissions' : 'PMB'}</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Bagian Artikel Lainnya — Grid 3 kolom horizontal terpusat sempurna */}
      {related.length > 0 && (
        <section className="bg-white text-[var(--color-ink)] border-t border-slate-200 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200 mb-8">
                <div className="space-y-1">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                    {isEn ? 'Continue Reading' : 'Lanjutkan Membaca'}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b1f50]">
                    {t.articlesPage.relatedTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'articles' })}
                  className="btn-lift inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#0b1f50] bg-[#f1f5fb] border border-slate-200 hover:border-[#1e56d9]/40 hover:text-[var(--color-primary)] cursor-pointer"
                >
                  <span>{t.articlesPage.relatedAll}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((item, idx) => {
                  const detailView: AppView = {
                    name: 'article-detail',
                    slug: item.slug,
                  };
                  const detailHref = viewToPathname(detailView);
                  const openRelated = (
                    e: React.MouseEvent<HTMLAnchorElement>,
                  ) => {
                    e.preventDefault();
                    onNavigate(detailView);
                  };
                  return (
                    <article
                      key={item.id}
                      className="top-rule-sweep hover-lift-card group bg-white border border-slate-200/90 hover:border-[#1e56d9]/40 rounded-2xl shadow-[0_6px_20px_-16px_rgba(11,31,84,0.2)] flex flex-col"
                    >
                      <a
                        href={detailHref}
                        onClick={openRelated}
                        className="relative block aspect-[16/10] bg-slate-100 overflow-hidden"
                      >
                        <ResilientImage
                          src={item.foto}
                          alt={tr(item.judul)}
                          className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                          fallbackTitle={item.judul}
                        />
                        <span
                          aria-hidden="true"
                          className="absolute top-3 left-3 font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded bg-[#061332]/75 text-[#ffd166] backdrop-blur-sm"
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </a>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3.5">
                        <div className="space-y-2">
                          <p className="text-[11px] uppercase tracking-wide text-slate-500">
                            <span className="font-bold text-[var(--color-primary)]">
                              {t.articlesPage.catLabels[item.kategori]}
                            </span>
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span className="tabular-nums">
                              {formatTanggalIndonesia(item.tanggal)}
                            </span>
                          </p>
                          <h3 className="font-display text-base font-bold leading-snug line-clamp-2">
                            <a
                              href={detailHref}
                              onClick={openRelated}
                              className="text-[#0b1f50] group-hover:text-[var(--color-primary)] transition-colors"
                            >
                              {tr(item.judul)}
                            </a>
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                            {tr(getExcerpt(item.isi, 85))}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="truncate">{item.penulis}</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 text-[var(--color-primary)] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}
    </div>
  );
}
