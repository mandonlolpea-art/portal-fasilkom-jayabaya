// # File halaman Beranda (/): Hero foto gedung full-bleed, Info Fakultas, Visi Misi, Sambutan Dekan, Artikel & Berita, Galeri Kampus, Proker & Agenda, Akses Cepat, Kalender, Alumni, & Kontak
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  GraduationCap,
  Laptop,
  Library,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  ACADEMIC_CALENDAR,
  ALUMNI_STORIES,
  CAMPUS_OVERVIEW_PHOTOS,
  DIGITAL_SERVICES,
  FACULTY_GOALS,
  FACULTY_HIGHLIGHTS,
  FACULTY_MISI,
  FACULTY_VISI,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_GALLERY_ITEMS,
  MEETING_AGENDAS,
  WORK_PROGRAMS,
} from '../data/facultyData';
import type {
  AcademicCalendarData,
  AlumniStory,
  AnnouncementItem,
  Article,
  ArticleCategory,
  FacultyContactSettings,
  FacultyHighlightStatInput,
  GalleryItem,
  HeroConfig,
  MeetingAgenda,
  ResearchItem,
  WorkProgram,
} from '../types/faculty';
import {
  ARTICLE_CATEGORIES,
  estimateReadMinutes,
  filterArticles,
  formatTanggalIndonesia,
  getExcerpt,
  viewToPathname,
  type AppView,
} from '../utils/articleStore';
import {
  sortAlumniStoriesNewest,
  sortByNewestDate,
  sortMeetingAgendasNewest,
} from '../utils/dateSort';
import { useAutoTranslator } from '../utils/autoTranslate';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { AnnouncementStrip } from './AnnouncementStrip';
import { CampusLocationMap } from './CampusLocationMap';
import { HeroCampusShowcase } from './HeroCampusShowcase';
import { ResilientImage } from './ResilientImage';
import { AccentRuleReveal, ScrollReveal } from './ScrollReveal';

const SAMPLE_AI_PORTRAIT = '/images/dekan-hendra-wijaya.jpg';
const DEAN_PORTRAIT = SAMPLE_AI_PORTRAIT;

function resolveAlumniPortrait(alumni: { id?: string; nama: string; foto?: string }): string {
  if (alumni.foto?.trim()) return alumni.foto.trim();
  return SAMPLE_AI_PORTRAIT;
}

type ServiceCategoryFilter =
  | 'Semua'
  | 'Mahasiswa'
  | 'Dosen & Riset'
  | 'Pendaftaran PMB';

const SERVICE_FILTER_TABS: Array<{
  key: ServiceCategoryFilter;
  labelId: string;
  labelEn: string;
}> = [
  { key: 'Semua', labelId: 'Semua Layanan', labelEn: 'All Services' },
  { key: 'Mahasiswa', labelId: 'Mahasiswa', labelEn: 'Students' },
  { key: 'Dosen & Riset', labelId: 'Dosen & Riset', labelEn: 'Faculty & Research' },
  { key: 'Pendaftaran PMB', labelId: 'Pendaftaran PMB', labelEn: 'Admissions' },
];

function extractServiceHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  }
}

function getServiceAccent(kategori: string) {
  if (kategori === 'Pendaftaran PMB') {
    return {
      bar: 'from-[#ffb72b]/90 via-[#ffd166]/65 to-transparent',
      code: 'text-[#ffd166]',
      iconBorder: 'border-[#ffb72b]/30 group-hover:border-[#ffb72b]/65',
      title: 'text-white group-hover:text-[#ffe2a8]',
      dot: 'bg-[#ffb72b]',
    };
  }
  if (kategori === 'Dosen & Riset') {
    return {
      bar: 'from-[#60a5fa]/90 via-[#93c5fd]/55 to-transparent',
      code: 'text-[#93c5fd]',
      iconBorder: 'border-[#60a5fa]/30 group-hover:border-[#93c5fd]/65',
      title: 'text-white group-hover:text-[#bfdbfe]',
      dot: 'bg-[#60a5fa]',
    };
  }
  return {
    bar: 'from-[#38bdf8]/90 via-[#7dd3fc]/55 to-transparent',
    code: 'text-[#7dd3fc]',
    iconBorder: 'border-[#38bdf8]/30 group-hover:border-[#7dd3fc]/65',
    title: 'text-white group-hover:text-[#bae6fd]',
    dot: 'bg-[#38bdf8]',
  };
}

