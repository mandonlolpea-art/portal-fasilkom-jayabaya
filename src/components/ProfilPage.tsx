// # File halaman Profil & Sejarah Fakultas (/profil): irama Blueprint Cool dengan sidebar kiri sticky & panel Visi Deep Sapphire
import { useMemo, useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  Compass,
  History,
  Landmark,
  MapPin,
  Target,
  Users,
} from 'lucide-react';
import {
  FACULTY_GOALS,
  FACULTY_HISTORY_MILESTONES,
  FACULTY_HISTORY_PARAGRAPHS,
  FACULTY_MISI,
  FACULTY_PROFILE_INFO,
  FACULTY_VISI,
  LECTURERS,
  STUDY_PROGRAM,
} from '../data/facultyData';
import type { FacultyProfileInfo, Lecturer } from '../types/faculty';
import type { AppView } from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import { getTranslation, type SiteLang } from '../utils/i18n';
import {
  CircuitBackdrop,
  PortalCardCircuitCorner,
  SiliconChipWatermark,
  TechCornerSheen,
} from './CircuitBackdrop';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface ProfilPageProps {
  onNavigate: (view: AppView, sectionId?: string) => void;
  lang?: SiteLang;
  lecturers?: Lecturer[];
  profile?: FacultyProfileInfo;
  visi?: string;
  misi?: string[];
  goals?: string[];
}

type ProfilSectionKey =
  | 'profil-tentang'
  | 'profil-sejarah'
  | 'profil-visi-misi'
  | 'profil-tujuan'
  | 'profil-pimpinan';

const PROFIL_SECTIONS: { id: ProfilSectionKey; labelId: string; labelEn: string }[] = [
  { id: 'profil-tentang', labelId: 'Identitas Fakultas', labelEn: 'Faculty Identity' },
  { id: 'profil-sejarah', labelId: 'Sejarah & Tonggak Waktu', labelEn: 'History & Milestones' },
  { id: 'profil-visi-misi', labelId: 'Visi & Misi Fakultas', labelEn: 'Vision & Mission' },
  { id: 'profil-tujuan', labelId: 'Tujuan Strategis', labelEn: 'Strategic Goals' },
  { id: 'profil-pimpinan', labelId: 'Pimpinan & Akreditasi', labelEn: 'Leadership & Accreditation' },
];

