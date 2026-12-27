// # File halaman Layanan Digital (/layanan): tema Deep Sapphire, akses SIAKAD Mahasiswa, SIAKAD Dosen, LMS, E-Library, dan PMB Universitas Jayabaya
import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  Laptop,
  Library,
  UserCheck,
} from 'lucide-react';
import { DIGITAL_SERVICES } from '../data/facultyData';
import type { DigitalServiceItem } from '../types/faculty';
import type { AppView } from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import type { SiteLang } from '../utils/i18n';
import { CircuitBackdrop, PortalCardCircuitCorner, SiliconChipWatermark, TechCornerSheen } from './CircuitBackdrop';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ScrollReveal } from './ScrollReveal';

interface LayananPageProps {
  lang?: SiteLang;
  onNavigate: (view: AppView) => void;
}

type ServiceFilter = 'Semua' | DigitalServiceItem['kategori'];

function getServiceIcon(id: string) {
  switch (id) {
    case 'srv-siakad-mhs':
      return (
        <GraduationCap
          className="w-5 h-5 text-[var(--color-primary)] service-icon-float"
          aria-hidden="true"
        />
      );
    case 'srv-lms':
      return (
        <Laptop
          className="w-5 h-5 text-[var(--color-primary)] service-icon-pulse-bob"
          aria-hidden="true"
        />
      );
    case 'srv-siakad-dsn':
      return (
        <UserCheck
          className="w-5 h-5 text-[var(--color-primary)] service-icon-float"
          aria-hidden="true"
        />
      );
    case 'srv-elibrary':
      return (
        <Library
          className="w-5 h-5 text-[var(--color-primary)] service-icon-sway"
          aria-hidden="true"
        />
      );
    default:
      return (
        <BookOpen
          className="w-5 h-5 text-[var(--color-primary)] service-icon-float"
          aria-hidden="true"
        />
      );
  }
}

function getPmbServiceIcon(id: string) {
  if (id === 'srv-pmb-reg') {
    return (
      <Compass
        className="w-5 h-5 text-[#FFE2B5] service-icon-spin-slow"
        aria-hidden="true"
      />
    );
  }
  return (
    <Award
      className="w-5 h-5 text-[#FFE2B5] service-icon-pulse-bob"
      aria-hidden="true"
    />
  );
}

