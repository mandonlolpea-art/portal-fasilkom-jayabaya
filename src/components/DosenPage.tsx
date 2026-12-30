// # File halaman Dosen (/dosen): direktori dosen dengan kartu Bento, paginasi otomatis, dan tautan email resmi
import { useEffect, useMemo, useRef, useState } from 'react';
import { Mail, Search } from 'lucide-react';
import { LECTURERS } from '../data/facultyData';
import type { Lecturer } from '../types/faculty';
import { filterLecturers, paginateItems } from '../utils/articleStore';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { SiliconChipWatermark, TechCornerSheen } from './CircuitBackdrop';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';
import { SquarePagination } from './SquarePagination';

const SAMPLE_AI_PORTRAIT = '/images/dekan-hendra-wijaya.jpg';
const DOSEN_PER_PAGE = 8;

interface DosenPageProps {
  lang?: SiteLang;
  lecturers?: Lecturer[];
}

export function DosenPage({
  lang = 'id',
  lecturers = LECTURERS,
}: DosenPageProps) {
  const t = getTranslation(lang);
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const gridSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [query]);

  const filtered = useMemo(
    () =>
      filterLecturers(lecturers, {
        query,
      }),
    [lecturers, query],
  );

  const paged = useMemo(
    () => paginateItems(filtered, currentPage, DOSEN_PER_PAGE),
    [filtered, currentPage],
  );

  return (
    <div className="editorial-grid-bg min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Header Direktori Dosen dengan Foto Gedung Akademik */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-akademik-jayabaya.jpg"
          objectPositionClass="object-[center_30%]"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[104px] sm:pt-[114px] lg:pt-[144px] pb-14 sm:pb-16 animate-fade-up space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFE2B5]">
            {t.pages.dosenEyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold hero-gradient-text">
            {t.pages.dosenTitle}
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-soft)]/90 max-w-2xl leading-relaxed">
            {t.pages.dosenDesc}
          </p>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <SiliconChipWatermark />
        <div
          ref={gridSectionRef}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
        >
          <ScrollReveal>
            <div className="bento-surface rounded-[1.5rem] p-4 sm:p-5 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-slate-600">
                {t.pages.dosenCountPrefix}{' '}
                <strong className="font-mono tabular-nums text-[var(--color-primary)]">
                  {filtered.length}
                </strong>{' '}
                {t.pages.dosenCountSuffix}
              </p>

              <div className="relative w-full sm:w-80">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={
                    isEn
                      ? 'Search lecturer name or position'
                      : 'Cari nama atau jabatan dosen'
                  }
                  placeholder={
                    isEn
                      ? 'Search name, degree, expertise, or role...'
                      : 'Cari nama, gelar, keahlian, atau jabatan...'
                  }
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-full border border-[#1e56d9]/20 bg-white text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[var(--color-primary)] outline-none"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="bento-surface relative overflow-hidden rounded-[1.75rem] p-12 text-center space-y-4">
                <TechCornerSheen tone="light" />
                <p className="relative z-10 text-base font-semibold text-slate-700">
                  {isEn
                    ? 'No lecturers match your search.'
                    : 'Tidak ada dosen yang cocok dengan pencarian Anda.'}
                </p>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="relative z-10 btn-pill-cta px-5 py-2.5 text-xs font-bold cursor-pointer"
                >
                  {isEn ? 'Show All Lecturers' : 'Tampilkan Semua Dosen'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {paged.pageItems.map((lecturer) => (
                    <article
                      key={lecturer.id}
                      className="bento-surface top-rule-sweep hover-lift-card p-6 flex flex-col justify-between gap-5 group"
                    >
                      <div className="flex flex-col items-center text-center">
                        <div className="w-24 h-24 rounded-full overflow-hidden ring-2 ring-slate-200 group-hover:ring-[#ffaa22] ring-offset-2 ring-offset-white bg-slate-100 mb-4 shrink-0 transition-all duration-200">
                          <ResilientImage
                            src={lecturer.foto?.trim() || SAMPLE_AI_PORTRAIT}
                            alt={lecturer.nama}
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                            fallbackTitle={lecturer.nama}
                          />
                        </div>

                        <div className="space-y-1.5 w-full pt-4 border-t border-slate-100">
                          <h2 className="font-display text-base font-bold text-slate-900 group-hover:text-[var(--color-primary-dark)] leading-snug transition-colors">
                            {lecturer.nama}
                          </h2>
                          <p className="text-xs font-semibold text-[var(--color-primary)] leading-snug">
                            {lecturer.jabatan}
                          </p>
                          <p className="text-xs text-slate-500 pt-1 leading-relaxed">
                            {lecturer.pendidikan}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-center min-w-0">
                        <a
                          href={`mailto:${lecturer.email}`}
                          aria-label={`Email ${lecturer.nama}`}
                          title={lecturer.email}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[var(--color-primary)] transition-colors truncate max-w-full"
                        >
                          <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{lecturer.email}</span>
                        </a>
                      </div>
                    </article>
                  ))}
                </div>

                <SquarePagination
                  currentPage={paged.safePage}
                  totalPages={paged.totalPages}
                  lang={lang}
                  totalItems={filtered.length}
                  itemLabel={isEn ? 'lecturers' : 'dosen'}
                  ariaLabel={
                    isEn ? 'Lecturers pagination' : 'Halaman direktori dosen'
                  }
                  onChange={(nextPage) => {
                    setCurrentPage(nextPage);
                    gridSectionRef.current?.scrollIntoView({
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
