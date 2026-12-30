// # Halaman Ikatan Alumni (/alumni & /ikatan-alumni)
// # Desain orisinal editorial modern khas Fakultas Ilmu Komputer Universitas Jayabaya
// # (berbeda dari situs referensi lain, bersih tanpa garis/kabel dekoratif).
// # Seluruh data sinkron otomatis dengan Dashboard Admin & database PostgreSQL:
// # profil organisasi, visi & misi, program, partisipasi, pengurus, kisah alumni, dan kontak.
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Mail,
  Quote,
} from 'lucide-react';
import { DEFAULT_IKATAN_ALUMNI } from '../data/facultyData';
import type { AlumniStory, IkatanAlumniConfig } from '../types/faculty';
import type { AppView } from '../utils/articleStore';
import { sortAlumniStoriesNewest } from '../utils/dateSort';
import { useAutoTranslator } from '../utils/autoTranslate';
import type { SiteLang } from '../utils/i18n';
import { ResilientImage } from './ResilientImage';

interface IkatanAlumniPageProps {
  ikatanAlumni?: IkatanAlumniConfig;
  alumniStories: AlumniStory[];
  onNavigate: (view: AppView) => void;
  lang?: SiteLang;
}

// # Tautan navigasi sub-halaman yang ringan dan jelas
const ANCHOR_ITEMS = [
  { id: 'visi-misi', idLabel: 'Profil & Visi', enLabel: 'About & Vision' },
  { id: 'program', idLabel: 'Program', enLabel: 'Programs' },
  { id: 'pengurus', idLabel: 'Pengurus', enLabel: 'Committee' },
  { id: 'kisah-alumni', idLabel: 'Kisah Alumni', enLabel: 'Stories' },
  { id: 'faq', idLabel: 'Kontak & FAQ', enLabel: 'Contact & FAQ' },
] as const;

// # Pertanyaan umum ringkas seputar jejaring alumni FIK Unjaya
const ALUMNI_FAQS = [
  {
    qId: 'Siapa yang terdaftar sebagai bagian dari jejaring alumni FIK Unjaya?',
    aId: 'Setiap lulusan Program Studi S1 Sistem Informasi Fakultas Ilmu Komputer Universitas Jayabaya lintas angkatan secara otomatis menjadi bagian dari komunitas alumni.',
    qEn: 'Who is part of the FIK Unjaya alumni network?',
    aEn: 'Every graduate of the S1 Information Systems program at Fakultas Ilmu Komputer Universitas Jayabaya across all cohorts is part of the alumni community.',
  },
  {
    qId: 'Bagaimana cara berbagi info lowongan kerja atau magang untuk mahasiswa?',
    aId: 'Anda dapat mengirimkan informasi rekrutmen atau penawaran magang bersertifikat melalui email sekretariat agar diteruskan ke mahasiswa tingkat akhir dan lulusan baru.',
    qEn: 'How can alumni share job or internship openings with students?',
    aEn: 'You can send recruitment or certified internship notices to the secretariat email so they can be shared with senior students and recent graduates.',
  },
  {
    qId: 'Apakah alumni bisa menjadi mentor, narasumber, atau penguji proyek?',
    aId: 'Sangat terbuka. Silakan hubungi sekretariat alumni untuk jadwal kuliah tamu, pendampingan portofolio karier, maupun peninjauan proyek capstone mahasiswa.',
    qEn: 'Can alumni serve as mentors, guest speakers, or capstone reviewers?',
    aEn: 'Yes. Contact the alumni secretariat to coordinate guest lectures, career portfolio mentoring, or student capstone project reviews.',
  },
] as const;

const PERSON_AVATAR = '/images/dekan-hendra-wijaya.jpg';

// # Pastikan tautan eksternal hanya menggunakan protokol aman http atau https
function getSafeExternalUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? trimmed : '';
  } catch {
    return '';
  }
}