export function ProfilPage({
  onNavigate,
  lang = 'id',
  lecturers = LECTURERS,
  profile = FACULTY_PROFILE_INFO,
  visi = FACULTY_VISI,
  misi = FACULTY_MISI,
  goals = FACULTY_GOALS,
}: ProfilPageProps) {
  const t = getTranslation(lang);
  const isEn = lang === 'en';
  const [activeSection, setActiveSection] =
    useState<ProfilSectionKey>('profil-tentang');

  // # Kumpulkan teks dinamis profil untuk terjemahan otomatis saat mode Bahasa Inggris aktif
  const autoTexts = useMemo(
    () => [
      visi,
      ...misi,
      ...goals,
      ...FACULTY_HISTORY_PARAGRAPHS,
      ...FACULTY_HISTORY_MILESTONES.flatMap((m) => [m.judul, m.ringkas]),
      profile.akreditasiInstitusi,
    ],
    [visi, misi, goals, profile.akreditasiInstitusi],
  );
  const tr = useAutoTranslator(lang, autoTexts);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const elements = PROFIL_SECTIONS.map((sec) =>
      document.getElementById(sec.id),
    ).filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as ProfilSectionKey);
        }
      },
      { rootMargin: '-120px 0px -55% 0px', threshold: 0.05 },
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const jumpTo = (id: ProfilSectionKey) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-white-silicon min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Header Banner dengan Foto Gedung Universitas Jayabaya */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-perpustakaan-jayabaya.jpg"
          objectPositionClass="object-[center_35%]"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[104px] sm:pt-[114px] lg:pt-[144px] pb-14 sm:pb-16 animate-fade-up">
          <div className="max-w-3xl space-y-3.5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFE2B5]">
              {t.pages.profilEyebrow} · {profile.universitas}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold hero-gradient-text leading-tight">
              {t.pages.profilTitle}
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-soft)]/90 leading-relaxed">
              {t.pages.profilDesc}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content with Sticky Sidebar Navigation (overflow-x-clip keeps sticky working) */}
      <section className="relative bg-white-silicon overflow-x-clip">
        <div
          className="bg-grid-silicon absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />
        <SiliconChipWatermark />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Sticky Sidebar */}
            <aside
              aria-label={isEn ? 'Faculty profile navigation' : 'Navigasi profil fakultas'}
              className="lg:col-span-3 lg:sticky lg:top-32 space-y-4"
            >
              <div className="bento-surface relative overflow-hidden p-4">
                <TechCornerSheen tone="light" />
                <p className="relative z-10 px-3 pb-2 text-xs font-bold uppercase tracking-widest text-[var(--color-primary)] border-b border-[var(--color-primary-dark)]/10">
                  {isEn ? 'Faculty Profile' : 'Profil Fakultas'}
                </p>
                <nav className="relative z-10 mt-2 flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
                  {PROFIL_SECTIONS.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => jumpTo(item.id)}
                        className={`btn-lift flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap lg:whitespace-normal text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--color-primary)] text-white shadow-xs'
                            : 'text-slate-700 hover:bg-white/75 hover:text-[var(--color-primary)]'
                        }`}
                      >
                        <span>{isEn ? item.labelEn : item.labelId}</span>
                        <ChevronRight
                          className={`w-4 h-4 hidden lg:block shrink-0 ${
                            isActive ? 'text-[#FFD08A]' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="relative overflow-hidden bg-mesh-sapphire text-white rounded-[1.75rem] p-5 space-y-3 border border-white/15 shadow-lg">
                <CircuitBackdrop variant="card" />
                <SiliconChipWatermark tone="dark" />
                <TechCornerSheen tone="dark" />
                <PortalCardCircuitCorner />
                <p className="relative z-10 text-xs font-semibold uppercase tracking-wider text-[#FFD08A]">
                  {isEn ? 'National Accreditation Status' : 'Status Mutu Nasional'}
                </p>
                <p className="relative z-10 font-display text-lg font-bold hero-gradient-text leading-snug">
                  {tr(profile.akreditasiInstitusi)}
                </p>
                <p className="relative z-10 font-mono text-xs text-slate-200">
                  {profile.skInstitusi}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'home' }, 'sambutan')}
                  className="relative z-10 btn-lift w-full inline-flex items-center justify-between px-4 py-2.5 rounded-full bg-white/10 hover:bg-[var(--color-accent)] hover:text-[var(--color-ink)] text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <span>{isEn ? "Read Dean's Welcome" : 'Baca Sambutan Dekan'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </aside>

            {/* Right Editorial Stack */}
            <div className="lg:col-span-9 space-y-8">
              {/* 1. Identitas & Gambaran Fakultas */}
              <ScrollReveal>
                <section
                  id="profil-tentang"
                  className="scroll-mt-28 bento-surface relative overflow-hidden p-6 sm:p-8 space-y-6"
                >
                  <TechCornerSheen tone="light" variant="featured" />
                  <PortalCardCircuitCorner tone="light" />
                  <div className="relative z-10 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--color-primary)]">
                    <Building2 className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {isEn
                        ? 'Identity & Faculty Mandate'
                        : 'Identitas & Kedudukan Fakultas'}
                    </span>
                  </div>

                  <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    <div className="md:col-span-7 space-y-4">
                      <h2 className="font-display text-2xl sm:text-3xl font-bold heading-jayabaya-blue">
                        {profile.namaResmi}
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                        {isEn
                          ? `The Faculty of Computer Science is an academic unit within ${profile.universitas} dedicated to advancing higher education in enterprise information systems, business data analytics, user experience design, and information technology governance.`
                          : `Fakultas Ilmu Komputer merupakan unit pelaksana akademik di lingkungan ${profile.universitas} yang mengembangkan pendidikan tinggi di bidang sistem informasi enterprise, analitika data bisnis, desain pengalaman pengguna, serta tata kelola teknologi informasi.`}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {isEn ? (
                          <>
                            Currently, the faculty oversees the{' '}
                            <strong className="text-slate-900">
                              {STUDY_PROGRAM.jenjang} {STUDY_PROGRAM.nama} ({STUDY_PROGRAM.gelar})
                            </strong>{' '}
                            program comprising {STUDY_PROGRAM.sksTotal} credits under an Outcome-Based Education (OBE) framework at Pulomas Campus, East Jakarta.
                          </>
                        ) : (
                          <>
                            Saat ini Fakultas Ilmu Komputer membina secara fokus{' '}
                            <strong className="text-slate-900">
                              {STUDY_PROGRAM.jenjang} {STUDY_PROGRAM.nama} ({STUDY_PROGRAM.gelar})
                            </strong>{' '}
                            dengan beban studi {STUDY_PROGRAM.sksTotal} SKS berbasis Outcome-Based Education (OBE) di Kampus Pulomas, Jakarta Timur.
                          </>
                        )}
                      </p>
                    </div>

                    <div className="md:col-span-5 bg-[#e6eefc]/75 border border-[var(--color-primary-dark)]/14 rounded-xl p-4 sm:p-5 space-y-3 text-xs">
                      <div className="pb-2.5 border-b border-[var(--color-primary-dark)]/10">
                        <p className="text-slate-500">
                          {isEn ? 'University Founding Date' : 'Pendirian Universitas Induk'}
                        </p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {profile.tanggalBerdiriUnjaya}
                        </p>
                      </div>
                      <div className="pb-2.5 border-b border-[var(--color-primary-dark)]/10">
                        <p className="text-slate-500">
                          {isEn ? 'Founder of Yayasan Jayabaya' : 'Pendiri Yayasan Jayabaya'}
                        </p>
                        <p className="font-semibold text-slate-900 mt-0.5 leading-snug">
                          {profile.pendiri}
                        </p>
                      </div>
                      <div className="pb-2.5 border-b border-[var(--color-primary-dark)]/10">
                        <p className="text-slate-500">
                          {isEn ? 'Hosted Study Program' : 'Program Studi Dinaungi'}
                        </p>
                        <p className="font-semibold text-[var(--color-primary)] mt-0.5">
                          S1 Sistem Informasi ({STUDY_PROGRAM.gelar})
                        </p>
                      </div>
                      <div className="flex items-start gap-2 pt-0.5 text-slate-600">
                        <MapPin
                          className="w-3.5 h-3.5 text-[var(--color-primary)] mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{profile.kampus}</span>
                      </div>
                    </div>
                  </div>
                </section>
              </ScrollReveal>

              {/* 2. Sejarah Fakultas & Tonggak Waktu */}
              <ScrollReveal>
                <section
                  id="profil-sejarah"
                  className="scroll-mt-28 bento-surface relative overflow-hidden p-6 sm:p-8 space-y-6"
                >
                  <TechCornerSheen tone="light" />
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--color-primary)] mb-1.5">
                        <History className="w-4 h-4" aria-hidden="true" />
                        <span>{isEn ? 'Historical Trail' : 'Jejak Historis'}</span>
                      </p>
                      <h2 className="font-display text-2xl font-bold heading-jayabaya-blue">
                        {isEn
                          ? 'History of Fakultas Ilmu Komputer Universitas Jayabaya'
                          : 'Sejarah Fakultas Ilmu Komputer Universitas Jayabaya'}
                      </h2>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      1958 — 2026
                    </span>
                  </div>

                  <div className="relative z-10 space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
                    {FACULTY_HISTORY_PARAGRAPHS.map((para) => (
                      <p key={para}>{tr(para)}</p>
                    ))}
                  </div>

                  {/* Vertical Milestone Timeline */}
                  <div className="relative z-10 pt-4 border-t border-[var(--color-primary-dark)]/10">
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-5">
                      {isEn
                        ? 'Institutional Development Milestones'
                        : 'Tonggak Perkembangan Kelembagaan'}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {FACULTY_HISTORY_MILESTONES.map((ms) => (
                        <div
                          key={ms.tahun}
                          className="card-lift p-5 rounded-xl bg-[#e6eefc]/70 border border-[var(--color-primary-dark)]/12 hover:border-[var(--color-primary)]/45 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-sm font-bold text-[var(--color-primary)] tabular-nums">
                              {ms.tahun}
                            </span>
                            <Landmark
                              className="w-4 h-4 text-[var(--color-accent)] shrink-0"
                              aria-hidden="true"
                            />
                          </div>
                          <h3 className="font-display text-base font-bold text-slate-900">
                            {tr(ms.judul)}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {tr(ms.ringkas)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </ScrollReveal>

              {/* 3. Visi & Misi Fakultas */}
              <ScrollReveal>
                <section
                  id="profil-visi-misi"
                  className="scroll-mt-28 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
                >
                  <div className="lg:col-span-5 bg-mesh-sapphire text-white rounded-[1.75rem] p-6 sm:p-7 flex flex-col justify-between gap-6 relative overflow-hidden">
                    <div
                      className="bg-grid-faint absolute inset-0 pointer-events-none"
                      aria-hidden="true"
                    />
                    <CircuitBackdrop variant="card" />
                    <SiliconChipWatermark tone="dark" />
                    <TechCornerSheen tone="dark" variant="featured" />
                    <div className="relative z-10 space-y-3">
                      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#FFD08A]">
                        <Compass className="w-4 h-4" aria-hidden="true" />
                        <span>{isEn ? 'Faculty Vision 2030' : 'Visi Fakultas 2030'}</span>
                      </p>
                      <p className="font-serif text-lg leading-relaxed text-[#e0eeff]">
                        &ldquo;{tr(visi)}&rdquo;
                      </p>
                    </div>
                    <p className="relative z-10 text-xs text-slate-200 pt-4 border-t border-white/15">
                      {isEn
                        ? 'Grounded in the Tri Dharma of Higher Education: Education, Research, and Community Service.'
                        : 'Berlandaskan Tri Dharma Perguruan Tinggi: Pendidikan, Penelitian, dan Pengabdian kepada Masyarakat.'}
                    </p>
                  </div>

                  <div className="lg:col-span-7 bento-surface relative overflow-hidden p-6 sm:p-7 space-y-4">
                    <TechCornerSheen tone="light" />
                    <p className="relative z-10 text-xs font-semibold uppercase tracking-widest text-[var(--color-primary)]">
                      {isEn ? 'Faculty Mission' : 'Misi Fakultas Ilmu Komputer'}
                    </p>
                    <ol className="relative z-10 divide-y divide-[var(--color-primary-dark)]/10">
                      {misi.map((itemMisi, idx) => (
                        <li
                          key={itemMisi}
                          className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3.5"
                        >
                          <span className="font-mono text-xs font-bold text-[var(--color-primary)] tabular-nums pt-1 shrink-0">
                            0{idx + 1}.
                          </span>
                          <p className="text-sm text-slate-700 leading-relaxed">
                            {tr(itemMisi)}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </section>
              </ScrollReveal>

              {/* 4. Tujuan Strategis */}
              <ScrollReveal>
                <section
                  id="profil-tujuan"
                  className="scroll-mt-28 bento-surface relative overflow-hidden p-6 sm:p-8 space-y-5"
                >
                  <TechCornerSheen tone="light" />
                  <div className="relative z-10">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--color-primary)] mb-1.5">
                      <Target className="w-4 h-4" aria-hidden="true" />
                      <span>{isEn ? 'Strategic Direction' : 'Arah Pencapaian'}</span>
                    </p>
                    <h2 className="font-display text-2xl font-bold heading-jayabaya-blue">
                      {isEn ? 'Faculty Strategic Goals' : 'Tujuan Fakultas Ilmu Komputer'}
                    </h2>
                  </div>

                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {goals.map((goal) => (
                      <div
                        key={goal}
                        className="p-4 rounded-2xl bg-[#e6eefc]/70 border border-[var(--color-primary)]/12 flex items-start gap-3"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {tr(goal)}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </ScrollReveal>

              {/* 5. Pimpinan & Akreditasi */}
              <ScrollReveal>
                <section
                  id="profil-pimpinan"
                  className="scroll-mt-28 bento-surface relative overflow-hidden p-6 sm:p-8 space-y-6"
                >
                  <TechCornerSheen tone="light" />
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--color-primary)] mb-1.5">
                        <Award className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {isEn
                            ? 'Leadership & Academic Structure'
                            : 'Struktur Kepemimpinan & Akademik'}
                        </span>
                      </p>
                      <h2 className="font-display text-2xl font-bold heading-jayabaya-blue">
                        {isEn
                          ? 'Faculty & Program Leadership'
                          : 'Pimpinan Fakultas & Pengelola Prodi'}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'dosen' })}
                      className="btn-lift inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] cursor-pointer"
                    >
                      <span>{isEn ? 'Full Lecturer Directory' : 'Direktori Dosen Lengkap'}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {lecturers.slice(0, 4).map((dsn) => (
                      <article
                        key={dsn.id}
                        className="card-lift border border-[var(--color-primary-dark)]/14 rounded-xl p-5 bg-gradient-to-b from-[#e4edfc]/80 to-[#f7faff] flex flex-col items-center text-center"
                      >
                        <div className="w-24 h-24 rounded-full overflow-hidden ring-2 ring-[var(--color-accent)]/70 ring-offset-2 border border-[var(--color-primary)]/25 bg-slate-100 shadow-xs mb-4 shrink-0">
                          <ResilientImage
                            src={dsn.foto || '/images/avatar-kosong.png'}
                            alt={`${dsn.nama} — ${dsn.jabatan}`}
                            className="w-full h-full object-cover object-center"
                            fallbackTitle={dsn.nama}
                          />
                        </div>
                        <div className="space-y-1 flex-1 flex flex-col justify-between w-full pt-2.5 border-t border-[var(--color-primary-dark)]/10">
                          <div>
                            <h3 className="font-display text-sm font-bold text-slate-900 leading-snug">
                              {dsn.nama}
                            </h3>
                            <p className="text-xs font-semibold text-[var(--color-primary)] mt-1">
                              {dsn.jabatan}
                            </p>
                          </div>
                          <p className="text-[11px] text-slate-500 pt-2">
                            {dsn.pendidikan}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>

                  <div className="relative z-10 pt-4 border-t border-[var(--color-primary-dark)]/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Users
                        className="w-4 h-4 text-[var(--color-primary)] shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {isEn
                          ? 'Want to explore career paths and curriculum for S1 Sistem Informasi?'
                          : 'Ingin mengenal kurikulum dan prospek karier S1 Sistem Informasi?'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate({ name: 'sistem-informasi' })}
                        className="btn-pill-cta inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isEn ? 'Explore S1 Sistem Informasi' : 'Jelajahi S1 Sistem Informasi'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate({ name: 'home' }, 'sambutan')}
                        className="btn-lift inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white/80 border border-[var(--color-primary-dark)]/18 hover:bg-white rounded-full cursor-pointer"
                      >
                        <span>{isEn ? "Dean's Welcome" : 'Sambutan Dekan'}</span>
                      </button>
                    </div>
                  </div>
                </section>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
