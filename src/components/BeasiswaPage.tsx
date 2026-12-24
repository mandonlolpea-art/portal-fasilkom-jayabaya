// # File halaman Beasiswa (/beasiswa): tema Deep Sapphire dengan akordeon kaca biru-safir interaktif
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  Landmark,
} from 'lucide-react';
import { SCHOLARSHIPS } from '../data/facultyData';
import type { ScholarshipItem } from '../types/faculty';
import type { AppView } from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import type { SiteLang } from '../utils/i18n';
import { PortalCardCircuitCorner, SiliconChipWatermark, TechCornerSheen } from './CircuitBackdrop';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ScrollReveal } from './ScrollReveal';

interface BeasiswaPageProps {
  lang?: SiteLang;
  onNavigate: (view: AppView) => void;
  scholarships?: ScholarshipItem[];
}

const FILTER_CATEGORIES: Array<'Semua' | ScholarshipItem['kategori']> = [
  'Semua',
  'Pemerintah',
  'Pemprov DKI',
  'Yayasan',
  'Swasta',
];

export function BeasiswaPage({
  lang = 'id',
  onNavigate,
  scholarships = SCHOLARSHIPS,
}: BeasiswaPageProps) {
  const isEn = lang === 'en';
  const [selectedCategory, setSelectedCategory] = useState<
    'Semua' | ScholarshipItem['kategori']
  >('Semua');
  const [openId, setOpenId] = useState<string | null>(
    scholarships[0]?.id ?? null,
  );

  const filteredScholarships = useMemo(
    () =>
      selectedCategory === 'Semua'
        ? scholarships
        : scholarships.filter((item) => item.kategori === selectedCategory),
    [scholarships, selectedCategory],
  );

  const textsToTranslate = useMemo(
    () =>
      scholarships.flatMap((item) => [
        item.nama,
        item.kategori,
        item.ringkas,
        ...item.manfaat,
        ...item.syaratUtama,
      ]),
    [scholarships],
  );
  const tr = useAutoTranslator(lang, textsToTranslate);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="bg-white-silicon min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Header dengan Foto Gedung Kampus Pulomas */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-kampus-pulomas.png"
          objectPositionClass="object-[center_42%]"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-[104px] sm:pt-[114px] lg:pt-[144px] pb-14 sm:pb-16 animate-fade-up space-y-3.5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFE2B5]">
            {isEn
              ? 'Student Affairs & Financial Support'
              : 'Kemahasiswaan & Dukungan Pendidikan'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold hero-gradient-text leading-tight">
            {isEn ? 'Student Scholarship Programs' : 'Program Beasiswa Mahasiswa'}
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-soft)]/90 max-w-2xl leading-relaxed">
            {isEn
              ? 'Official guidance for KIP-Kuliah, KJMU DKI Jakarta, Yayasan Pendidikan Jayabaya, and private/corporate partner scholarships for Faculty of Computer Science students.'
              : 'Informasi resmi dan pendampingan pengajuan beasiswa Pemerintah (KIP-Kuliah), Pemprov DKI (KJMU), Yayasan Pendidikan Jayabaya, serta Beasiswa Swasta / mitra industri bagi mahasiswa Fakultas Ilmu Komputer.'}
          </p>
        </div>
      </section>

      {/* Konten Utama: Jenis Beasiswa */}
      <section className="relative bg-white-silicon overflow-hidden">
        <div
          className="bg-grid-silicon absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />
        <SiliconChipWatermark />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <ScrollReveal>
            <div className="text-center space-y-3 mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                {isEn ? 'Active Schemes' : 'Skema Aktif'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold heading-jayabaya-blue">
                {isEn ? 'Available Scholarships' : 'Jenis Beasiswa Tersedia'}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {isEn
                  ? 'Select a scholarship program below to view coverage benefits, core requirements, and the sponsoring institution.'
                  : 'Klik masing-masing program beasiswa untuk membaca rincian manfaat, persyaratan utama, dan instansi penyelenggaranya.'}
              </p>
            </div>

            {/* Filter Kategori Beasiswa (Pemerintah, Pemprov DKI, Yayasan, Swasta) */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 mb-7">
              <div className="inline-flex flex-wrap items-center justify-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl">
                {FILTER_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  const count =
                    cat === 'Semua'
                      ? scholarships.length
                      : scholarships.filter((item) => item.kategori === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        const nextList =
                          cat === 'Semua'
                            ? scholarships
                            : scholarships.filter((item) => item.kategori === cat);
                        setOpenId(nextList[0]?.id ?? null);
                      }}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#0b2358] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                      }`}
                    >
                      {cat === 'Semua' ? (isEn ? 'All' : 'Semua') : tr(cat)}{' '}
                      <span
                        className={`font-mono text-[11px] tabular-nums ml-1 ${
                          active ? 'text-[#FFE2B5]' : 'text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Daftar Akordeon Putih Silicon Beasiswa */}
            <div className="space-y-4">
              {filteredScholarships.length === 0 ? (
                <div className="bento-surface rounded-[1.5rem] p-8 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#0b2358]">
                    {isEn
                      ? `No ${selectedCategory} scholarships listed yet.`
                      : `Belum ada program beasiswa kategori ${selectedCategory} yang terdaftar.`}
                  </p>
                  <p className="text-xs text-slate-600">
                    {isEn
                      ? 'New programs added from the Admin Dashboard will appear here automatically.'
                      : 'Program baru yang ditambahkan melalui Dashboard Admin akan tampil otomatis di sini.'}
                  </p>
                </div>
              ) : (
                filteredScholarships.map((item) => {
                  const isOpen = openId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="bento-surface relative rounded-[1.5rem] overflow-hidden group"
                    >
                    <TechCornerSheen tone="light" />
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleItem(item.id)}
                      className={`relative z-10 w-full px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                        isOpen
                          ? 'bg-mesh-sapphire text-white'
                          : 'bg-transparent text-[var(--color-ink)] hover:bg-[var(--color-soft)]/70'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                        <span className="font-display text-base sm:text-lg font-bold">
                          {tr(item.nama)}
                        </span>
                        <span
                          className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
                            isOpen ? 'text-[#FFE2B5]' : 'text-[var(--color-primary)]'
                          }`}
                        >
                          · {tr(item.kategori)}
                        </span>
                      </div>
                      <ChevronRight
                        className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                          isOpen
                            ? 'rotate-90 text-[var(--color-accent)]'
                            : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="content"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.28,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="relative z-10 overflow-hidden"
                        >
                          <div className="p-6 sm:p-7 bg-white border-t border-slate-200/80 space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-primary)]">
                                <Landmark className="w-4 h-4" aria-hidden="true" />
                                <span>
                                  {isEn ? 'Provider' : 'Penyelenggara'}:{' '}
                                  {item.penyelenggara}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C26100]">
                                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{isEn ? 'Active Program' : 'Program Aktif'}</span>
                              </span>
                            </div>

                            <p className="text-sm text-slate-600 leading-relaxed">
                              {tr(item.ringkas)}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2.5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                  {isEn ? 'Scholarship Benefits' : 'Manfaat Beasiswa'}
                                </h3>
                                <ul className="space-y-2">
                                  {item.manfaat.map((benefit) => (
                                    <li
                                      key={benefit}
                                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed"
                                    >
                                      <CheckCircle2
                                        className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                                        aria-hidden="true"
                                      />
                                      <span>{tr(benefit)}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div className="space-y-2.5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                  {isEn ? 'Core Requirements' : 'Persyaratan Utama'}
                                </h3>
                                <ul className="space-y-2">
                                  {item.syaratUtama.map((syarat, sIdx) => (
                                    <li
                                      key={syarat}
                                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                                    >
                                      <span
                                        className="font-mono text-[11px] font-bold text-[var(--color-primary)] tabular-nums pt-0.5 shrink-0"
                                        aria-hidden="true"
                                      >
                                        0{sIdx + 1}
                                      </span>
                                      <span>{tr(syarat)}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
              )}
            </div>

            {/* Kotak Bantuan Kemahasiswaan (Kontras Deep Sapphire) */}
            <div className="mt-10 bg-mesh-sapphire text-white rounded-[1.75rem] border border-[#60a5fa]/35 relative overflow-hidden p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 group">
              <div className="bg-grid-faint absolute inset-0 pointer-events-none" aria-hidden="true" />
              <SiliconChipWatermark tone="dark" />
              <TechCornerSheen tone="dark" variant="featured" />
              <PortalCardCircuitCorner tone="dark" />
              <p className="relative z-10 text-sm text-blue-100/90 leading-relaxed max-w-xl">
                {isEn
                  ? 'Prospective and current students who have questions about KIP-Kuliah, KJMU, Yayasan, or private partner scholarship documents may contact the Faculty Student Affairs Secretariat.'
                  : 'Bagi calon mahasiswa maupun mahasiswa aktif yang ingin menanyakan kelengkapan berkas beasiswa KIP-Kuliah, KJMU, Beasiswa Yayasan, atau Beasiswa Swasta, silakan hubungi bagian kemahasiswaan Fakultas Ilmu Komputer.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'kontak' })}
                className="relative z-10 btn-pill-cta inline-flex items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {isEn
                    ? 'Student Affairs & Contact'
                    : 'Layanan Kemahasiswaan & Kontak'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