function handleSpotlightMove(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  el.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

function handleTiltMove(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  const rx = ((0.5 - y) * 5.2).toFixed(2);
  const ry = ((x - 0.5) * 6.2).toFixed(2);
  el.style.setProperty('--rx', `${rx}deg`);
  el.style.setProperty('--ry', `${ry}deg`);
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

function renderPortalAnimatedIcon(id: string) {
  const cls =
    'w-5 h-5 text-[#FFE2B5] group-hover:text-[#7dd3fc] transition-colors';
  switch (id) {
    case 'srv-siakad-mhs':
      return <GraduationCap className={`${cls} service-icon-float`} aria-hidden="true" />;
    case 'srv-lms':
      return <Laptop className={`${cls} service-icon-pulse-bob`} aria-hidden="true" />;
    case 'srv-siakad-dsn':
      return <UserCheck className={`${cls} service-icon-float`} aria-hidden="true" />;
    case 'srv-elibrary':
      return <Library className={`${cls} service-icon-sway`} aria-hidden="true" />;
    case 'srv-pmb-reg':
      return <Compass className={`${cls} service-icon-spin-slow`} aria-hidden="true" />;
    default:
      return <Award className={`${cls} service-icon-pulse-bob`} aria-hidden="true" />;
  }
}

const DEFAULT_HOME_CONTACT: FacultyContactSettings = {
  email: 'fik@jayabaya.ac.id',
  telepon: '(021) 470-0872',
  jamLayanan: 'Senin–Jumat 08.00–16.30 WIB · Sabtu 08.30–13.00 WIB',
  alamat: 'Jl. Pulomas Selatan Kav. 23, Jakarta Timur 13210',
};

interface HomePageProps {
  articles: Article[];
  announcements?: AnnouncementItem[];
  academicCalendar?: AcademicCalendarData;
  workPrograms?: WorkProgram[];
  meetingAgendas?: MeetingAgenda[];
  alumniStories?: AlumniStory[];
  galleryItems?: GalleryItem[];
  researchItems?: ResearchItem[];
  highlights?: FacultyHighlightStatInput[];
  visi?: string;
  misi?: string[];
  goals?: string[];
  contactInfo?: FacultyContactSettings;
  heroConfig?: HeroConfig;
  onNavigate: (view: AppView) => void;
  lang?: SiteLang;
}

export function HomePage({
  articles,
  announcements = INITIAL_ANNOUNCEMENTS,
  academicCalendar = ACADEMIC_CALENDAR,
  workPrograms = WORK_PROGRAMS,
  meetingAgendas = MEETING_AGENDAS,
  alumniStories = ALUMNI_STORIES,
  galleryItems = INITIAL_GALLERY_ITEMS,
  highlights = FACULTY_HIGHLIGHTS,
  visi = FACULTY_VISI,
  misi = FACULTY_MISI,
  goals = FACULTY_GOALS,
  contactInfo = DEFAULT_HOME_CONTACT,
  heroConfig,
  onNavigate,
  lang = 'id',
}: HomePageProps) {
  const t = getTranslation(lang);
  const isEn = lang === 'en';

  // # State filter & pencarian khusus Artikel & Berita Fakultas
  const [newsCategory, setNewsCategory] = useState<
    ArticleCategory | 'Semua'
  >('Semua');
  const [newsQuery, setNewsQuery] = useState('');
  const [serviceCategory, setServiceCategory] =
    useState<ServiceCategoryFilter>('Semua');

  // Alumni auto-carousel state
  const alumniSectionRef = useRef<HTMLElement | null>(null);
  const alumniTrackRef = useRef<HTMLDivElement | null>(null);
  const [alumniIndex, setAlumniIndex] = useState(0);
  const [maxAlumniIndex, setMaxAlumniIndex] = useState(() =>
    Math.max(0, alumniStories.length - 3),
  );
  const [alumniPaused, setAlumniPaused] = useState(false);
  const [alumniInView, setAlumniInView] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    setPrefersReducedMotion(
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );

    const updateCapacity = () => {
      const w = window.innerWidth;
      const visible = w >= 1024 ? 3 : w >= 640 ? 2 : 1;
      const nextMax = Math.max(0, alumniStories.length - visible);
      setMaxAlumniIndex(nextMax);
      setAlumniIndex((prev) => Math.min(prev, nextMax));
    };

    updateCapacity();
    window.addEventListener('resize', updateCapacity);

    let io: IntersectionObserver | null = null;
    if (alumniSectionRef.current && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          setAlumniInView(entries[0]?.isIntersecting ?? false);
        },
        { threshold: 0.15 },
      );
      io.observe(alumniSectionRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateCapacity);
      io?.disconnect();
    };
  }, [alumniStories.length]);

  const scrollAlumniToIndex = (targetIdx: number) => {
    const clamped =
      maxAlumniIndex === 0
        ? 0
        : ((targetIdx % (maxAlumniIndex + 1)) + (maxAlumniIndex + 1)) %
          (maxAlumniIndex + 1);
    setAlumniIndex(clamped);
    const track = alumniTrackRef.current;
    const card = track?.children[clamped] as HTMLElement | undefined;
    if (track && card) {
      track.scrollTo({
        left: card.offsetLeft,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  useEffect(() => {
    if (
      prefersReducedMotion ||
      alumniPaused ||
      !alumniInView ||
      maxAlumniIndex === 0
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setAlumniIndex((prev) => {
        const next = prev >= maxAlumniIndex ? 0 : prev + 1;
        const track = alumniTrackRef.current;
        const card = track?.children[next] as HTMLElement | undefined;
        if (track && card) {
          track.scrollTo({
            left: card.offsetLeft,
            behavior: 'smooth',
          });
        }
        return next;
      });
    }, 3800);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, alumniPaused, alumniInView, maxAlumniIndex]);

  const aboutSectionRef = useRef<HTMLElement | null>(null);
  const deanSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: aboutScroll } = useScroll({
    target: aboutSectionRef,
    offset: ['start end', 'end start'],
  });
  const aboutTallY = useTransform(aboutScroll, [0, 1], [18, -18]);
  const { scrollYProgress: deanScroll } = useScroll({
    target: deanSectionRef,
    offset: ['start end', 'end start'],
  });
  const deanPortraitY = useTransform(deanScroll, [0, 1], [14, -14]);

  const filteredNews = useMemo(
    () =>
      filterArticles(articles, {
        status: 'terbit',
        category: newsCategory,
        query: newsQuery,
      }),
    [articles, newsCategory, newsQuery],
  );

  const visibleArtikel = useMemo(
    () =>
      filterArticles(articles, {
        status: 'terbit',
        type: 'artikel',
        category: newsCategory,
        query: newsQuery,
      }).slice(0, 3),
    [articles, newsCategory, newsQuery],
  );
  const visibleBerita = useMemo(
    () =>
      filterArticles(articles, {
        status: 'terbit',
        type: 'berita',
        category: newsCategory,
        query: newsQuery,
      }).slice(0, 3),
    [articles, newsCategory, newsQuery],
  );
  const visibleNews = useMemo(
    () => [...visibleArtikel, ...visibleBerita],
    [visibleArtikel, visibleBerita],
  );
  const artikelWide =
    visibleArtikel.length === 3
      ? visibleArtikel[2]
      : visibleArtikel[visibleArtikel.length - 1];
  const artikelCompact =
    visibleArtikel.length === 3
      ? visibleArtikel.slice(0, 2)
      : visibleArtikel.slice(0, -1);

  // # Urutkan seluruh data beranda dari tanggal/tahun terbaru agar konten baru selalu tampil di depan
  const sortedAnnouncements = useMemo(
    () => sortByNewestDate(announcements),
    [announcements],
  );
  const visibleWorkPrograms = useMemo(
    () => sortByNewestDate(workPrograms).slice(0, 3),
    [workPrograms],
  );
  const visibleMeetingAgendas = useMemo(
    () => sortMeetingAgendasNewest(meetingAgendas).slice(0, 2),
    [meetingAgendas],
  );
  const visibleAlumniStories = useMemo(
    () => sortAlumniStoriesNewest(alumniStories),
    [alumniStories],
  );

  // # Ambil 4 dokumentasi terbaru untuk cuplikan Galeri Kampus di Beranda
  const previewGallery = useMemo(
    () => sortByNewestDate(galleryItems).slice(0, 4),
    [galleryItems],
  );

  const calendarHighlights = useMemo(
    () => [
      ...academicCalendar.praSemester.slice(0, 2),
      ...academicCalendar.kegiatanAkademik.slice(0, 3),
      ...academicCalendar.batasPelaporan.slice(0, 1),
    ],
    [academicCalendar],
  );

  // # Kumpulkan teks dinamis beranda untuk terjemahan otomatis saat mode Bahasa Inggris aktif
  const autoTexts = useMemo(
    () => [
      visi,
      ...misi,
      ...goals.slice(0, 2),
      ...visibleNews.flatMap((a) => [
        a.judul,
        getExcerpt(a.isi, 190),
        getExcerpt(a.isi, 96),
      ]),
      ...previewGallery.flatMap((g) => [g.judul, g.kategori]),
      ...visibleWorkPrograms.flatMap((p) => [
        p.judul,
        p.bidang,
        p.ringkasan,
        p.status,
      ]),
      ...visibleMeetingAgendas.flatMap((m) => [
        m.judul,
        m.ringkas,
        m.tempat,
        m.status,
        m.bulan,
      ]),
      ...DIGITAL_SERVICES.flatMap((s) => [s.deskripsi, s.labelTombol]),
      academicCalendar.judul,
      academicCalendar.intro,
      ...calendarHighlights.flatMap((c) => [c.bagian, c.kegiatan, c.periode]),
      ...visibleAlumniStories.map((a) => a.kutipan),
      contactInfo.jamLayanan,
    ],
    [
      visi,
      misi,
      goals,
      visibleNews,
      previewGallery,
      visibleWorkPrograms,
      visibleMeetingAgendas,
      academicCalendar.judul,
      academicCalendar.intro,
      calendarHighlights,
      visibleAlumniStories,
      contactInfo.jamLayanan,
    ],
  );
  const tr = useAutoTranslator(lang, autoTexts);

  const telDigits = contactInfo.telepon.replace(/[^0-9+]/g, '');
  const telHref = telDigits.startsWith('0')
    ? `tel:+62${telDigits.slice(1)}`
    : `tel:${telDigits || '+62214700872'}`;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      {/* 1. HERO FULL-BLEED SLIDESHOW FAKULTAS, RINGKASAN TERPADU & BERITA TERKINI */}
      <HeroCampusShowcase
        lang={lang}
        articles={articles}
        announcements={sortedAnnouncements}
        academicCalendar={academicCalendar}
        highlights={highlights}
        heroConfig={heroConfig}
        onNavigate={onNavigate}
        onScrollToSection={scrollToSection}
      />

      {/* 2. TENTANG KAMPUS — Kanvas putih galeri bersih dengan kolase foto arsitektural */}
      <section
        id="tentang-kampus"
        ref={aboutSectionRef}
        className="relative py-20 lg:py-24 bg-white border-b border-slate-200/80 overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <ScrollReveal className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--color-primary)]">
                  {t.home.aboutTag}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#0b1f50]">
                  <span className="text-[var(--color-primary)]">
                    {t.home.aboutTitleHighlight}
                  </span>{' '}
                  {t.home.aboutTitleRest}
                </h2>
                <AccentRuleReveal className="w-16 h-[3px] rounded-full bg-[var(--color-accent)]" />
              </div>

              <div className="space-y-4 text-sm sm:text-[15.5px] text-slate-600 leading-[1.75] max-w-xl">
                <p>{t.home.aboutP1}</p>
                <p>{t.home.aboutP2}</p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'profil' })}
                  className="btn-lift inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-white bg-[#0b1f50] hover:bg-[#13337f] rounded-full cursor-pointer shadow-sm"
                >
                  <span>{t.home.btnProfil}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('kontak')}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0b1f50] hover:text-[var(--color-primary)] underline underline-offset-4 decoration-slate-300 hover:decoration-[var(--color-primary)] transition-colors cursor-pointer"
                >
                  {t.home.btnLokasi}
                </button>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={90} className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-4 items-stretch">
                <div className="col-span-12 sm:col-span-7 flex flex-col gap-4">
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200/90 shadow-[0_16px_36px_-18px_rgba(11,31,80,0.28)] bg-slate-100 group">
                    <ResilientImage
                      src={CAMPUS_OVERVIEW_PHOTOS[0].foto}
                      alt={CAMPUS_OVERVIEW_PHOTOS[0].judul}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                      fallbackTitle={CAMPUS_OVERVIEW_PHOTOS[0].judul}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#061332]/82 via-[#061332]/28 to-transparent pointer-events-none"
                    />
                    <p className="absolute left-4 bottom-3 text-[11px] font-semibold text-white/95 tracking-wide drop-shadow-sm">
                      {isEn ? 'Pulomas Main Building' : 'Gedung Utama Pulomas'}
                    </p>
                  </div>
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200/90 shadow-[0_16px_36px_-18px_rgba(11,31,80,0.28)] bg-slate-100 group">
                    <ResilientImage
                      src={CAMPUS_OVERVIEW_PHOTOS[1].foto}
                      alt={CAMPUS_OVERVIEW_PHOTOS[1].judul}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                      fallbackTitle={CAMPUS_OVERVIEW_PHOTOS[1].judul}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#061332]/82 via-[#061332]/28 to-transparent pointer-events-none"
                    />
                    <p className="absolute left-4 bottom-3 text-[11px] font-semibold text-white/95 tracking-wide drop-shadow-sm">
                      {isEn ? 'Software & Data Lab' : 'Laboratorium Software & Data'}
                    </p>
                  </div>
                </div>

                <div className="col-span-12 sm:col-span-5 flex flex-col gap-2.5">
                  <motion.div
                    style={prefersReducedMotion ? undefined : { y: aboutTallY }}
                    className="relative flex-1 min-h-[260px] rounded-2xl overflow-hidden border border-slate-200/90 shadow-[0_16px_36px_-18px_rgba(11,31,80,0.28)] bg-slate-100 group will-change-transform"
                  >
                    <ResilientImage
                      src={CAMPUS_OVERVIEW_PHOTOS[2].foto}
                      alt={CAMPUS_OVERVIEW_PHOTOS[2].judul}
                      className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-500"
                      fallbackTitle={CAMPUS_OVERVIEW_PHOTOS[2].judul}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#061332]/85 via-[#061332]/30 to-transparent pointer-events-none"
                    />
                    <p className="absolute left-4 bottom-3 text-[11px] font-semibold text-white/95 tracking-wide drop-shadow-sm">
                      {isEn ? 'Rectorate Complex' : 'Kawasan Rektorat'}
                    </p>
                  </motion.div>
                  <p className="font-mono text-[11px] text-slate-500 tracking-wide px-1 tabular-nums">
                    {isEn ? 'Pulomas Campus · East Jakarta' : 'Kampus Pulomas · Jakarta Timur'}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 3. INFO FAKULTAS MARQUEE (Di Atas Visi & Misi Fakultas, Jeda Saat Hover/Fokus) */}
      <AnnouncementStrip
        items={sortedAnnouncements}
        onNavigate={onNavigate}
        lang={lang}
      />

      {/* 4. FOKUS VISI & MISI FAKULTAS — Editorial biru safir arsitektural */}
      <section id="visi-misi" className="relative py-20 lg:py-24 bg-sapphire-depth text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="vision-aurora pointer-events-none absolute inset-0"
        />
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f5b82e]/55 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <ScrollReveal className="lg:col-span-5 lg:pr-8 lg:border-r lg:border-white/12 flex flex-col gap-7">
              <div className="relative pl-5 pt-3 pb-2 space-y-4">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 w-4 h-4 border-l-2 border-t-2 border-[#f5b82e]/75"
                />
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f5c451]">
                  {isEn ? 'Faculty Vision 2030' : 'Visi Fakultas 2030'}
                </p>
                <p className="font-serif text-xl sm:text-[1.48rem] leading-[1.55] text-white">
                  &ldquo;{tr(visi)}&rdquo;
                </p>
              </div>

              <div className="pt-6 border-t border-white/12 space-y-3.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f5c451]">
                  {isEn ? 'Key Objectives' : 'Tujuan Utama'}
                </p>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-200/92 leading-relaxed">
                  {goals.slice(0, 2).map((goal) => (
                    <li key={goal} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#f5b82e] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{tr(goal)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal
              delayMs={90}
              className="lg:col-span-7 flex flex-col gap-6"
            >
              <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-white/12">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f5c451]">
                    {isEn ? 'Faculty Mission' : 'Misi Fakultas'}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {isEn ? 'Faculty of Computer Science Mission' : 'Misi Fakultas Ilmu Komputer'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'profil' })}
                  className="btn-lift text-xs font-bold text-[#f5c451] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isEn ? 'Full Profile →' : 'Profil Lengkap →'}
                </button>
              </div>

              <ol className="divide-y divide-white/10">
                {misi.map((itemMisi, idx) => (
                  <motion.li
                    key={itemMisi}
                    initial={{ opacity: 0, x: 14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.48,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group py-4 px-3 -mx-3 first:pt-2 last:pb-2 rounded-xl hover:bg-white/[0.05] flex items-start gap-5 text-sm sm:text-[15.5px] text-slate-100/92 transition-colors"
                  >
                    <span className="font-mono text-xs font-bold text-[#f5b82e] group-hover:scale-110 tabular-nums pt-1 shrink-0 transition-transform">
                      0{idx + 1}
                    </span>
                    <span className="leading-relaxed group-hover:translate-x-1 transition-transform duration-200">
                      {tr(itemMisi)}
                    </span>
                  </motion.li>
                ))}
              </ol>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 5. SAMBUTAN DEKAN — Kartu editorial khas Jayabaya (pedestal potret safir kiri + naskah sambutan berwibawa kanan) */}
      <section
        id="sambutan"
        ref={deanSectionRef}
        className="relative py-20 lg:py-24 bg-white border-b border-slate-200/80 overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="bento-surface overflow-hidden grid grid-cols-1 lg:grid-cols-12 group">
            <div className="lg:col-span-4 relative bg-mesh-sapphire text-white p-7 sm:p-9 flex flex-col justify-center items-center text-center overflow-hidden">
              <img
                src="/images/gedung-kampus-pulomas.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-top opacity-[0.28] mix-blend-luminosity scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071538]/48 via-[#0b1f50]/62 to-[#061230]/95"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-[#f5b82e] to-transparent z-10"
              />
              <motion.div
                style={prefersReducedMotion ? undefined : { y: deanPortraitY }}
                className="relative z-10 flex flex-col items-center w-full will-change-transform"
              >
                <div className="relative w-56 sm:w-64 lg:w-full max-w-[268px] aspect-[3/4] rounded-2xl overflow-hidden ring-2 ring-[#f5b82e]/70 ring-offset-4 ring-offset-[#0b1f50] shadow-[0_24px_48px_-18px_rgba(0,0,0,0.72)] bg-[#142d6b]">
                  <ResilientImage
                    src={DEAN_PORTRAIT}
                    alt="Dr. Ir. Hendra Wijaya, M.Kom. — Dekan Fakultas Ilmu Komputer"
                    className="w-full h-full object-cover object-top dean-portrait-zoom"
                    fallbackTitle="Dekan Fakultas Ilmu Komputer"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#061230]/55 to-transparent"
                  />
                </div>
                <div className="mt-6 space-y-1 max-w-[260px]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f5c451]">
                    {isEn ? 'Dean of Faculty' : 'Dekan Fakultas'}
                  </p>
                  <p className="font-display text-lg sm:text-xl font-extrabold text-white leading-snug drop-shadow-xs">
                    Dr. Ir. Hendra Wijaya, M.Kom.
                  </p>
                  <p className="text-xs text-blue-100/85">
                    {isEn
                      ? 'Faculty of Computer Science · Universitas Jayabaya'
                      : 'Fakultas Ilmu Komputer · Universitas Jayabaya'}
                  </p>
                  <div
                    className="w-10 h-[2px] rounded-full bg-[#f5b82e]/80 mx-auto mt-3"
                    aria-hidden="true"
                  />
                </div>
              </motion.div>
            </div>

            <div className="relative overflow-hidden lg:col-span-8 p-7 sm:p-10 lg:p-12 bg-gradient-to-br from-white via-[#fafcff] to-[#f1f6fd] flex flex-col justify-center gap-6">
              <img
                src="/images/logo-unjaya.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute -top-12 -right-16 w-64 sm:w-80 opacity-[0.045] grayscale"
              />
              <div className="relative z-10 space-y-3">
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-[#0b1f50] leading-[1.12] tracking-[-0.025em]">
                  {t.home.deanTag}
                </h2>
                <AccentRuleReveal className="w-20 h-[3.5px] rounded-full bg-[var(--color-accent)]" />
              </div>

              <div className="relative z-10 space-y-3.5 text-sm sm:text-[15.5px] text-slate-600 leading-[1.78] max-w-2xl">
                <p className="font-serif italic font-semibold text-[#0b1f50] text-base">
                  {t.home.deanOpening}
                </p>
                <p>{t.home.deanP1}</p>
                <p>{t.home.deanP2}</p>
                <p>{t.home.deanP3}</p>
                <p className="font-semibold text-[#0b1f50]">
                  {t.home.deanClosing}
                </p>
              </div>

              <blockquote className="relative z-10 rounded-xl bg-[#eef4fc]/85 border border-[#0b1f50]/10 px-5 py-4 flex items-start gap-3.5 max-w-2xl">
                <Quote
                  className="w-5 h-5 text-[var(--color-accent)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="font-serif italic text-sm sm:text-[15.5px] text-[#0b1f50] leading-relaxed">
                  {t.home.deanQuote}
                </p>
              </blockquote>

              <div className="relative z-10 pt-1 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'profil' })}
                  className="group/btn btn-lift inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-white bg-[#0b1f50] hover:bg-[#143582] rounded-full cursor-pointer shadow-sm"
                >
                  <span>{isEn ? 'Read Full Faculty Profile' : 'Profil Pimpinan & Fakultas'}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 6. ARTIKEL & BERITA FAKULTAS (Kanvas slate lembut agar ritme visual tegas) */}
      <section
        id="artikel"
        className="relative py-20 lg:py-24 editorial-grid-bg border-b border-slate-200/80 overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-slate-200 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                {t.home.articlesTag}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold heading-jayabaya-blue">
                {t.home.articlesTitle}
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-6">
              <div
                role="tablist"
                aria-label={isEn ? 'Filter article and news categories' : 'Filter kategori artikel dan berita'}
                className="flex items-center gap-5 overflow-x-auto"
              >
                {(['Semua', ...ARTICLE_CATEGORIES] as const).map((cat) => {
                  const isSelected = newsCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setNewsCategory(cat)}
                      className={`relative pb-2 text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isSelected
                          ? 'text-[var(--color-primary-dark)] font-bold'
                          : 'text-slate-500 hover:text-slate-900 font-medium'
                      }`}
                    >
                      {t.articlesPage.catLabels[cat]}
                      {isSelected && (
                        <motion.span
                          layoutId="home-article-tab-underline"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[var(--color-accent)]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  value={newsQuery}
                  onChange={(e) => setNewsQuery(e.target.value)}
                  aria-label={isEn ? 'Search articles on home page' : 'Cari artikel di beranda'}
                  placeholder={isEn ? 'Search news...' : 'Cari berita...'}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[var(--color-primary)] outline-none"
                />
              </div>
            </div>
          </ScrollReveal>

          {filteredNews.length === 0 ? (
            <ScrollReveal className="bento-surface p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {isEn
                  ? 'No articles or news match that keyword or category yet.'
                  : 'Belum ada artikel atau berita yang cocok dengan kata kunci atau kategori tersebut.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setNewsCategory('Semua');
                  setNewsQuery('');
                }}
                className="relative z-10 btn-pill-cta px-5 py-2.5 text-xs font-bold cursor-pointer"
              >
                {isEn ? 'Show All Articles' : 'Tampilkan Semua Artikel'}
              </button>
            </ScrollReveal>
          ) : (
            <div className="space-y-12">
              {/* Sub-bagian 1: Artikel Terbaru (2 Kartu Ringkas Kiri + 1 Kartu Lebar Kanan) */}
              {visibleArtikel.length > 0 && (
                <div className="space-y-5">
                  <div className="flex items-end justify-between gap-4">
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0e296b]">
                      {isEn ? 'Latest ' : 'Artikel '}
                      <span className="text-[var(--color-accent)]">
                        {isEn ? 'Articles' : 'Terbaru'}
                      </span>
                    </h3>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {visibleArtikel.length} {isEn ? 'items' : 'artikel'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
                    {artikelCompact.map((article, idx) => {
                      const detailView: AppView = {
                        name: 'article-detail',
                        slug: article.slug,
                      };
                      const detailHref = viewToPathname(detailView);
                      const openArticle = (
                        e: React.MouseEvent<HTMLAnchorElement>,
                      ) => {
                        e.preventDefault();
                        onNavigate(detailView);
                      };
                      return (
                        <article
                          key={article.id}
                          className="lg:col-span-1 group relative bg-white rounded-2xl border border-slate-200/90 hover:border-[#1e56d9]/45 shadow-[0_6px_20px_-16px_rgba(11,31,84,0.2)] hover:shadow-[0_18px_36px_-20px_rgba(11,31,84,0.28)] overflow-hidden flex flex-col transition-all duration-200"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#1e56d9] to-[#ffb72b] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 z-10"
                          />
                          <a
                            href={detailHref}
                            onClick={openArticle}
                            className="relative block aspect-[16/10] bg-slate-100 overflow-hidden"
                          >
                            <ResilientImage
                              src={article.foto}
                              alt={article.judul}
                              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                              fallbackTitle={article.judul}
                            />
                            <span
                              aria-hidden="true"
                              className="absolute top-3 left-3 font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded bg-[#061332]/75 text-[#ffd166] backdrop-blur-sm"
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </a>
                          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                            <div className="space-y-1.5">
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                <span className="text-[var(--color-primary)]">
                                  {t.articlesPage.catLabels[article.kategori]}
                                </span>
                                <span aria-hidden="true"> · </span>
                                <span className="tabular-nums">
                                  {formatTanggalIndonesia(article.tanggal)}
                                </span>
                              </p>
                              <h4 className="font-display text-[15px] font-bold leading-snug line-clamp-3">
                                <a
                                  href={detailHref}
                                  onClick={openArticle}
                                  className="text-[var(--color-ink)] hover:text-[var(--color-primary)] group-hover:text-[var(--color-primary)] transition-colors"
                                >
                                  {tr(article.judul)}
                                </a>
                              </h4>
                            </div>
                            <p className="pt-2 border-t border-slate-100 text-[11px] font-medium text-slate-500 flex items-center justify-between gap-2">
                              <span className="tabular-nums">
                                {estimateReadMinutes(article.isi)} {isEn ? 'min read' : 'mnt baca'}
                              </span>
                              <ArrowRight
                                className="w-3.5 h-3.5 text-[var(--color-primary)] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
                                aria-hidden="true"
                              />
                            </p>
                          </div>
                        </article>
                      );
                    })}

                    {artikelWide && (() => {
                      const detailView: AppView = {
                        name: 'article-detail',
                        slug: artikelWide.slug,
                      };
                      const detailHref = viewToPathname(detailView);
                      return (
                        <article
                          onMouseMove={handleTiltMove}
                          onMouseLeave={handleTiltLeave}
                          className="tilt-3d-card lg:col-span-2 group relative rounded-2xl overflow-hidden border border-slate-200/80 hover:border-[#ffb72b]/55 bg-[#0b2358] min-h-[290px] sm:min-h-[320px] shadow-[0_14px_34px_-18px_rgba(11,31,84,0.38)] hover:shadow-[0_24px_48px_-20px_rgba(11,31,84,0.48)] flex flex-col justify-end"
                        >
                          <a
                            href={detailHref}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(detailView);
                            }}
                            className="absolute inset-0 block"
                            aria-label={tr(artikelWide.judul)}
                          >
                            <ResilientImage
                              src={artikelWide.foto}
                              alt={artikelWide.judul}
                              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                              fallbackTitle={artikelWide.judul}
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
                          <div className="relative z-10 p-5 sm:p-7 space-y-2.5 text-white pointer-events-none">
                            <span
                              aria-hidden="true"
                              className="block w-10 h-[2px] rounded-full bg-[#ffb72b]"
                            />
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FFE2B5] tabular-nums">
                              {formatTanggalIndonesia(artikelWide.tanggal)} ·{' '}
                              {t.articlesPage.catLabels[artikelWide.kategori]}
                            </p>
                            <h4 className="font-display text-lg sm:text-2xl font-bold leading-snug line-clamp-2 group-hover:text-[#FFE2B5] transition-colors">
                              {tr(artikelWide.judul)}
                            </h4>
                            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffd166] pt-1">
                              <span>{isEn ? 'Read Article' : 'Baca Selengkapnya'}</span>
                              <ArrowRight
                                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                                aria-hidden="true"
                              />
                            </p>
                          </div>
                        </article>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Sub-bagian 2: Berita Kampus (Gaya Majalah Editorial: 1 Unggulan + Daftar Bernomor) */}
              {visibleBerita.length > 0 && (() => {
                const leadBerita = visibleBerita[0];
                const restBerita = visibleBerita.slice(1);
                const leadDetailView: AppView = {
                  name: 'article-detail',
                  slug: leadBerita.slug,
                };
                const leadDetailHref = viewToPathname(leadDetailView);
                const hasRest = restBerita.length > 0;
                return (
                  <div className="space-y-6 pt-10 border-t border-slate-200/90">
                    <div className="flex items-end justify-between gap-4">
                      <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0e296b]">
                        {isEn ? 'Campus ' : 'Berita '}
                        <span className="text-[var(--color-accent)]">
                          {isEn ? 'News' : 'Kampus'}
                        </span>
                      </h3>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        {visibleBerita.length} {isEn ? 'news' : 'berita'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                      {/* Berita Utama Kiri */}
                      <ScrollReveal
                        className={hasRest ? 'lg:col-span-7 h-full' : 'lg:col-span-12 h-full'}
                      >
                        <article
                          onMouseMove={handleTiltMove}
                          onMouseLeave={handleTiltLeave}
                          className={`tilt-3d-card relative h-full min-h-[340px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-slate-200/80 hover:border-[#ffb72b]/55 bg-[#061332] shadow-[0_18px_40px_-22px_rgba(11,31,84,0.42)] group flex flex-col justify-end ${
                            !hasRest ? 'lg:min-h-[360px]' : ''
                          }`}
                        >
                          <a
                            href={leadDetailHref}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(leadDetailView);
                            }}
                            className="absolute inset-0 block"
                            aria-label={tr(leadBerita.judul)}
                          >
                            <ResilientImage
                              src={leadBerita.foto}
                              alt={leadBerita.judul}
                              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                              fallbackTitle={leadBerita.judul}
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#061332]/95 via-[#061332]/50 to-[#061332]/12"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 tilt-3d-sheen pointer-events-none"
                            />
                          </a>

                          <span
                            aria-hidden="true"
                            className="relative z-10 self-start ml-6 sm:ml-8 mt-6 mb-auto font-mono text-[11px] font-bold uppercase tracking-[0.18em] px-2.5 py-1 rounded bg-[#061332]/75 text-[#ffd166] border border-[#ffd166]/30 backdrop-blur-sm pointer-events-none"
                          >
                            {isEn ? 'Featured News' : 'Sorotan Utama'} · 01
                          </span>

                          <div className="relative z-10 p-6 sm:p-8 space-y-3 text-white pointer-events-none">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FFE2B5] tabular-nums">
                              {t.articlesPage.catLabels[leadBerita.kategori]}
                              <span aria-hidden="true"> · </span>
                              {formatTanggalIndonesia(leadBerita.tanggal)}
                            </p>
                            <h4 className="font-display text-xl sm:text-2xl lg:text-[28px] font-bold leading-tight line-clamp-3 group-hover:text-[#FFE2B5] transition-colors max-w-2xl">
                              {tr(leadBerita.judul)}
                            </h4>
                            <p className="text-sm text-slate-200/90 leading-relaxed line-clamp-2 max-w-xl">
                              {tr(getExcerpt(leadBerita.isi, 140))}
                            </p>
                            <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-200/90">
                              <span className="truncate">{leadBerita.penulis}</span>
                              <span className="inline-flex items-center gap-1.5 font-bold text-[#ffd166]">
                                <span>{isEn ? 'Read Full Story' : 'Baca Berita'}</span>
                                <ArrowRight
                                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                                  aria-hidden="true"
                                />
                              </span>
                            </div>
                          </div>
                        </article>
                      </ScrollReveal>

                      {/* Daftar Berita Horizontal Kanan */}
                      {hasRest && (
                        <div className="lg:col-span-5 bg-white/85 backdrop-blur-sm rounded-2xl border border-slate-200/90 shadow-[0_12px_30px_-22px_rgba(11,31,84,0.22)] divide-y divide-slate-200/90 flex flex-col justify-between overflow-hidden">
                          {restBerita.map((article, idx) => {
                            const detailView: AppView = {
                              name: 'article-detail',
                              slug: article.slug,
                            };
                            const detailHref = viewToPathname(detailView);
                            const openArticle = (
                              e: React.MouseEvent<HTMLAnchorElement>,
                            ) => {
                              e.preventDefault();
                              onNavigate(detailView);
                            };
                            return (
                              <ScrollReveal
                                key={article.id}
                                delayMs={(idx + 1) * 60}
                                className="flex-1 flex"
                              >
                                <article className="group relative flex-1 p-5 sm:p-6 hover:bg-[#f4f7fb]/90 transition-colors flex flex-col justify-center">
                                  <span
                                    aria-hidden="true"
                                    className="absolute inset-y-4 left-0 w-[3px] rounded-r-full bg-[var(--color-accent)] scale-y-0 group-hover:scale-y-100 origin-center transition-transform duration-250"
                                  />
                                  <a
                                    href={detailHref}
                                    onClick={openArticle}
                                    className="flex items-start gap-4"
                                  >
                                    <div className="flex-1 min-w-0 space-y-2">
                                      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                        <span className="font-mono font-bold text-[#0e296b]/45 tabular-nums">
                                          {String(idx + 2).padStart(2, '0')}
                                        </span>
                                        <span aria-hidden="true" className="text-slate-300">
                                          /
                                        </span>
                                        <span className="text-[var(--color-primary)]">
                                          {t.articlesPage.catLabels[article.kategori]}
                                        </span>
                                      </div>
                                      <h4 className="font-display text-base font-bold leading-snug text-[var(--color-ink)] group-hover:text-[var(--color-primary)] transition-colors line-clamp-2">
                                        {tr(article.judul)}
                                      </h4>
                                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                                        {tr(getExcerpt(article.isi, 88))}
                                      </p>
                                      <div className="pt-1 flex items-center gap-3 text-[11px] text-slate-500 tabular-nums">
                                        <span>{formatTanggalIndonesia(article.tanggal)}</span>
                                        <span aria-hidden="true">·</span>
                                        <span>
                                          {estimateReadMinutes(article.isi)}{' '}
                                          {isEn ? 'min' : 'mnt'}
                                        </span>
                                        <ArrowRight
                                          className="w-3.5 h-3.5 ml-auto text-[var(--color-primary)] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                                          aria-hidden="true"
                                        />
                                      </div>
                                    </div>
                                    <div className="relative w-24 sm:w-28 aspect-[4/3] shrink-0 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80">
                                      <ResilientImage
                                        src={article.foto}
                                        alt={article.judul}
                                        className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500"
                                        fallbackTitle={article.judul}
                                      />
                                    </div>
                                  </a>
                                </article>
                              </ScrollReveal>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          <ScrollReveal delayMs={100} className="mt-9 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'articles' })}
              className="btn-lift inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-[var(--color-primary-dark)] bg-white border border-slate-300 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] rounded-full shadow-[0_6px_16px_-10px_rgba(11,31,84,0.22)] cursor-pointer"
            >
              <span>{t.home.articlesAll}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </ScrollReveal>
        </div>
      </section>

      {/* 6B. GALERI KEGIATAN FAKULTAS (Mode Darkroom Safir Gelap agar foto menyala kontras) */}
      {previewGallery.length > 0 && (
        <section
          id="galeri-beranda"
          className="relative py-16 lg:py-22 darkroom-gallery-bg border-y border-white/10 overflow-hidden"
        >
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#ffb72b]/55 to-transparent"
          />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9 pb-6 border-b border-white/12">
              <div className="space-y-2">
                <p className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#ffd166]">
                  <span aria-hidden="true" className="w-6 h-[1.5px] bg-[#ffd166]" />
                  <span>{isEn ? 'Campus Exhibition' : 'Dokumentasi Kampus'}</span>
                </p>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                  {isEn ? 'Gallery & Academic Activities' : 'Galeri Kegiatan Fakultas'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'galeri' })}
                className="btn-lift inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-white/8 border border-white/20 hover:bg-[#ffb72b] hover:border-[#ffb72b] hover:text-[#061332] self-start sm:self-auto cursor-pointer shrink-0 transition-colors"
              >
                <span>{isEn ? 'All Photos' : 'Lihat Semua Galeri'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
              {previewGallery.map((photo, idx) => {
                const isWide = idx % 4 === 0 || idx % 4 === 3;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => onNavigate({ name: 'galeri' })}
                    onMouseMove={handleTiltMove}
                    onMouseLeave={handleTiltLeave}
                    className={`tilt-3d-card group relative overflow-hidden rounded-2xl border border-white/14 hover:border-[#ffd166]/55 bg-[#0b1f50] text-left cursor-pointer shadow-[0_22px_48px_-22px_rgba(0,0,0,0.68)] hover:shadow-[0_28px_56px_-18px_rgba(0,0,0,0.78)] h-[240px] sm:h-[260px] lg:h-[290px] ${
                      isWide ? 'sm:col-span-2 lg:col-span-7' : 'lg:col-span-5'
                    }`}
                  >
                    <ResilientImage
                      src={photo.foto}
                      alt={photo.judul}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500"
                      fallbackTitle={photo.judul}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#040c22]/92 via-[#040c22]/26 to-transparent transition-opacity duration-300"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 tilt-3d-sheen pointer-events-none"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-4 left-4 font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded bg-[#040c22]/72 text-[#ffd166] border border-white/15 backdrop-blur-sm"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4 text-white">
                      <div className="space-y-1.5 min-w-0">
                        <p className="text-[11px] font-semibold tracking-wide text-[#ffd166] tabular-nums whitespace-nowrap overflow-hidden text-ellipsis">
                          {tr(photo.kategori)} · {formatTanggalIndonesia(photo.tanggal)}
                        </p>
                        <p
                          className={`font-display font-bold leading-snug line-clamp-2 group-hover:text-[#FFE2B5] transition-colors ${
                            isWide ? 'text-lg sm:text-xl max-w-xl' : 'text-base sm:text-lg'
                          }`}
                        >
                          {tr(photo.judul)}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="w-9 h-9 rounded-full border border-white/25 bg-[#061332]/55 text-white flex items-center justify-center shrink-0 opacity-75 group-hover:opacity-100 group-hover:bg-[#ffb72b] group-hover:border-[#ffb72b] group-hover:text-[#061332] transition-all duration-200"
                      >
                        <ArrowRight className="w-4 h-4 -rotate-45 group-hover:rotate-0 transition-transform duration-200" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 7. PROGRAM KERJA & AGENDA RAPAT (Kartu Putih Bersih + Panel Biru Safir Kontras) */}
      <section
        id="proker-agenda"
        className="relative py-20 lg:py-24 bg-[#f4f7fb] border-b border-slate-200/80 overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                {lang === 'en'
                  ? 'Faculty Activities · Work Plan & Meetings'
                  : 'Kegiatan & Tata Kelola Fakultas'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold heading-jayabaya-blue">
                {lang === 'en'
                  ? 'Work Programs & Meeting Agenda'
                  : 'Program Kerja & Agenda Rapat'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
              {lang === 'en'
                ? 'Concise overview of active faculty work programs and upcoming leadership meeting schedules.'
                : 'Ringkasan program kerja unggulan yang sedang berjalan serta agenda rapat pimpinan fakultas.'}
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Program Kerja Singkat */}
            <ScrollReveal className="lg:col-span-7 bento-surface p-6 sm:p-8 flex flex-col gap-5 group">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
                    {t.home.prokerTag}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-bold heading-jayabaya-blue mt-0.5">
                    {t.home.prokerTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'proker' })}
                  className="btn-lift text-xs font-bold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.home.prokerAll}
                </button>
              </div>

              <div className="relative z-10 divide-y divide-slate-200/80">
                {visibleWorkPrograms.map((proker) => (
                  <button
                    key={proker.id}
                    type="button"
                    onClick={() => onNavigate({ name: 'proker' })}
                    className="w-full py-4 px-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left group/row hover:bg-[var(--color-soft)]/70 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-[var(--color-primary)]">
                          {tr(proker.bidang)}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{proker.tanggal}</span>
                      </p>
                      <h4 className="font-display text-base font-bold text-[var(--color-ink)] group-hover/row:text-[var(--color-primary)] leading-snug transition-colors">
                        {tr(proker.judul)}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-1">
                        {tr(proker.ringkasan)}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold whitespace-nowrap shrink-0 self-start sm:self-center ${
                        proker.status === 'Terlaksana'
                          ? 'text-emerald-700'
                          : proker.status === 'Berjalan'
                            ? 'text-[#C26100]'
                            : 'text-[var(--color-primary)]'
                      }`}
                    >
                      {tr(proker.status)}
                    </span>
                  </button>
                ))}
              </div>
            </ScrollReveal>

            {/* Agenda Rapat Singkat — Panel Biru Safir Arsitektural */}
            <ScrollReveal
              delayMs={90}
              className="lg:col-span-5 bg-mesh-sapphire text-white rounded-2xl border border-white/15 shadow-[0_18px_38px_-20px_rgba(7,20,52,0.55)] p-6 sm:p-8 flex flex-col gap-5 relative overflow-hidden group"
            >
              <div className="relative z-10 flex items-center justify-between gap-4 pb-4 border-b border-white/12">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFE2B5]">
                    {t.home.rapatTag}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-bold hero-gradient-text mt-0.5">
                    {t.home.rapatTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'rapat' })}
                  className="btn-lift text-xs font-bold text-[#FFE2B5] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.home.rapatAll}
                </button>
              </div>

              <div className="relative z-10 space-y-4">
                {visibleMeetingAgendas.map((agenda) => (
                  <article
                    key={agenda.id}
                    className="glass-surface rounded-2xl p-4 flex items-start gap-4 hover:bg-white/12 transition-colors"
                  >
                    <div className="w-14 shrink-0 rounded-xl bg-white/12 border border-white/20 py-2 px-1.5 text-center">
                      <p className="font-mono text-lg font-extrabold text-[var(--color-accent)] leading-none tabular-nums">
                        {agenda.hari}
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-white/90 mt-1">
                        {tr(agenda.bulan)}
                      </p>
                    </div>
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#FFE2B5]">
                        <span className="font-mono tabular-nums">
                          {agenda.waktu} · {tr(agenda.tempat)}
                        </span>
                        <span className="font-bold text-[var(--color-accent)]">
                          {tr(agenda.status)}
                        </span>
                      </div>
                      <h4 className="font-display text-sm sm:text-base font-bold text-[#bae6fd] leading-snug">
                        {tr(agenda.judul)}
                      </h4>
                      <p className="text-xs text-[var(--color-soft)]/85 line-clamp-2">
                        {tr(agenda.ringkas)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 8. AKSES CEPAT PORTAL KAMPUS (Hub Arsitektural Tenang + Filter Kategori + Info Domain & Fitur Utama) */}
      {(() => {
        const visibleServices =
          serviceCategory === 'Semua'
            ? DIGITAL_SERVICES
            : DIGITAL_SERVICES.filter((srv) => srv.kategori === serviceCategory);
        return (
          <section
            id="portal-cepat"
            className="relative py-20 lg:py-24 services-hub-bg text-white overflow-hidden border-y border-white/10"
          >
            {/* Garis aksen emas tipis di batas atas section */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#ffb72b]/50 to-transparent"
            />
            {/* Ilustrasi geometri orbit & node arsitektural statis (ringan 0% CPU, tidak mencolok) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 640 520"
              fill="none"
              className="pointer-events-none select-none absolute -top-16 -right-24 w-[520px] sm:w-[640px] h-auto opacity-[0.18]"
            >
              <circle cx="420" cy="210" r="110" stroke="#7dd3fc" strokeWidth="1" strokeDasharray="4 6" />
              <circle cx="420" cy="210" r="185" stroke="#93c5fd" strokeWidth="1" opacity="0.65" />
              <circle cx="420" cy="210" r="260" stroke="#ffb72b" strokeWidth="1" strokeDasharray="2 10" opacity="0.55" />
              <line x1="160" y1="210" x2="640" y2="210" stroke="#93c5fd" strokeWidth="0.75" opacity="0.35" />
              <line x1="420" y1="0" x2="420" y2="480" stroke="#93c5fd" strokeWidth="0.75" opacity="0.35" />
              <circle cx="310" cy="210" r="3.5" fill="#ffd166" />
              <circle cx="420" cy="25" r="3" fill="#7dd3fc" />
              <circle cx="574" cy="108" r="4" fill="#ffd166" opacity="0.85" />
              <circle cx="290" cy="342" r="3" fill="#7dd3fc" opacity="0.75" />
              <circle cx="520" cy="364" r="2.5" fill="#ffffff" opacity="0.65" />
              <path d="M310 210 L420 25 L574 108" stroke="#ffd166" strokeWidth="0.75" opacity="0.32" />
              <path d="M310 210 L290 342 L520 364" stroke="#7dd3fc" strokeWidth="0.75" opacity="0.28" />
            </svg>
            <div className="bg-noise-overlay absolute inset-0 pointer-events-none opacity-60" aria-hidden="true" />

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <ScrollReveal className="flex flex-col gap-6 pb-6 border-b border-white/12 mb-9">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-2.5 max-w-2xl">
                    <p className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#ffd166]">
                      <span aria-hidden="true" className="w-6 h-[1.5px] bg-[#ffd166]" />
                      <span>{t.home.portalTag}</span>
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                      {t.home.portalTitle}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-200/80 leading-relaxed">
                      {isEn
                        ? 'Direct access to official Jayabaya academic portals, online learning, digital library, and admissions.'
                        : 'Akses langsung menuju ekosistem digital resmi Universitas Jayabaya untuk perkuliahan, riset, dan pendaftaran.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'layanan' })}
                    className="btn-lift inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-white/8 border border-white/20 hover:bg-[#ffb72b] hover:border-[#ffb72b] hover:text-[#061332] self-start sm:self-auto cursor-pointer shrink-0 transition-colors"
                  >
                    <span>{t.home.portalAll}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div
                  role="tablist"
                  aria-label={isEn ? 'Filter digital campus services' : 'Filter layanan digital kampus'}
                  className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2"
                >
                  {SERVICE_FILTER_TABS.map((tab) => {
                    const isSelected = serviceCategory === tab.key;
                    const count =
                      tab.key === 'Semua'
                        ? DIGITAL_SERVICES.length
                        : DIGITAL_SERVICES.filter((s) => s.kategori === tab.key).length;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setServiceCategory(tab.key)}
                        className={`relative pb-2 text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          isSelected
                            ? 'text-white font-bold'
                            : 'text-slate-300/75 hover:text-white font-medium'
                        }`}
                      >
                        <span>{isEn ? tab.labelEn : tab.labelId}</span>
                        <span className="ml-1.5 font-mono text-[11px] tabular-nums text-[#ffd166]/90">
                          {String(count).padStart(2, '0')}
                        </span>
                        {isSelected && (
                          <motion.span
                            layoutId="home-portal-tab-underline"
                            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#ffb72b]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </ScrollReveal>

              <div
                className={`grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-stretch ${
                  visibleServices.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
                }`}
              >
                {visibleServices.map((srv) => {
                  const globalIdx = DIGITAL_SERVICES.findIndex((item) => item.id === srv.id);
                  const numLabel = String(globalIdx + 1).padStart(2, '0');
                  const accent = getServiceAccent(srv.kategori);
                  const host = extractServiceHost(srv.url);
                  return (
                    <a
                      key={srv.id}
                      href={srv.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseMove={(e) => {
                        handleSpotlightMove(e);
                        handleTiltMove(e);
                      }}
                      onMouseLeave={handleTiltLeave}
                      className="portal-spotlight-card tilt-3d-card relative overflow-hidden h-full rounded-2xl bg-[#0b1f4d]/72 hover:bg-[#0e265d]/86 backdrop-blur-md border border-white/12 hover:border-[#ffd166]/50 shadow-[0_14px_32px_-20px_rgba(0,0,0,0.6)] p-5 sm:p-6 flex flex-col justify-between gap-4 group"
                    >
                      {/* Garis aksen kategori tipis di tepi atas */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${accent.bar} opacity-75 group-hover:opacity-100 transition-opacity`}
                      />
                      {/* Angka watermark arsitektural tipis di kanan atas */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none select-none absolute -top-2 right-3 font-display text-[60px] font-black leading-none text-white/[0.045] group-hover:text-white/[0.085] tabular-nums transition-colors"
                      >
                        {numLabel}
                      </span>

                      <div className="relative z-10 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-xl bg-white/[0.06] border ${accent.iconBorder} flex items-center justify-center shrink-0 transition-colors`}
                            >
                              {renderPortalAnimatedIcon(srv.id)}
                            </div>
                            <div className="min-w-0">
                              <p className={`font-mono text-[11px] font-bold uppercase tracking-wider tabular-nums ${accent.code}`}>
                                {numLabel} · {srv.kode}
                              </p>
                              <p className="text-[11px] text-slate-300/75 truncate">
                                {tr(srv.kategori)}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight
                            className="w-4 h-4 text-slate-400 group-hover:text-[#ffd166] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <h3 className={`font-display text-base sm:text-lg font-bold leading-snug transition-colors ${accent.title}`}>
                            {tr(srv.nama)}
                          </h3>
                          <p className="text-xs sm:text-[13px] text-slate-200/80 leading-relaxed line-clamp-2">
                            {tr(srv.deskripsi)}
                          </p>
                        </div>
                      </div>

                      <div className="relative z-10 pt-3 border-t border-white/12 flex items-center justify-between gap-3">
                        <span className="font-mono text-[11px] text-slate-300/75 group-hover:text-slate-100/95 truncate transition-colors">
                          {host}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffd166] group-hover:text-white shrink-0 transition-colors">
                          <span>{isEn ? 'Open' : 'Buka'}</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>

              {/* Pita direktori domain resmi Universitas Jayabaya */}
              <div className="mt-10 pt-5 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-[11px] text-slate-300/70">
                <p className="font-mono uppercase tracking-[0.14em] text-[#ffd166]/85 shrink-0">
                  {isEn ? 'Official Domains' : 'Domain Resmi'}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono">
                  {DIGITAL_SERVICES.map((srv) => (
                    <a
                      key={`dir-${srv.id}`}
                      href={srv.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="whitespace-nowrap hover:text-[#ffd166] transition-colors"
                    >
                      {extractServiceHost(srv.url)}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* 9. KALENDER AKADEMIK — Buku jadwal bersih di atas kanvas putih */}
      <section id="kalender-akademik" className="relative py-20 lg:py-24 bg-white border-b border-slate-200/80 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <ScrollReveal className="lg:col-span-4 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                {t.calendar.eyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold heading-jayabaya-blue leading-tight">
                {tr(academicCalendar.judul)}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {tr(academicCalendar.intro)}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'kalender-akademik' })}
                  className="btn-pill-cta inline-flex items-center gap-2 px-5 py-3 text-xs font-bold shadow-md cursor-pointer"
                >
                  <CalendarDays className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isEn
                      ? 'Open Full Academic Calendar'
                      : 'Buka Kalender Akademik Lengkap'}
                  </span>
                </button>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={90} className="lg:col-span-8">
              <ol className="bento-surface relative divide-y divide-slate-200/75 overflow-hidden">
                {calendarHighlights.map((item, idx) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.42,
                      delay: idx * 0.055,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative z-10 px-6 py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[var(--color-soft)]/65 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <span className="w-8 h-8 rounded-full bg-[#eef4fc] border border-[#1e56d9]/20 group-hover:bg-[#0b1f50] group-hover:border-[#f5b82e] flex items-center justify-center font-mono text-[11px] font-extrabold text-[var(--color-primary)] group-hover:text-[#ffd166] tabular-nums shrink-0 transition-colors">
                        0{idx + 1}
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          {tr(item.bagian)}
                        </p>
                        <p className="font-display text-sm sm:text-base font-bold text-[var(--color-ink)] group-hover:text-[var(--color-primary)] mt-0.5 transition-colors">
                          {tr(item.kegiatan)}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs sm:text-sm font-bold text-[var(--color-primary-dark)] tabular-nums sm:text-right shrink-0 pl-12 sm:pl-0">
                      {tr(item.periode)}
                    </span>
                  </motion.li>
                ))}
              </ol>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 10. KISAH & JEJAK ALUMNI — Showcase editorial biru safir modern yang bersih & berwibawa */}
      <section
        id="alumni"
        ref={alumniSectionRef}
        onMouseEnter={() => setAlumniPaused(true)}
        onMouseLeave={() => setAlumniPaused(false)}
        onFocusCapture={() => setAlumniPaused(true)}
        onBlurCapture={() => setAlumniPaused(false)}
        onTouchStart={() => setAlumniPaused(true)}
        onTouchEnd={() => setAlumniPaused(false)}
        className="relative py-20 lg:py-24 bg-sapphire-depth text-white overflow-hidden"
      >
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f5b82e]/45 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <img
          src="/images/logo-unjaya.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-24 -left-24 w-72 sm:w-96 opacity-[0.04] grayscale brightness-200"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f5c451]">
                {t.home.alumniTag}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-[-0.025em]">
                {t.home.alumniTitle}
              </h2>
              <AccentRuleReveal className="w-16 h-[3px] rounded-full bg-[var(--color-accent)]" />
              <p className="text-sm sm:text-[15.5px] text-blue-100/82 leading-relaxed pt-1">
                {isEn
                  ? 'Graduates of Information Systems contributing across technology firms, banking, consulting, and digital government.'
                  : 'Lulusan Sistem Informasi Fakultas Ilmu Komputer yang berkiprah di industri teknologi, perbankan, konsultan TI, dan sektor publik.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start md:self-auto shrink-0">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'alumni' })}
                className="group/alumni btn-lift inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#f5c451] hover:text-white bg-white/8 hover:bg-white/14 border border-white/16 rounded-full cursor-pointer transition-colors"
              >
                <span>{isEn ? 'Alumni Network' : 'Ikatan Alumni'}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover/alumni:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              {maxAlumniIndex > 0 && (
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollAlumniToIndex(alumniIndex - 1)}
                    aria-label="Profil alumni sebelumnya"
                    className="w-10 h-10 rounded-full border border-white/18 bg-white/8 hover:border-[#f5b82e]/70 hover:bg-[#f5b82e] text-white hover:text-[#071434] flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollAlumniToIndex(alumniIndex + 1)}
                    aria-label="Profil alumni berikutnya"
                    className="w-10 h-10 rounded-full border border-white/18 bg-white/8 hover:border-[#f5b82e]/70 hover:bg-[#f5b82e] text-white hover:text-[#071434] flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={80}>
            <div
              ref={alumniTrackRef}
              onScroll={(e) => {
                if (maxAlumniIndex <= 0) return;
                const el = e.currentTarget;
                const firstCard = el.children[0] as HTMLElement | undefined;
                if (!firstCard) return;
                const step = firstCard.offsetWidth + 24;
                if (step > 0) {
                  const idx = Math.min(
                    maxAlumniIndex,
                    Math.max(0, Math.round(el.scrollLeft / step)),
                  );
                  if (idx !== alumniIndex) {
                    setAlumniIndex(idx);
                  }
                }
              }}
              aria-roledescription="carousel"
              aria-label="Karosel kisah dan jejak alumni"
              className="scroll-snap-row flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4"
            >
              {visibleAlumniStories.map((alumni, idx) => (
                <article
                  key={alumni.id}
                  onMouseMove={handleSpotlightMove}
                  className="portal-spotlight-card group tech-glass-card snap-start shrink-0 w-[86%] sm:w-[47%] lg:w-[calc((100%-3rem)/3)] rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-7"
                >
                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <Quote
                        className="w-7 h-7 text-[#f5b82e]/90"
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-blue-200/55 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="text-[15px] sm:text-[15.5px] font-serif text-slate-100/95 leading-[1.72]">
                      &ldquo;{tr(alumni.kutipan)}&rdquo;
                    </p>
                  </div>

                  <div className="relative z-10 pt-5 border-t border-white/12 flex items-center gap-4">
                    <div className="w-15 h-15 rounded-full overflow-hidden ring-2 ring-[#f5b82e]/65 ring-offset-2 ring-offset-[#102860] bg-[#142d6b] shrink-0 shadow-[0_6px_18px_rgba(4,12,34,0.45)]">
                      <ResilientImage
                        src={resolveAlumniPortrait(alumni)}
                        alt={alumni.nama}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                        fallbackTitle={alumni.nama}
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="font-display text-[15.5px] font-bold text-white leading-snug truncate">
                        {alumni.nama}
                      </h3>
                      <p className="text-xs text-[#bae6fd]/90 line-clamp-1 leading-snug">
                        {[alumni.peran, alumni.perusahaan]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      {alumni.angkatan && (
                        <p className="font-mono text-[11px] font-semibold text-[#f5c451] tabular-nums pt-0.5">
                          {isEn ? `Class of ${alumni.angkatan}` : `Angkatan ${alumni.angkatan}`}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {maxAlumniIndex > 0 && (
              <div
                role="tablist"
                aria-label="Pilih geseran profil alumni"
                className="mt-7 flex items-center justify-center gap-2"
              >
                {Array.from({ length: maxAlumniIndex + 1 }, (_, idx) => {
                  const isActive = idx === alumniIndex;
                  return (
                    <button
                      key={`alumni-dot-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Geser ke profil alumni ${idx + 1}`}
                      onClick={() => scrollAlumniToIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'w-8 bg-[#f5b82e]'
                          : 'w-2 bg-white/25 hover:bg-white/45'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </ScrollReveal>
        </div>
      </section>

      {/* 11. KONTAK & LOKASI — Baris kontak horizontal rapi dengan email satu baris */}
      <section
        id="kontak"
        className="relative py-20 lg:py-24 bg-white overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Dark Architectural Info Panel */}
            <ScrollReveal className="lg:col-span-5 bg-mesh-sapphire text-white rounded-2xl border border-white/14 p-7 sm:p-9 flex flex-col justify-between gap-6 relative overflow-hidden shadow-[0_20px_42px_-20px_rgba(7,20,52,0.58)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-[#f5b82e]/90 to-transparent"
              />
              <div className="relative z-10 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f5c451]">
                  {t.home.contactTag}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {t.home.contactTitle}
                </h2>
                <p className="text-sm text-slate-200/88 leading-relaxed">
                  {t.home.contactDesc}
                </p>
              </div>

              <dl className="relative z-10 space-y-4 text-sm pt-6 border-t border-white/12">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#f5b82e] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-[#f5c451]">
                      {isEn ? 'Pulomas Campus' : 'Kampus Pulomas'}
                    </dt>
                    <dd className="text-white/95 text-xs sm:text-sm mt-0.5 leading-relaxed">
                      {contactInfo.alamat}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#f5b82e] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-[#f5c451]">
                      {isEn ? 'Service Hours' : 'Jam Layanan'}
                    </dt>
                    <dd className="text-xs sm:text-sm text-white/90 mt-0.5">
                      {tr(contactInfo.jamLayanan)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Building2 className="w-4 h-4 text-[#f5b82e] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-[#f5c451]">
                      {isEn ? 'Public Transit Access' : 'Akses Transportasi Umum'}
                    </dt>
                    <dd className="text-xs sm:text-sm text-white/90 mt-0.5 leading-relaxed">
                      {isEn
                        ? 'Directly connected to Pulomas LRT Station & TransJakarta Pulomas Corridor.'
                        : 'Terhubung langsung dari Stasiun LRT Pulomas & Koridor TransJakarta Pulomas.'}
                    </dd>
                  </div>
                </div>
              </dl>
            </ScrollReveal>

            {/* Saluran Kontak Resmi — Baris horizontal agar email panjang tetap satu baris rapi */}
            <ScrollReveal
              delayMs={90}
              className="lg:col-span-7 bento-surface p-7 sm:p-9 flex flex-col justify-between gap-6"
            >
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--color-primary)]">
                  {isEn ? 'Official Information Desk' : 'Layanan Informasi Resmi'}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0b1f50]">
                  {isEn ? 'Contact the Faculty Secretariat' : 'Hubungi Sekretariat Fakultas'}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                  {isEn
                    ? 'To protect information security, all inquiries regarding S1 Sistem Informasi lectures, admissions, and partnerships are handled directly through the verified official channels below.'
                    : 'Untuk menjaga keamanan informasi, seluruh pertanyaan seputar perkuliahan S1 Sistem Informasi, PMB, maupun kerja sama dilayani langsung melalui saluran resmi terverifikasi berikut.'}
                </p>
              </div>

              <div className="divide-y divide-slate-200 border-y border-slate-200">
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="py-4 px-2 -mx-2 rounded-lg flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#f1f5fb] border border-slate-200 text-[#0b1f50] group-hover:bg-[#0b1f50] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {isEn ? 'Official Email' : 'Email Resmi'}
                      </p>
                      <p className="font-display text-sm sm:text-base font-bold text-[#0b1f50] truncate group-hover:text-[var(--color-primary)] transition-colors">
                        {contactInfo.email}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[var(--color-primary)] shrink-0 transition-colors" aria-hidden="true" />
                </a>

                <a
                  href="https://wa.me/62214700872"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-4 px-2 -mx-2 rounded-lg flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#f1f5fb] border border-slate-200 text-[#0b1f50] group-hover:bg-[#0b1f50] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {isEn ? 'WhatsApp Desk' : 'WhatsApp Layanan'}
                      </p>
                      <p className="font-display text-sm sm:text-base font-bold text-[#0b1f50] truncate group-hover:text-[var(--color-primary)] transition-colors">
                        {isEn ? 'Chat Secretariat' : 'Chat Sekretariat Resmi'}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[var(--color-primary)] shrink-0 transition-colors" aria-hidden="true" />
                </a>

                <a
                  href={telHref}
                  className="py-4 px-2 -mx-2 rounded-lg flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#f1f5fb] border border-slate-200 text-[#0b1f50] group-hover:bg-[#0b1f50] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <Phone className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {isEn ? 'Campus Phone' : 'Telepon Kampus'}
                      </p>
                      <p className="font-mono text-sm sm:text-base font-bold text-[#0b1f50] tabular-nums truncate group-hover:text-[var(--color-primary)] transition-colors">
                        {contactInfo.telepon}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[var(--color-primary)] shrink-0 transition-colors" aria-hidden="true" />
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <a
                  href="https://pmb.jayabaya.ac.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill-cta inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold"
                >
                  <span>{isEn ? 'Official Admissions Portal' : 'Portal PMB Resmi'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'kontak' })}
                  className="text-xs font-bold text-[#0b1f50] hover:text-[var(--color-primary)] underline underline-offset-4 decoration-slate-300 cursor-pointer"
                >
                  {t.home.contactBtn} &rarr;
                </button>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal delayMs={80} className="mt-6">
            <CampusLocationMap />
          </ScrollReveal>
        </div>
      </section>

    </div>
  );
}
