// # Halaman Baca Artikel (/artikel/:slug)
// # Kolom baca bersih tanpa ornamen garis/kabel sirkuit,
// # serta bagian "Artikel Lainnya" berlatar putih dengan kartu ringkas dan proporsional.
import { useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Article } from '../types/faculty';
import {
  estimateReadMinutes,
  filterArticles,
  formatTanggalIndonesia,
  getExcerpt,
  splitParagraphs,
  viewToPathname,
  type AppView,
} from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { PageHeaderBackdrop } from './PageHeaderBanner';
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

  const paragraphs = useMemo(
    () => (article ? splitParagraphs(article.isi) : []),
    [article],
  );
  const related = useMemo(
    () =>
      article
        ? filterArticles(allArticles, { status: 'terbit' })
            .filter((a) => a.id !== article.id)
            .slice(0, 3)
        : [],
    [allArticles, article],
  );

  // # Terjemahkan judul, keterangan foto, isi paragraf, dan artikel terkait saat mode EN aktif
  const textsToTranslate = useMemo(() => {
    if (!article) return [];
    return [
      article.judul,
      article.caption,
      ...paragraphs,
      ...related.flatMap((r) => [r.judul, getExcerpt(r.isi, 80)]),
    ];
  }, [article, paragraphs, related]);
  const tr = useAutoTranslator(lang, textsToTranslate);

  if (!article) {
    return (
      <div className="bg-slate-50 min-h-[calc(100vh-4rem)] pt-[112px] lg:pt-[152px] pb-20 px-4 sm:px-6 flex items-center justify-center">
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

  return (
    <div className="bg-white relative min-h-[calc(100vh-4rem)]">
      {/* Header artikel dengan foto Gedung Rektorat Jayabaya */}
      <div className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-rektorat-jayabaya.jpg"
          objectPositionClass="object-[center_35%]"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-[100px] sm:pt-[110px] lg:pt-[140px] pb-10 sm:pb-12 animate-fade-up">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'articles' })}
            className="btn-lift inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFE2B5] hover:text-white mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.articlesPage.backToList}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200/85 mb-3">
            <span className="font-semibold text-[var(--color-accent)]">
              {t.articlesPage.catLabels[article.kategori] ?? article.kategori}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatTanggalIndonesia(article.tanggal)}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {estimateReadMinutes(article.isi)} {t.articlesPage.readMinutes}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t.articlesPage.byAuthor} {article.penulis}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold hero-gradient-text leading-tight">
            {tr(article.judul)}
          </h1>
        </div>
      </div>

      {/* Kolom baca bersih berlatar putih lembut (tanpa garis/kabel dekoratif) */}
      <section className="bg-slate-50/70 py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-up">
          <article className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 sm:p-10 lg:p-12">
            <figure className="mb-10">
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <ResilientImage
                  src={article.foto}
                  alt={tr(article.judul)}
                  className="w-full h-full object-cover"
                  fallbackTitle={article.judul}
                />
              </div>
              {article.caption && (
                <figcaption className="text-xs font-serif italic text-slate-500 mt-2.5">
                  {tr(article.caption)}
                </figcaption>
              )}
            </figure>

            {/* Kolom teks utama dengan lebar nyaman dibaca */}
            <div className="max-w-2xl mx-auto space-y-6 text-base sm:text-[17px] text-slate-700 leading-[1.8]">
              {paragraphs.map((para, idx) => (
                <p
                  key={`${article.id}-p-${idx}`}
                  className={
                    idx === 0
                      ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-[var(--color-primary)] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none'
                      : ''
                  }
                >
                  {tr(para)}
                </p>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* Bagian Artikel Lainnya — latar putih bersih, kartu kecil & rapi */}
      {related.length > 0 && (
        <section className="bg-white text-[var(--color-ink)] border-t border-slate-200 py-12 sm:py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex items-end justify-between gap-4 mb-6">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0b1f54]">
                  {t.articlesPage.relatedTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'articles' })}
                  className="text-xs font-semibold text-[#1e56d9] hover:text-[#0b1f54] hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.articlesPage.relatedAll}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {related.map((item) => {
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
                      className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl shadow-xs hover:shadow-sm overflow-hidden flex flex-col transition-all group"
                    >
                      <a
                        href={detailHref}
                        onClick={openRelated}
                        className="block aspect-[16/9] max-h-40 bg-slate-100 overflow-hidden border-b border-slate-100"
                      >
                        <ResilientImage
                          src={item.foto}
                          alt={tr(item.judul)}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                          fallbackTitle={item.judul}
                        />
                      </a>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <p className="text-[11px] text-slate-500">
                            <span className="font-semibold text-[var(--color-primary)]">
                              {t.articlesPage.catLabels[item.kategori]}
                            </span>
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span className="tabular-nums">
                              {formatTanggalIndonesia(item.tanggal)}
                            </span>
                          </p>
                          <h3 className="font-display text-sm font-bold leading-snug line-clamp-2">
                            <a
                              href={detailHref}
                              onClick={openRelated}
                              className="text-[#0e224d] hover:text-[var(--color-primary)] transition-colors"
                            >
                              {tr(item.judul)}
                            </a>
                          </h3>
                          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                            {tr(getExcerpt(item.isi, 80))}
                          </p>
                        </div>
                        <p className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 truncate">
                          {item.penulis}
                        </p>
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
