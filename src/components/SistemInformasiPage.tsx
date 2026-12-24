// # File halaman Prodi (/prodi/sistem-informasi): Penjelasan Sistem Informasi (definisi dan perbandingan) serta Prospek Kerja & Disclaimer
import { Briefcase, CheckCircle2, Compass, Info } from 'lucide-react';
import { getTranslation, type SiteLang } from '../utils/i18n';
import {
  PortalCardCircuitCorner,
  SiliconChipWatermark,
  TechCornerSheen,
} from './CircuitBackdrop';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ScrollReveal } from './ScrollReveal';
import { TiltCard } from './TiltCard';

interface SistemInformasiPageProps {
  lang?: SiteLang;
}

export function SistemInformasiPage({ lang = 'id' }: SistemInformasiPageProps) {
  const t = getTranslation(lang);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-4rem)]">
      {/* Header dengan Foto Laboratorium Fakultas */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/lab-software-fik.jpg"
          objectPositionClass="object-[center_40%]"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[104px] sm:pt-[114px] lg:pt-[144px] pb-14 sm:pb-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end animate-fade-up">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFE2B5]">
                {t.prodi.eyebrow}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold hero-gradient-text leading-[1.1] tracking-tight">
                {t.prodi.title}
              </h1>
              <p className="text-sm sm:text-base text-[var(--color-soft)]/95 leading-relaxed max-w-2xl">
                {t.prodi.subtitle}
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('penjelasan-si')}
                  className="btn-pill-cta px-5 py-2.5 text-xs font-bold cursor-pointer"
                >
                  {lang === 'en'
                    ? '1. About Information Systems'
                    : '1. Penjelasan Sistem Informasi'}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('prospek-kerja-si')}
                  className="rounded-full bg-white/10 hover:bg-white/20 border border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  {lang === 'en'
                    ? '2. Career Prospects & Disclaimer'
                    : '2. Prospek Kerja & Disclaimer'}
                </button>
              </div>
            </div>

            <div className="relative overflow-hidden lg:col-span-4 tech-glass-card rounded-[1.75rem] p-6 group">
              <span
                className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-blue-200/55 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <TechCornerSheen tone="dark" />
              <PortalCardCircuitCorner />
              <dl className="relative z-10 divide-y divide-white/15 text-sm">
                <div className="py-2.5 first:pt-0 flex items-center justify-between gap-4">
                  <dt className="text-[var(--color-soft)]/85">
                    {t.prodi.degreeLabel}
                  </dt>
                  <dd className="font-bold text-white">S.Kom.</dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-[var(--color-soft)]/85">
                    {t.prodi.creditLabel}
                  </dt>
                  <dd className="font-mono font-semibold text-white tabular-nums">
                    {t.prodi.creditValue}
                  </dd>
                </div>
                <div className="py-2.5 last:pb-0 flex items-center justify-between gap-4">
                  <dt className="text-[var(--color-soft)]/85">
                    {t.prodi.accredLabel}
                  </dt>
                  <dd className="font-semibold text-[#FFE2B5] text-right">
                    {t.prodi.accredValue}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Bagian 1: Penjelasan Lengkap Tentang Sistem Informasi */}
      <section
        id="penjelasan-si"
        className="relative bg-white-silicon border-b border-[#0e296b]/10 overflow-hidden"
      >
        <div
          className="bg-grid-silicon absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />
        <SiliconChipWatermark />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12">
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                  {t.prodi.whatIsTag}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold heading-jayabaya-blue">
                  {t.prodi.whatIsTitle}
                </h2>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {t.prodi.whatIsP1}
                </p>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {t.prodi.whatIsP2}
                </p>
              </div>

              <div className="lg:col-span-7 bento-surface relative overflow-hidden">
                <TechCornerSheen tone="light" />
                <div className="relative z-10 px-6 py-4 bg-[#e4edfc]/80 border-b border-[var(--color-primary-dark)]/12 flex items-center justify-between gap-4">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--color-ink)]">
                    {t.prodi.compareTitle}
                  </h3>
                  <Compass
                    className="w-4 h-4 text-[var(--color-primary)] shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <div className="relative z-10 divide-y divide-[var(--color-primary-dark)]/10">
                  {t.prodi.comparisons.map((row) => (
                    <div
                      key={row.aspek}
                      className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4"
                    >
                      <div className="md:col-span-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
                          {row.aspek}
                        </p>
                      </div>
                      <div className="md:col-span-5 space-y-1">
                        <p className="text-xs font-bold text-[var(--color-ink)]">
                          {t.prodi.compareSiCol}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {row.si}
                        </p>
                      </div>
                      <div className="md:col-span-4 space-y-1">
                        <p className="text-xs font-semibold text-slate-500">
                          {t.prodi.compareCsCol}
                        </p>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {row.cs}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Bagian 2: Prospek Kerja Sistem Informasi disertai Disclaimer */}
      <section
        id="prospek-kerja-si"
        className="relative bg-white overflow-hidden"
      >
        <div
          className="bg-grid-silicon absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <ScrollReveal>
            <div className="space-y-8">
              <div className="max-w-2xl space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                  {t.prodi.careerTag}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold heading-jayabaya-blue">
                  {t.prodi.careerTitle}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {t.prodi.careerSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {t.prodi.careers.map((career) => (
                  <TiltCard key={career.id}>
                    <article className="relative overflow-hidden bento-surface bg-white h-full p-6 sm:p-7 flex flex-col justify-between gap-5 group">
                      <TechCornerSheen tone="light" />
                      <PortalCardCircuitCorner tone="light" />
                      <div className="relative z-10 space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold text-[var(--color-primary)]">
                              {career.bidang}
                            </p>
                            <h3 className="font-display text-xl font-bold text-[var(--color-primary-dark)] mt-1">
                              {career.peran}
                            </h3>
                          </div>
                          <Briefcase
                            className="w-5 h-5 text-[var(--color-primary)] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        </div>

                        <p className="text-sm text-slate-600 leading-relaxed">
                          {career.ringkasan}
                        </p>

                        <div className="pt-2 space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            {t.prodi.careerDutyHeading}
                          </p>
                          <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-700">
                            {career.tanggungJawab.map((duty) => (
                              <li key={duty} className="flex items-start gap-2">
                                <CheckCircle2
                                  className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span>{duty}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="relative z-10 pt-4 border-t border-slate-200/80 space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          {career.industri}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {t.prodi.careerToolsHeading}
                        </p>
                        <p className="font-mono text-xs font-semibold text-[var(--color-ink)]">
                          {career.perangkat.join(' · ')}
                        </p>
                      </div>
                    </article>
                  </TiltCard>
                ))}
              </div>

              <aside
                aria-label={t.prodi.disclaimerTitle}
                className="rounded-2xl bg-[#fff8ed] border border-amber-300/80 p-6 sm:p-7 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-[#9A4A00] flex items-center justify-center shrink-0 mt-0.5">
                  <Info className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#9A4A00]">
                    {t.prodi.disclaimerTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {t.prodi.disclaimerBody}
                  </p>
                </div>
              </aside>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