export function LayananPage({ lang = 'id', onNavigate }: LayananPageProps) {
  const isEn = lang === 'en';
  const [filter, setFilter] = useState<ServiceFilter>('Semua');

  const textsToTranslate = useMemo(
    () =>
      DIGITAL_SERVICES.flatMap((srv) => [
        srv.deskripsi,
        srv.labelTombol,
        ...srv.fiturUtama,
      ]),
    [],
  );
  const tr = useAutoTranslator(lang, textsToTranslate);

  const filterLabel = (cat: ServiceFilter) => {
    if (!isEn) return cat;
    if (cat === 'Semua') return 'All';
    if (cat === 'Mahasiswa') return 'Students';
    if (cat === 'Dosen & Riset') return 'Faculty & Research';
    return 'Admissions (PMB)';
  };

  const pmbServices = DIGITAL_SERVICES.filter(
    (s) => s.kategori === 'Pendaftaran PMB',
  );
  const academicServices = DIGITAL_SERVICES.filter(
    (s) =>
      s.kategori !== 'Pendaftaran PMB' &&
      (filter === 'Semua' || s.kategori === filter),
  );
  const showPmbSpotlight = filter === 'Semua' || filter === 'Pendaftaran PMB';

  return (
    <div className="editorial-grid-bg min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Header Layanan dengan Foto Laboratorium Fakultas */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/lab-software-fik.jpg"
          objectPositionClass="object-[center_36%]"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[104px] sm:pt-[114px] lg:pt-[144px] pb-14 sm:pb-16 animate-fade-up">
          <div className="max-w-3xl space-y-3.5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFE2B5]">
              {isEn
                ? 'Integrated Portal — Universitas Jayabaya'
                : 'Portal Terintegrasi Universitas Jayabaya'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold hero-gradient-text leading-tight">
              {isEn
                ? 'Academic Services & Digital Systems'
                : 'Layanan Akademik & Sistem Digital'}
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-soft)]/90 leading-relaxed">
              {isEn
                ? 'Unified access to Student SIAKAD, Lecturer SIAKAD, the Learning Management System (LMS), digital E-Library, and official Universitas Jayabaya Admissions (PMB).'
                : 'Akses terpusat menuju SIAKAD Mahasiswa, SIAKAD Dosen, Learning Management System (LMS), E-Library perpustakaan digital, serta portal Penerimaan Mahasiswa Baru (PMB) resmi Universitas Jayabaya.'}
            </p>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <SiliconChipWatermark />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
          {/* Filter Kategori Layanan */}
          <div className="bento-surface rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold heading-jayabaya-blue">
                {isEn
                  ? 'Directory of Systems & Campus Links'
                  : 'Direktori Sistem & Tautan Kampus'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {isEn
                  ? 'Select a user category to filter the services you need.'
                  : 'Pilih kategori pengguna untuk menyaring layanan yang Anda butuhkan.'}
              </p>
            </div>

            <div
              role="tablist"
              aria-label={
                isEn
                  ? 'Filter digital service category'
                  : 'Filter kategori layanan digital'
              }
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  'Semua',
                  'Mahasiswa',
                  'Dosen & Riset',
                  'Pendaftaran PMB',
                ] as const
              ).map((cat) => {
                const isSelected = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setFilter(cat)}
                    className={`relative px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-[var(--color-ink)] font-bold'
                        : 'bg-white text-slate-700 border border-[#1e56d9]/18 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="layanan-category-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 460,
                          damping: 36,
                        }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[var(--color-accent)] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{filterLabel(cat)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sorotan Khusus PMB Universitas Jayabaya (Kontras Deep Sapphire) */}
          {showPmbSpotlight && (
            <ScrollReveal>
              <div className="relative services-hub-bg text-white rounded-[1.75rem] border border-[#60a5fa]/35 p-6 sm:p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden group">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#ffb72b]/65 to-transparent"
                />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 480 400"
                  fill="none"
                  className="pointer-events-none select-none absolute -top-12 -right-16 w-[380px] h-auto opacity-[0.16]"
                >
                  <circle cx="310" cy="170" r="95" stroke="#7dd3fc" strokeWidth="1" strokeDasharray="4 6" />
                  <circle cx="310" cy="170" r="160" stroke="#ffb72b" strokeWidth="1" strokeDasharray="2 10" opacity="0.7" />
                  <circle cx="215" cy="170" r="3" fill="#ffd166" />
                  <circle cx="310" cy="10" r="3" fill="#7dd3fc" />
                </svg>
                <CircuitBackdrop variant="card" />
                <TechCornerSheen tone="dark" variant="featured" />
                <div className="relative z-10 lg:col-span-5 space-y-3.5">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-accent)]">
                    {isEn ? 'New Student Admissions' : 'Penerimaan Mahasiswa Baru'}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-snug hero-gradient-text">
                    {isEn
                      ? 'Apply for B.Sc. Information Systems'
                      : 'Daftar Kuliah S1 Sistem Informasi'}
                  </h3>
                  <p className="text-sm text-blue-100/90 leading-relaxed">
                    {isEn
                      ? 'Both the Regular track for high school graduates and the Recognition of Prior Learning (RPL) track for working professionals are available.'
                      : 'Tersedia jalur seleksi Reguler bagi lulusan SMA/SMK dan jalur Rekognisi Pembelajaran Lampau (RPL) untuk penyetaraan pengalaman kerja.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'beasiswa' })}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFE2B5] hover:underline pt-1 cursor-pointer"
                  >
                    <span>
                      {isEn
                        ? 'Explore KIP-Kuliah, KJMU & Yayasan Scholarships →'
                        : 'Cek Peluang Beasiswa KIP-Kuliah, KJMU & Yayasan →'}
                    </span>
                  </button>
                </div>

                <div className="relative z-10 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {pmbServices.map((pmb) => (
                    <a
                      key={pmb.id}
                      href={pmb.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative overflow-hidden glass-surface hover:border-[var(--color-accent)]/60 rounded-[1.5rem] p-5 flex flex-col justify-between gap-4 transition-colors group/card"
                    >
                      <PortalCardCircuitCorner tone="dark" />
                      <div className="relative z-10 space-y-2.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <div className="relative w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                              <span
                                className="absolute inset-0 rounded-xl border border-[#FFE2B5]/35 pointer-events-none service-ring-pulse"
                                aria-hidden="true"
                              />
                              {getPmbServiceIcon(pmb.id)}
                            </div>
                            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FFE2B5]">
                              {pmb.kode}
                            </span>
                          </div>
                          <ArrowUpRight
                            className="w-4 h-4 text-[var(--color-accent)] group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 transition-transform"
                            aria-hidden="true"
                          />
                        </div>
                        <h4 className="font-display text-lg font-bold text-[#bae6fd] group-hover/card:text-[#7dd3fc] transition-colors">
                          {pmb.nama}
                        </h4>
                        <p className="text-xs text-blue-100/85 leading-relaxed">
                          {tr(pmb.deskripsi)}
                        </p>
                      </div>
                      <span className="relative z-10 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent)]">
                        <span>{tr(pmb.labelTombol)}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          )}

          {/* Daftar Layanan Akademik: SIAKAD Mahasiswa, LMS, SIAKAD Dosen, E-Library */}
          {academicServices.length > 0 && (
            <ScrollReveal>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {academicServices.map((srv) => (
                  <article
                    key={srv.id}
                    className="bento-surface top-rule-sweep hover-lift-card rounded-[1.75rem] relative p-6 sm:p-7 flex flex-col justify-between gap-6 group"
                  >
                    <TechCornerSheen tone="light" />
                    <PortalCardCircuitCorner tone="light" />
                    <div className="relative z-10 space-y-4">
                      <div className="flex items-center gap-3.5">
                        <div className="relative w-12 h-12 rounded-2xl bg-[var(--color-soft)] border border-[#1e56d9]/18 flex items-center justify-center shrink-0">
                          <span
                            className="absolute inset-0 rounded-2xl border border-[#1e56d9]/20 pointer-events-none service-ring-pulse"
                            aria-hidden="true"
                          />
                          {getServiceIcon(srv.id)}
                        </div>
                        <div>
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--color-primary)]">
                            {srv.kode} · {filterLabel(srv.kategori)}
                          </span>
                          <h3 className="font-display text-xl font-bold text-[var(--color-primary-dark)] leading-snug">
                            {srv.nama}
                          </h3>
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {tr(srv.deskripsi)}
                      </p>

                      <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-slate-200/80">
                        {srv.fiturUtama.map((fitur) => (
                          <li
                            key={fitur}
                            className="flex items-center gap-1.5 text-xs font-medium text-slate-700"
                          >
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{tr(fitur)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="relative z-10 pt-4 border-t border-slate-200/80 flex items-center justify-between gap-4">
                      <span className="font-mono text-xs text-slate-500 truncate">
                        {srv.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                      </span>
                      <a
                        href={srv.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-pill-cta inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0"
                      >
                        <span>{tr(srv.labelTombol)}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </ScrollReveal>
          )}

          {/* Bantuan Akses SIAKAD / Akun Kampus */}
          <ScrollReveal>
            <div className="bento-surface rounded-[1.75rem] relative overflow-hidden p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 group">
              <TechCornerSheen tone="light" />
              <PortalCardCircuitCorner tone="light" />
              <div className="relative z-10 space-y-1.5 max-w-2xl">
                <h3 className="font-display text-lg sm:text-xl font-bold heading-jayabaya-blue">
                  {isEn
                    ? 'Need help with SIAKAD, E-Learning, or PMB verification?'
                    : 'Kendala Login SIAKAD, E-Learning, atau Verifikasi PMB?'}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isEn
                    ? 'Students and lecturers requiring a SIAKAD password reset or administrative assistance can contact the Faculty of Computer Science Secretariat during office hours.'
                    : 'Mahasiswa maupun dosen yang membutuhkan reset kata sandi akun SIAKAD atau informasi administrasi perkuliahan dapat menghubungi Sekretariat Fakultas Ilmu Komputer pada hari kerja.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'kontak' })}
                className="relative z-10 btn-pill-cta px-6 py-3 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isEn ? 'Contact Faculty Secretariat' : 'Hubungi Sekretariat Fakultas'}
              </button>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