export function IkatanAlumniPage({
  ikatanAlumni = DEFAULT_IKATAN_ALUMNI,
  alumniStories,
  onNavigate,
  lang = 'id',
}: IkatanAlumniPageProps) {
  const isEn = lang === 'en';
  const data = ikatanAlumni || DEFAULT_IKATAN_ALUMNI;

  // # State untuk tab Program vs Ruang Partisipasi dan akordeon FAQ
  const [activeProgramTab, setActiveProgramTab] = useState<'program' | 'partisipasi'>('program');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // # Urutkan kisah alumni dari tahun angkatan terbaru
  const sortedAlumniStories = useMemo(
    () => sortAlumniStoriesNewest(alumniStories),
    [alumniStories],
  );

  // # State untuk slider horizontal Kisah Alumni
  const alumniTrackRef = useRef<HTMLDivElement | null>(null);
  const [alumniIndex, setAlumniIndex] = useState(0);
  const [maxAlumniIndex, setMaxAlumniIndex] = useState(() =>
    Math.max(0, sortedAlumniStories.length - 3),
  );

  // # Validasi tautan pendaftaran & email dari Dashboard Admin
  const safeDaftarUrl = getSafeExternalUrl(data.tautanDaftar || '');
  const safeEmail = (data.email || '').trim();
  const displayedPrograms =
    activeProgramTab === 'program' ? data.program : data.partisipasi;

  // # Siapkan teks dinamis untuk terjemahan otomatis saat mode Bahasa Inggris aktif
  const textsToTranslate = useMemo(
    () => [
      data.nama,
      data.tentang,
      data.visi,
      ...data.misi,
      ...data.program.flatMap((p) => [p.judul, p.deskripsi]),
      ...data.partisipasi.flatMap((p) => [p.judul, p.deskripsi]),
      ...data.pengurus.map((p) => p.jabatan),
      data.kontakLabel,
      ...alumniStories.flatMap((al) => [al.peran, al.kutipan]),
    ],
    [data, alumniStories],
  );
  const tr = useAutoTranslator(lang, textsToTranslate);

  // # Sesuaikan jumlah kartu alumni terlihat agar tombol navigasi slider akurat
  useEffect(() => {
    const updateCapacity = () => {
      const w = window.innerWidth;
      const visible = w >= 1024 ? 3 : w >= 640 ? 2 : 1;
      const nextMax = Math.max(0, alumniStories.length - visible);
      setMaxAlumniIndex(nextMax);
      setAlumniIndex((prev) => Math.min(prev, nextMax));
    };
    updateCapacity();
    window.addEventListener('resize', updateCapacity);
    return () => window.removeEventListener('resize', updateCapacity);
  }, [alumniStories.length]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollAlumniToIndex = (targetIdx: number) => {
    if (maxAlumniIndex <= 0) return;
    const nextIdx =
      ((targetIdx % (maxAlumniIndex + 1)) + (maxAlumniIndex + 1)) %
      (maxAlumniIndex + 1);
    setAlumniIndex(nextIdx);
    const track = alumniTrackRef.current;
    const card = track?.children[nextIdx] as HTMLElement | undefined;
    if (track && card) {
      track.scrollTo({ left: card.offsetLeft, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* 1. HERO FULL-BLEED — Foto kampus penuh di belakang judul dengan lapisan navy khas Unjaya */}
      <section className="relative bg-[#081946] text-white overflow-hidden">
        <div className="absolute inset-0">
          <ResilientImage
            src="/images/gedung-kampus-pulomas.png"
            alt="Kampus Pulomas Universitas Jayabaya"
            className="w-full h-full object-cover object-[center_32%]"
            fallbackTitle="Universitas Jayabaya"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#06153a]/82 via-[#0b1f54]/76 to-[#07163b]/92"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-[132px] sm:pt-[152px] lg:pt-[176px] pb-16 sm:pb-20">
          <div className="max-w-3xl space-y-5">
            <p className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.22em] text-[#ffd166]">
              <span className="h-[2px] w-7 bg-[#ffd166]" aria-hidden="true" />
              <span>
                {data.singkatan} · {isEn ? 'Term' : 'Periode'} {data.periode}
              </span>
            </p>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.12] tracking-tight text-white">
              {tr(data.nama)}
            </h1>

            <p className="text-sm sm:text-base text-slate-100/90 leading-relaxed max-w-2xl">
              {isEn
                ? 'Connecting graduates across generations with students, faculty, and industry partners to strengthen careers and academic collaboration.'
                : 'Menjembatani lulusan lintas angkatan dengan mahasiswa aktif, dosen, dan mitra industri untuk kolaborasi karier serta pengembangan almamater.'}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              {safeDaftarUrl ? (
                <a
                  href={safeDaftarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill-cta inline-flex items-center gap-2 px-6 py-3 text-sm font-bold"
                >
                  <span>{isEn ? 'Join Alumni Network' : 'Daftar Anggota'}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => scrollToSection('faq')}
                  className="btn-pill-cta inline-flex items-center gap-2 px-6 py-3 text-sm font-bold cursor-pointer"
                >
                  <span>{isEn ? 'Contact Secretariat' : 'Hubungi Sekretariat'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => scrollToSection('kisah-alumni')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-white bg-white/12 hover:bg-white/22 border border-white/30 backdrop-blur-xs transition-colors cursor-pointer"
              >
                {isEn ? 'Explore Alumni Stories' : 'Lihat Kisah Alumni'}
              </button>
            </div>
          </div>

          {/* Ringkasan metrik langsung dari database */}
          <div className="mt-12 pt-8 border-t border-white/20 grid grid-cols-3 gap-6 max-w-xl">
            <div>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#ffd166] tabular-nums">
                {data.program.length}
              </p>
              <p className="text-xs sm:text-sm text-slate-200/90 mt-0.5">
                {isEn ? 'Programs' : 'Program'}
              </p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                {data.pengurus.length}
              </p>
              <p className="text-xs sm:text-sm text-slate-200/90 mt-0.5">
                {isEn ? 'Committee' : 'Pengurus'}
              </p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                {alumniStories.length}
              </p>
              <p className="text-xs sm:text-sm text-slate-200/90 mt-0.5">
                {isEn ? 'Stories' : 'Kisah Alumni'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Navigasi cepat yang bersih dan menempel halus di bawah navbar utama */}
      <nav
        aria-label={isEn ? 'Alumni page sections' : 'Navigasi halaman Ikatan Alumni'}
        className="sticky top-[70px] lg:top-[62px] z-20 bg-white/95 backdrop-blur-md border-b border-slate-200"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-0 lg:pt-[18px] flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-3.5 sm:gap-x-6 gap-y-0.5">
            {ANCHOR_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="py-2.5 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#0e296b] border-b-2 border-transparent hover:border-[#ff9814] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {isEn ? item.enLabel : item.idLabel}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e56d9] hover:text-[#0b1f54] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{isEn ? '← Back to Home' : '← Kembali ke Beranda'}</span>
          </button>
        </div>
      </nav>

      {/* 2. PROFIL, VISI & MISI — Tata letak editorial 2 kolom asimetris */}
      <section
        id="visi-misi"
        className="scroll-mt-32 bg-white py-16 sm:py-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Kiri: Sorotan Visi */}
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1e56d9]">
                {isEn ? 'Vision & Identity' : 'Arah & Identitas'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b1f54] leading-snug">
                {isEn ? `About ${data.singkatan}` : `Mengenal ${data.singkatan}`}
              </h2>
              <blockquote className="pl-5 border-l-4 border-[#1e56d9] py-1 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
                  {isEn ? 'Vision' : 'Visi Organisasi'}
                </p>
                <p className="font-serif text-base sm:text-lg text-[#0e224d] leading-relaxed">
                  “{tr(data.visi)}”
                </p>
              </blockquote>

              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/10] mt-2">
                <ResilientImage
                  src="/images/gedung-rektorat-jayabaya.jpg"
                  alt="Gedung Rektorat Universitas Jayabaya"
                  className="w-full h-full object-cover"
                  fallbackTitle="Universitas Jayabaya"
                />
              </div>
            </div>

            {/* Kanan: Uraian Tentang + Daftar Misi bernomor rapi */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#0b1f54]">
                  {isEn ? 'Who We Are' : 'Peran & Tujuan'}
                </h3>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed whitespace-pre-line">
                  {tr(data.tentang)}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#0b1f54]">
                  {isEn ? 'Mission Statements' : 'Misi Utama'}
                </h3>
                <ol className="divide-y divide-slate-200 border-y border-slate-200">
                  {data.misi.map((item, idx) => (
                    <li
                      key={`${idx}-${item}`}
                      className="py-4 flex items-start gap-4 text-sm sm:text-[15px] text-slate-700"
                    >
                      <span className="font-mono text-xs font-bold text-[#1e56d9] bg-blue-50 rounded-md px-2 py-1 tabular-nums shrink-0 mt-0.5">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="leading-relaxed">{tr(item)}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PROGRAM UNGGULAN & RUANG PARTISIPASI — Tab bersih, menampilkan seluruh data dari Admin */}
      <section
        id="program"
        className="scroll-mt-32 bg-[#f8faff] border-y border-slate-200/80 py-16 sm:py-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1e56d9]">
                {isEn ? 'Initiatives & Collaboration' : 'Inisiatif & Kolaborasi'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b1f54]">
                {isEn ? 'Programs & Alumni Contribution' : 'Program & Ruang Kontribusi'}
              </h2>
            </div>

            {/* Pilihan tab bersih */}
            <div
              role="tablist"
              aria-label={isEn ? 'Program categories' : 'Kategori program alumni'}
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-slate-200 self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeProgramTab === 'program'}
                onClick={() => setActiveProgramTab('program')}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeProgramTab === 'program'
                    ? 'bg-[#0b1f54] text-white'
                    : 'text-slate-600 hover:text-[#0b1f54]'
                }`}
              >
                {isEn
                  ? `Flagship Programs (${data.program.length})`
                  : `Program Unggulan (${data.program.length})`}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeProgramTab === 'partisipasi'}
                onClick={() => setActiveProgramTab('partisipasi')}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeProgramTab === 'partisipasi'
                    ? 'bg-[#0b1f54] text-white'
                    : 'text-slate-600 hover:text-[#0b1f54]'
                }`}
              >
                {isEn
                  ? `Participation (${data.partisipasi.length})`
                  : `Ruang Partisipasi (${data.partisipasi.length})`}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {displayedPrograms.map((item, idx) => (
              <div
                key={`${activeProgramTab}-${idx}-${item.judul}`}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex items-start gap-4 hover:border-[#1e56d9]/40 transition-colors"
              >
                <span className="font-mono text-xs font-bold text-[#c78f16] bg-amber-50 border border-amber-200/70 rounded-lg px-2.5 py-1.5 tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="space-y-1.5 min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0b1f54]">
                    {tr(item.judul)}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {tr(item.deskripsi)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. STRUKTUR PENGURUS — Direktori ringkas langsung tampil & sinkron dari Admin */}
      <section
        id="pengurus"
        className="scroll-mt-32 bg-white py-16 sm:py-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-5">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1e56d9]">
                {isEn ? 'Leadership' : 'Kepengurusan'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b1f54]">
                {isEn ? 'Committee Directory' : 'Struktur Pengurus'} {data.singkatan}
              </h2>
            </div>
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              {isEn ? 'Term' : 'Periode'} {data.periode}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.pengurus.map((member, idx) => (
              <div
                key={`${idx}-${member.nama}`}
                className="rounded-xl border border-slate-200 bg-white hover:bg-[#f8faff] p-5 space-y-3 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  {/* Gunakan foto pengurus bila tersedia (dipilih dari Jejak Alumni / unggah Admin), jika kosong pakai avatar netral */}
                  <div className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-slate-200 bg-slate-100 shrink-0">
                    <ResilientImage
                      src={member.foto?.trim() ? member.foto : PERSON_AVATAR}
                      alt={member.nama}
                      className="w-full h-full object-cover object-top"
                      fallbackTitle={member.nama}
                    />
                  </div>
                  {member.angkatan && (
                    <span className="font-mono text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md tabular-nums">
                      ’{member.angkatan.slice(-2)}
                    </span>
                  )}
                </div>
                <div className="space-y-1 min-w-0">
                  <h3 className="font-display text-sm font-bold text-[#0b1f54] leading-snug">
                    {member.nama}
                  </h3>
                  <p className="text-xs text-slate-600">{tr(member.jabatan)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. KISAH ALUMNI — Slider horizontal sinkron live dari Dashboard Admin (sama seperti Beranda) */}
      <section
        id="kisah-alumni"
        className="scroll-mt-32 bg-[#f8faff] border-y border-slate-200/80 py-16 sm:py-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1e56d9]">
                {isEn ? 'Alumni Voices' : 'Jejak Lulusan'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b1f54]">
                {isEn ? 'Alumni Stories' : 'Kisah Alumni'}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isEn
                  ? 'Updated directly from the faculty admin dashboard.'
                  : 'Terhubung langsung dengan data testimoni di Dashboard Admin dan halaman Beranda.'}
              </p>
            </div>

            {maxAlumniIndex > 0 && (
              <div className="inline-flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollAlumniToIndex(alumniIndex - 1)}
                  aria-label={isEn ? 'Previous story' : 'Kisah sebelumnya'}
                  className="w-10 h-10 rounded-full border border-slate-300 bg-white hover:border-[#0b1f54] hover:bg-[#0b1f54] text-[#0b1f54] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollAlumniToIndex(alumniIndex + 1)}
                  aria-label={isEn ? 'Next story' : 'Kisah berikutnya'}
                  className="w-10 h-10 rounded-full border border-slate-300 bg-white hover:border-[#0b1f54] hover:bg-[#0b1f54] text-[#0b1f54] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {alumniStories.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-10 bg-white border border-dashed border-slate-300 rounded-xl">
              {isEn
                ? 'No alumni stories published yet.'
                : 'Belum ada kisah alumni yang ditambahkan melalui Dashboard Admin.'}
            </p>
          ) : (
            <div
              ref={alumniTrackRef}
              aria-roledescription="carousel"
              aria-label={isEn ? 'Alumni stories carousel' : 'Karosel kisah alumni'}
              className="scroll-snap-row flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2"
            >
              {sortedAlumniStories.map((alumni) => (
                <article
                  key={alumni.id}
                  className="snap-start shrink-0 w-[86%] sm:w-[47%] lg:w-[calc((100%-2.5rem)/3)] bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3.5">
                    <Quote className="w-5 h-5 text-[#e3aa29]" aria-hidden="true" />
                    <p className="text-sm sm:text-[15px] font-serif text-slate-700 leading-relaxed">
                      {tr(alumni.kutipan)}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-slate-100 bg-slate-100 shrink-0">
                      <ResilientImage
                        src={alumni.foto || PERSON_AVATAR}
                        alt={alumni.nama}
                        className="w-full h-full object-cover"
                        fallbackTitle={alumni.nama}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-[#0b1f54] truncate">
                        {alumni.nama}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-1">
                        {[tr(alumni.peran), alumni.perusahaan].filter(Boolean).join(' · ')}
                      </p>
                      {alumni.angkatan && (
                        <p className="font-mono text-[11px] text-slate-400 tabular-nums mt-0.5">
                          {isEn ? `Class of ${alumni.angkatan}` : `Angkatan ${alumni.angkatan}`}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. SEKRETARIAT & TANYA JAWAB (FAQ) — 2 kolom fungsional & terhubung ke pengaturan Admin */}
      <section
        id="faq"
        className="scroll-mt-32 bg-white py-16 sm:py-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Kolom kiri: Kartu Sekretariat (sinkron dari email, kontakLabel, tautanDaftar Admin) */}
            <div className="lg:col-span-5 bg-[#0b1f54] text-white rounded-2xl p-7 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ffd166]">
                {isEn ? 'Secretariat' : 'Sekretariat Alumni'}
              </p>
              <h2 className="font-display text-2xl font-bold leading-snug">
                {isEn ? `Connect with ${data.singkatan}` : `Terhubung Bersama ${data.singkatan}`}
              </h2>
              <div className="space-y-3 text-sm text-slate-200/90">
                {data.kontakLabel && (
                  <p className="flex items-start gap-2.5">
                    <Building2 className="w-4 h-4 text-[#ffd166] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{tr(data.kontakLabel)}</span>
                  </p>
                )}
                {safeEmail && (
                  <p className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#ffd166] shrink-0" aria-hidden="true" />
                    <a
                      href={`mailto:${safeEmail}`}
                      className="font-mono hover:text-[#ffd166] underline underline-offset-4 break-all"
                    >
                      {safeEmail}
                    </a>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {safeDaftarUrl && (
                  <a
                    href={safeDaftarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-pill-cta inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold"
                  >
                    <span>{isEn ? 'Registration Form' : 'Form Pendaftaran'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
                {safeEmail && (
                  <a
                    href={`mailto:${safeEmail}`}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-white/12 hover:bg-white/22 border border-white/25 transition-colors"
                  >
                    {isEn ? 'Send Email' : 'Kirim Email'}
                  </a>
                )}
              </div>
            </div>

            {/* Kolom kanan: Akordeon FAQ ringkas */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b1f54]">
                  {isEn ? 'Frequently Asked Questions' : 'Tanya Jawab Seputar Alumni'}
                </h2>
                <p className="text-sm text-slate-600 mt-1.5">
                  {isEn
                    ? 'Quick answers about joining and collaborating with the alumni community.'
                    : 'Informasi ringkas mengenai keanggotaan dan kolaborasi alumni.'}
                </p>
              </div>

              <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white rounded-xl px-5">
                {ALUMNI_FAQS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={idx}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span className="font-display text-sm sm:text-[15px] font-bold text-[#0b1f54]">
                          {isEn ? faq.qEn : faq.qId}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-4 text-sm text-slate-600 leading-relaxed">
                          {isEn ? faq.aEn : faq.aId}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
