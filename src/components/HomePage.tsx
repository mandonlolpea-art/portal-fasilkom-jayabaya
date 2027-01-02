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
  ClipboardList,
  Clock,
  Compass,
  Download,
  GraduationCap,
  Laptop,
  Library,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Search,
  Star,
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
      bar: 'from-[#1e56d9] via-[#3b82f6] to-[#ff9814]',
      code: 'text-[#ffd166]',
      iconBorder: 'border-[#ffaa22]/40 group-hover:border-[#ffaa22]/80',
      title: 'text-white group-hover:text-[#ffe08a]',
      dot: 'bg-[#ffaa22]',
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
  researchItems = [],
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

  // # State filter & pencarian terpadu Kabar Kampus & Artikel
  type UnifiedNewsFilter = 'Semua' | 'artikel' | 'berita' | ArticleCategory;
  const [newsFilter, setNewsFilter] = useState<UnifiedNewsFilter>('Semua');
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

  const allPublishedNews = useMemo(
    () => filterArticles(articles, { status: 'terbit' }),
    [articles],
  );
  const totalPublishedArtikel = useMemo(
    () => allPublishedNews.filter((a) => (a.tipe ?? 'artikel') === 'artikel').length,
    [allPublishedNews],
  );
  const totalPublishedBerita = useMemo(
    () => allPublishedNews.filter((a) => a.tipe === 'berita').length,
    [allPublishedNews],
  );

  const filteredNews = useMemo(
    () =>
      filterArticles(articles, {
        status: 'terbit',
        type:
          newsFilter === 'artikel' || newsFilter === 'berita'
            ? newsFilter
            : undefined,
        category:
          newsFilter !== 'Semua' &&
          newsFilter !== 'artikel' &&
          newsFilter !== 'berita'
            ? newsFilter
            : 'Semua',
        query: newsQuery,
      }),
    [articles, newsFilter, newsQuery],
  );

  const visibleNews = useMemo(
    () => filteredNews.slice(0, 6),
    [filteredNews],
  );
  const featuredStory = visibleNews[0];
  const secondaryStory = visibleNews[1];
  const miniStories = visibleNews.slice(2, 5);
  const stripStory =
    visibleNews[5] ??
    allPublishedNews.find(
      (item) =>
        item.id !== featuredStory?.id &&
        item.id !== secondaryStory?.id &&
        !miniStories.some((m) => m.id === item.id),
    ) ??
    allPublishedNews[0];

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
        getExcerpt(a.isi, 180),
        getExcerpt(a.isi, 138),
        getExcerpt(a.isi, 118),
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

      {/* 4. FOKUS VISI, MISI & TUJUAN UTAMA — Bento kaca biru safir premium dengan aksen emas Jayabaya */}
      <section
        id="visi-misi"
        className="relative py-16 lg:py-20 bg-sapphire-depth text-white overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="vision-aurora pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(147,197,253,0.45) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[46rem] h-[18rem] rounded-full bg-[#1e56d9]/18 blur-[95px]"
        />
        <div
          className="absolute inset-x-0 top-0 h-[2px] accent-rule-blue-gold opacity-85 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Tengah Elegan */}
          <ScrollReveal className="max-w-2xl mx-auto text-center space-y-3 mb-10 lg:mb-12">
            <p className="inline-flex items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em] text-[#ffd166]">
              <span aria-hidden="true" className="w-8 h-px bg-gradient-to-r from-transparent to-[#ffb72b]" />
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#ffb72b]" aria-hidden="true" />
                <span>{isEn ? 'Faculty Vision & Mission' : 'Visi & Misi Fakultas'}</span>
              </span>
              <span aria-hidden="true" className="w-8 h-px bg-gradient-to-l from-transparent to-[#ffb72b]" />
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-[-0.025em] text-white leading-[1.12]">
              {isEn ? 'Vision, Mission & Key Objectives' : 'Visi, Misi & Tujuan Utama'}
            </h2>
            <p className="text-sm sm:text-[15.5px] text-blue-100/78 leading-relaxed">
              {isEn
                ? 'Strategic direction and commitment of the Faculty of Computer Science, Universitas Jayabaya toward the digital future.'
                : 'Arah strategis dan komitmen Fakultas Ilmu Komputer Universitas Jayabaya menuju masa depan teknologi digital.'}
            </p>
          </ScrollReveal>

          {/* Grid Bento Asimetris */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
            {/* Kolom Kiri: Kartu Visi + Kartu Tujuan Utama */}
            <ScrollReveal className="lg:col-span-5 flex flex-col gap-5">
              {/* Kartu Visi */}
              <div className="group relative flex-1 rounded-3xl border border-white/12 hover:border-[#ffb72b]/45 bg-[#0c1e4a]/78 backdrop-blur-md p-7 sm:p-8 shadow-[0_24px_60px_-28px_rgba(2,8,28,0.85)] overflow-hidden transition-colors duration-300 flex flex-col justify-between gap-6">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[4px] bg-gradient-to-b from-[#ffd166] via-[#ff9408] to-[#ff7b00] shadow-[0_0_20px_rgba(255,168,28,0.6)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#ffb72b]/10 blur-3xl group-hover:bg-[#ffb72b]/16 transition-colors duration-500"
                />

                <div className="relative z-10 flex items-center justify-between gap-3">
                  <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#ffd166]">
                    <span aria-hidden="true" className="w-5 h-[2px] rounded-full bg-[#ffb72b]" />
                    <span>{isEn ? 'Faculty Vision' : 'Visi Fakultas'}</span>
                  </p>
                  <Quote
                    className="w-8 h-8 text-[#ffb72b]/35 shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <p className="relative z-10 font-display text-xl sm:text-[1.42rem] lg:text-[1.52rem] font-semibold leading-[1.5] text-white tracking-[-0.01em]">
                  &ldquo;{tr(visi)}&rdquo;
                </p>

                <div className="relative z-10 pt-4 border-t border-white/10 flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#ffd166]/85">
                  <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#ffb72b]" />
                  <span>{isEn ? 'Universitas Jayabaya · Pulomas' : 'Universitas Jayabaya · Pulomas'}</span>
                </div>
              </div>

              {/* Kartu Tujuan Utama */}
              <div className="relative rounded-3xl border border-white/12 hover:border-[#ffb72b]/35 bg-[#0b1b42]/72 backdrop-blur-md p-6 sm:p-7 shadow-[0_18px_48px_-26px_rgba(2,8,28,0.8)] transition-colors duration-300 space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ffd166]">
                    {isEn ? 'Key Objectives' : 'Tujuan Utama'}
                  </p>
                  <span className="font-mono text-[11px] text-blue-200/70 tabular-nums">
                    {String(Math.min(goals.length, 2)).padStart(2, '0')} {isEn ? 'pillars' : 'fokus'}
                  </span>
                </div>
                <ul className="space-y-3.5 text-xs sm:text-[13.5px] text-slate-200/92 leading-relaxed">
                  {goals.slice(0, 2).map((goal) => (
                    <li key={goal} className="flex items-start gap-3">
                      <CheckCircle2
                        className="w-4 h-4 text-[#ffb72b] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{tr(goal)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            {/* Kolom Kanan: Misi Fakultas dalam kartu kaca gelap senada agar seimbang dengan Visi & Tujuan, isi 01–04 tetap bersih tanpa kotak bertumpuk */}
            <ScrollReveal delayMs={80} className="lg:col-span-7 flex">
              <div className="group/misi relative w-full h-full rounded-3xl border border-white/12 hover:border-[#ffb72b]/40 bg-[#0c1e4a]/78 backdrop-blur-md p-7 sm:p-8 shadow-[0_24px_60px_-28px_rgba(2,8,28,0.85)] overflow-hidden transition-colors duration-300 flex flex-col justify-between">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-14 -top-14 w-52 h-52 rounded-full bg-[#ffb72b]/8 blur-3xl group-hover/misi:bg-[#ffb72b]/14 transition-colors duration-500"
                />

                <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-white/12">
                  <div className="space-y-1.5">
                    <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#ffd166]">
                      <span aria-hidden="true" className="w-5 h-[2px] rounded-full bg-[#ffb72b]" />
                      <span>{isEn ? 'Faculty Mission' : 'Misi Fakultas'}</span>
                    </p>
                    <h3 className="font-display text-2xl sm:text-[1.8rem] font-extrabold text-white tracking-tight">
                      {isEn
                        ? 'Faculty of Computer Science Mission'
                        : 'Misi Fakultas Ilmu Komputer'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'profil' })}
                    className="group/link inline-flex items-center gap-1.5 text-xs font-bold text-[#ffd166] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-1"
                  >
                    <span>{isEn ? 'Full Profile' : 'Profil Lengkap'}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <ol className="relative z-10 flex-1 flex flex-col justify-between divide-y divide-white/10 mt-2">
                  {misi.map((itemMisi, idx) => (
                    <motion.li
                      key={itemMisi}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.42,
                        delay: idx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="group flex-1 py-4 sm:py-5 px-3 sm:px-4 -mx-3 sm:-mx-4 rounded-2xl hover:bg-white/[0.05] flex items-center gap-4 sm:gap-5 transition-colors duration-200"
                    >
                      <span className="font-mono text-xs sm:text-[13px] font-bold text-[#ffd166] tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="text-sm sm:text-[15px] text-slate-100/90 group-hover:text-white leading-[1.68] transition-colors">
                        {tr(itemMisi)}
                      </p>
                    </motion.li>
                  ))}
                </ol>
              </div>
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
                className="absolute inset-x-0 top-0 h-[3px] accent-rule-blue-gold z-10"
              />
              <motion.div
                style={prefersReducedMotion ? undefined : { y: deanPortraitY }}
                className="relative z-10 flex flex-col items-center w-full will-change-transform"
              >
                <div className="relative w-56 sm:w-64 lg:w-full max-w-[268px] aspect-[3/4] rounded-2xl overflow-hidden ring-2 ring-[#ffb72b]/70 ring-offset-4 ring-offset-[#0b1f50] shadow-[0_24px_48px_-18px_rgba(4,12,34,0.72)] bg-[#0e296b]">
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
                    className="w-12 h-[2px] rounded-full accent-rule-blue-gold mx-auto mt-3"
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

      {/* 6. KABAR KAMPUS & ARTIKEL TERPADU (Bento Editorial Modern + Filter Pintar + Highlight Strip) */}
      <section
        id="artikel"
        className="relative py-20 lg:py-24 bg-[#f5f8fd] editorial-grid-bg border-b border-slate-200/80 overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <ScrollReveal className="space-y-2 mb-7">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#b45309]">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#ff9408]" />
              <span>
                {isEn
                  ? 'Latest Updates · Fasilkom Jayabaya'
                  : 'Update Terkini Fasilkom Jayabaya'}
              </span>
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-[#0b1f50]">
              {isEn ? 'Campus News & Articles' : 'Kabar Kampus & Artikel'}
            </h2>
          </ScrollReveal>

          {/* Baris Filter Terpadu + Pencarian + Lihat Semua Arsip */}
          <ScrollReveal className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-8">
            <div
              role="tablist"
              aria-label={
                isEn
                  ? 'Filter campus news and articles'
                  : 'Filter kabar kampus dan artikel'
              }
              className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0"
            >
              {(
                [
                  { key: 'Semua', label: isEn ? 'All Updates' : 'Semua Kabar' },
                  { key: 'artikel', label: isEn ? 'Articles' : 'Artikel' },
                  { key: 'berita', label: isEn ? 'Campus News' : 'Berita Kampus' },
                  ...ARTICLE_CATEGORIES.map((cat) => ({
                    key: cat,
                    label: t.articlesPage.catLabels[cat],
                  })),
                ] as const
              ).map((item) => {
                const isSelected = newsFilter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setNewsFilter(item.key)}
                    className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-[#0b1f50] text-[#ffd166] border-[#0b1f50] shadow-[0_6px_18px_-10px_rgba(11,31,80,0.65)]'
                        : 'bg-white text-slate-600 border-slate-200/90 hover:border-[#1e56d9]/45 hover:text-[#0b1f50]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <div className="relative w-full sm:w-56">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={newsQuery}
                  onChange={(e) => setNewsQuery(e.target.value)}
                  aria-label={
                    isEn ? 'Search articles on home page' : 'Cari artikel atau berita di beranda'
                  }
                  placeholder={
                    isEn ? 'Search articles, news...' : 'Cari artikel, berita...'
                  }
                  className="w-full pl-9 pr-3.5 py-2 text-xs rounded-full border border-slate-200/95 bg-white text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[#1e56d9] outline-none shadow-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'articles' })}
                className="btn-lift inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#0b1f50] bg-white border border-slate-200/95 hover:border-[#ffb72b]/80 hover:bg-[#fffaf0] shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{isEn ? 'View All Archive' : 'Lihat Semua Arsip'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#d97706]" aria-hidden="true" />
              </button>
            </div>
          </ScrollReveal>

          {filteredNews.length === 0 ? (
            <ScrollReveal className="bento-surface p-12 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {isEn
                  ? 'No articles or news match that keyword or filter yet.'
                  : 'Belum ada kabar atau artikel yang cocok dengan filter atau kata kunci tersebut.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setNewsFilter('Semua');
                  setNewsQuery('');
                }}
                className="btn-pill-cta px-5 py-2.5 text-xs font-bold cursor-pointer"
              >
                {isEn ? 'Show All Updates' : 'Tampilkan Semua Kabar'}
              </button>
            </ScrollReveal>
          ) : (
            <div className="space-y-5">
              {/* Grid Bento Asimetris: 1 Sorotan Besar Kiri + (1 Horizontal + 3 Mini) Kanan */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
                {/* KIRI: Featured Lead Story */}
                {featuredStory && (() => {
                  const detailView: AppView = {
                    name: 'article-detail',
                    slug: featuredStory.slug,
                  };
                  const detailHref = viewToPathname(detailView);
                  const isBerita = featuredStory.tipe === 'berita';
                  const openFeatured = (e: React.MouseEvent<HTMLElement>) => {
                    e.preventDefault();
                    onNavigate(detailView);
                  };
                  return (
                    <ScrollReveal className={secondaryStory ? 'lg:col-span-6 flex' : 'lg:col-span-12 flex'}>
                      <article className="group w-full bg-white rounded-3xl border border-slate-200/90 hover:border-[#ffb72b]/75 shadow-[0_14px_38px_-24px_rgba(11,31,80,0.28)] hover:shadow-[0_24px_50px_-24px_rgba(11,31,80,0.34)] overflow-hidden flex flex-col transition-all duration-300">
                        <a
                          href={detailHref}
                          onClick={openFeatured}
                          className="relative block flex-1 min-h-[290px] sm:min-h-[340px] lg:min-h-[370px] bg-slate-100 overflow-hidden"
                        >
                          <ResilientImage
                            src={featuredStory.foto}
                            alt={featuredStory.judul}
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                            fallbackTitle={featuredStory.judul}
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061332]/65 via-transparent to-[#061332]/18"
                          />
                          <span className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#061332]/82 border border-white/20 backdrop-blur-md text-[11px] font-bold uppercase tracking-[0.12em] text-white">
                            <span>
                              {isBerita
                                ? isEn ? 'Top News' : 'Sorotan Utama'
                                : isEn ? 'Featured Article' : 'Artikel Pilihan'}
                            </span>
                            <span className="font-mono text-[#ffd166]">01</span>
                          </span>
                          {/* Pill emas hangat menyatu di tepi bawah foto sesuai referensi */}
                          <span className="absolute bottom-3.5 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#ffbf3c] to-[#ffd973] text-[#4a2100] text-[10.5px] font-extrabold uppercase tracking-[0.08em] shadow-[0_6px_18px_-8px_rgba(7,20,54,0.75)]">
                            <Star className="w-3 h-3 fill-[#9a3412] text-[#9a3412]" aria-hidden="true" />
                            <span>{t.articlesPage.catLabels[featuredStory.kategori]}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatTanggalIndonesia(featuredStory.tanggal)}
                            </span>
                          </span>
                        </a>

                        <div className="p-6 sm:p-7 flex flex-col gap-3">
                          <h3 className="font-display text-xl sm:text-[1.58rem] font-extrabold leading-[1.24] text-[#0b1f50] line-clamp-2">
                            <a
                              href={detailHref}
                              onClick={openFeatured}
                              className="hover:text-[var(--color-primary)] group-hover:text-[var(--color-primary)] transition-colors"
                            >
                              {tr(featuredStory.judul)}
                            </a>
                          </h3>

                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                            {tr(getExcerpt(featuredStory.isi, 180))}
                          </p>

                          <div className="pt-4 mt-1 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs text-slate-500 font-medium truncate">
                              <span>{featuredStory.penulis}</span>
                              <span aria-hidden="true"> · </span>
                              <span className="tabular-nums">
                                {estimateReadMinutes(featuredStory.isi)}{' '}
                                {isEn ? 'min read' : 'mnt baca'}
                              </span>
                            </p>
                            <a
                              href={detailHref}
                              onClick={openFeatured}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#ff9408] to-[#ffb72b] hover:brightness-105 text-[#071436] text-xs font-extrabold shadow-[0_8px_20px_-10px_rgba(255,148,8,0.8)] transition-all whitespace-nowrap shrink-0"
                            >
                              <span>{isEn ? 'Read More' : 'Baca Selengkapnya'}</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </article>
                    </ScrollReveal>
                  );
                })()}

                {/* KANAN: 1 Kartu Horizontal Split + 3 Kartu Mini Grid (Proporsional Tanpa Space Kosong) */}
                {secondaryStory && (
                  <div className="lg:col-span-6 flex flex-col gap-5 justify-between">
                    {(() => {
                      const detailView: AppView = {
                        name: 'article-detail',
                        slug: secondaryStory.slug,
                      };
                      const detailHref = viewToPathname(detailView);
                      const isBerita = secondaryStory.tipe === 'berita';
                      const openSecondary = (e: React.MouseEvent<HTMLElement>) => {
                        e.preventDefault();
                        onNavigate(detailView);
                      };
                      return (
                        <ScrollReveal delayMs={60}>
                          <article className="group bg-white rounded-3xl border border-slate-200/90 hover:border-[#1e56d9]/45 shadow-[0_10px_28px_-22px_rgba(11,31,80,0.22)] hover:shadow-[0_18px_40px_-22px_rgba(11,31,80,0.28)] overflow-hidden grid grid-cols-1 sm:grid-cols-12 transition-all duration-300">
                            <a
                              href={detailHref}
                              onClick={openSecondary}
                              className="relative sm:col-span-5 block aspect-[16/10] sm:aspect-auto sm:min-h-[212px] bg-slate-100 overflow-hidden"
                            >
                              <ResilientImage
                                src={secondaryStory.foto}
                                alt={secondaryStory.judul}
                                className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                                fallbackTitle={secondaryStory.judul}
                              />
                              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#061332]/78 text-[#ffd166] text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                                {isBerita ? (isEn ? 'News' : 'Berita') : (isEn ? 'Article' : 'Artikel')}
                              </span>
                            </a>
                            <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-2.5">
                              <div className="space-y-2">
                                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 tabular-nums">
                                  <span className="text-[var(--color-primary)]">
                                    {t.articlesPage.catLabels[secondaryStory.kategori]}
                                  </span>
                                  <span aria-hidden="true"> · </span>
                                  <span>{formatTanggalIndonesia(secondaryStory.tanggal)}</span>
                                </p>
                                <h3 className="font-display text-base sm:text-[17px] font-extrabold leading-snug text-[#0b1f50] line-clamp-2">
                                  <a
                                    href={detailHref}
                                    onClick={openSecondary}
                                    className="hover:text-[var(--color-primary)] group-hover:text-[var(--color-primary)] transition-colors"
                                  >
                                    {tr(secondaryStory.judul)}
                                  </a>
                                </h3>
                                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                                  {tr(getExcerpt(secondaryStory.isi, 138))}
                                </p>
                              </div>
                              <a
                                href={detailHref}
                                onClick={openSecondary}
                                className="mt-1 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0b1f50] hover:text-[#d97706] transition-colors w-fit"
                              >
                                <span>
                                  {isBerita
                                    ? isEn ? 'Read News' : 'Baca Berita'
                                    : isEn ? 'Read Article' : 'Baca Artikel'}
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                              </a>
                            </div>
                          </article>
                        </ScrollReveal>
                      );
                    })()}

                    {miniStories.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {miniStories.map((story, idx) => {
                          const detailView: AppView = {
                            name: 'article-detail',
                            slug: story.slug,
                          };
                          const detailHref = viewToPathname(detailView);
                          const isBerita = story.tipe === 'berita';
                          const openStory = (e: React.MouseEvent<HTMLElement>) => {
                            e.preventDefault();
                            onNavigate(detailView);
                          };
                          return (
                            <ScrollReveal key={story.id} delayMs={(idx + 1) * 60} className="flex">
                              <article className="group w-full bg-white rounded-2xl border border-slate-200/90 hover:border-[#1e56d9]/45 shadow-[0_8px_22px_-18px_rgba(11,31,80,0.2)] hover:shadow-[0_16px_34px_-20px_rgba(11,31,80,0.26)] overflow-hidden flex flex-col transition-all duration-250">
                                <a
                                  href={detailHref}
                                  onClick={openStory}
                                  className="relative block aspect-[4/3] bg-slate-100 overflow-hidden"
                                >
                                  <ResilientImage
                                    src={story.foto}
                                    alt={story.judul}
                                    className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                                    fallbackTitle={story.judul}
                                  />
                                </a>
                                <div className="p-4 flex-1 flex flex-col gap-2">
                                  <p className="text-[9.5px] font-bold uppercase tracking-[0.04em] text-slate-400 leading-tight tabular-nums whitespace-nowrap overflow-hidden text-ellipsis">
                                    <span className={isBerita ? 'text-[#b45309]' : 'text-[var(--color-primary)]'}>
                                      {t.articlesPage.catLabels[story.kategori]}
                                    </span>
                                    <span aria-hidden="true"> · </span>
                                    <span>{formatTanggalIndonesia(story.tanggal)}</span>
                                  </p>
                                  <h4 className="font-display text-[13.5px] font-bold leading-snug text-[#0b1f50] line-clamp-3">
                                    <a
                                      href={detailHref}
                                      onClick={openStory}
                                      className="hover:text-[var(--color-primary)] group-hover:text-[var(--color-primary)] transition-colors"
                                    >
                                      {tr(story.judul)}
                                    </a>
                                  </h4>
                                  <p className="text-[11.5px] text-slate-600 leading-relaxed line-clamp-3">
                                    {tr(getExcerpt(story.isi, 118))}
                                  </p>
                                  <a
                                    href={detailHref}
                                    onClick={openStory}
                                    className="mt-auto pt-2.5 inline-flex items-center gap-1 text-[11.5px] font-extrabold text-[#0b1f50] group-hover:text-[#d97706] transition-colors w-fit"
                                  >
                                    <span>
                                      {isBerita
                                        ? isEn ? 'Read News' : 'Baca Berita'
                                        : isEn ? 'Read Article' : 'Baca Artikel'}
                                    </span>
                                    <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                                  </a>
                                </div>
                              </article>
                            </ScrollReveal>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Strip Highlight Bawah + Statistik Real */}
              <ScrollReveal delayMs={100}>
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_8px_24px_-18px_rgba(11,31,80,0.2)] p-4 sm:px-6 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {stripStory && (() => {
                    const detailView: AppView = {
                      name: 'article-detail',
                      slug: stripStory.slug,
                    };
                    const detailHref = viewToPathname(detailView);
                    return (
                      <a
                        href={detailHref}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(detailView);
                        }}
                        className="group flex items-center gap-4 min-w-0 lg:flex-1"
                      >
                        <div className="w-16 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0">
                          <ResilientImage
                            src={stripStory.foto}
                            alt={stripStory.judul}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            fallbackTitle={stripStory.judul}
                          />
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#b45309]">
                            {t.articlesPage.catLabels[stripStory.kategori]}
                          </p>
                          <p className="font-display text-sm font-bold text-[#0b1f50] group-hover:text-[var(--color-primary)] transition-colors truncate">
                            {tr(stripStory.judul)}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            ({formatTanggalIndonesia(stripStory.tanggal)}) — {tr(getExcerpt(stripStory.isi, 92))}
                          </p>
                        </div>
                      </a>
                    );
                  })()}

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-5 sm:gap-7 lg:pl-6 lg:border-l lg:border-slate-200 shrink-0">
                    <div className="space-y-0.5">
                      <p className="font-display text-lg font-extrabold text-[#0b1f50] tabular-nums leading-none">
                        {totalPublishedArtikel}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {isEn ? 'Published Articles' : 'Artikel Terbit'}
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-display text-lg font-extrabold text-[#0b1f50] tabular-nums leading-none">
                        {totalPublishedBerita}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {isEn ? 'Campus News' : 'Berita Kampus'}
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-display text-lg font-extrabold text-[#0b1f50] tabular-nums leading-none">
                        {researchItems.length > 0 ? researchItems.length : workPrograms.length}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {researchItems.length > 0
                          ? isEn ? 'Research & PKM' : 'Riset & PKM'
                          : isEn ? 'Work Programs' : 'Program Kerja'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'articles' })}
                      className="btn-lift inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0b1f50] hover:bg-[#143582] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{isEn ? 'More Updates' : 'Lihat Berita Lainnya'}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#ffd166]" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          )}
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
            className="absolute inset-x-0 top-0 h-[2px] accent-rule-blue-gold opacity-80"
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
                className="btn-lift inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-white/10 border border-white/25 hover:bg-[#ff9d1a] hover:border-[#ffb72b] hover:text-[#0a1f4d] self-start sm:self-auto cursor-pointer shrink-0 transition-colors"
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
                        className="w-9 h-9 rounded-full border border-white/28 bg-[#0c2b6f]/65 text-white flex items-center justify-center shrink-0 opacity-80 group-hover:opacity-100 group-hover:bg-[#ff9d1a] group-hover:border-[#ffb72b] group-hover:text-[#0a1f4d] transition-all duration-200"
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
              className="absolute inset-x-0 top-0 h-[2px] accent-rule-blue-gold opacity-80"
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
              <circle cx="420" cy="210" r="260" stroke="#ffaa22" strokeWidth="1" strokeDasharray="2 10" opacity="0.5" />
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
                    className="btn-lift inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-white/10 border border-white/25 hover:bg-[#ff9d1a] hover:border-[#ffb72b] hover:text-[#0a1f4d] self-start sm:self-auto cursor-pointer shrink-0 transition-colors"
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
                            className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full accent-rule-blue-gold"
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

      {/* 9. KALENDER AKADEMIK — Editorial modern tipografi serif & linimasa berkelompok */}
      {(() => {
        const subtitleMatch = academicCalendar.judul.match(/Semester\s.+$/i);
        const calendarSubtitle = subtitleMatch
          ? subtitleMatch[0]
          : academicCalendar.subtitle;
        const praRows = academicCalendar.praSemester.slice(0, 2);
        const kegRows = academicCalendar.kegiatanAkademik.slice(0, 3);
        const groups = [
          {
            key: 'pra',
            label: isEn ? 'A. PRE-SEMESTER' : 'A. PRA-SEMESTER',
            rows: praRows,
            offset: 0,
          },
          {
            key: 'keg',
            label: isEn ? 'B. ACADEMIC ACTIVITIES' : 'B. KEGIATAN AKADEMIK',
            rows: kegRows,
            offset: praRows.length,
          },
        ].filter((g) => g.rows.length > 0);

        const describeRow = (kegiatan: string, groupKey: string) => {
          const lower = kegiatan.toLowerCase();
          if (lower.includes('krs') || lower.includes('rencana studi')) {
            return isEn
              ? 'Academic advising and course registration via SIAKAD.'
              : 'Konsultasi dosen wali dan penginputan mata kuliah melalui SIAKAD.';
          }
          if (lower.includes('pembayaran') || lower.includes('biaya')) {
            return isEn
              ? 'Deadline for tuition fee settlement for the active semester.'
              : 'Batas akhir pelunasan UKT/SPP sesuai ketentuan keuangan universitas.';
          }
          if (lower.includes('perkuliahan')) {
            return isEn
              ? 'Effective lecture period, laboratory sessions, and tutorials.'
              : 'Masa perkuliahan efektif, praktikum laboratorium, dan responsi.';
          }
          if (lower.includes('tengah semester') || lower.includes('uts')) {
            return isEn
              ? 'Midterm evaluation conducted on campus and online.'
              : 'Pelaksanaan evaluasi tengah semester secara luring dan daring.';
          }
          if (lower.includes('minggu tenang')) {
            return isEn
              ? 'Preparation week leading into final semester exams.'
              : 'Masa persiapan menjelang Ujian Akhir Semester (UAS).';
          }
          return groupKey === 'pra'
            ? isEn ? 'Mandatory pre-semester administrative stage.' : 'Tahapan administrasi sebelum perkuliahan dimulai.'
            : isEn ? 'Scheduled faculty academic agenda.' : 'Agenda kegiatan akademik terjadwal di lingkungan fakultas.';
        };

        const rowCategory = (kegiatan: string, groupKey: string) => {
          const lower = kegiatan.toLowerCase();
          if (lower.includes('krs')) return isEn ? 'ACADEMIC REGISTRATION' : 'REGISTRASI AKADEMIK';
          if (lower.includes('pembayaran') || lower.includes('biaya')) return isEn ? 'STUDENT FINANCE' : 'KEUANGAN MAHASISWA';
          if (lower.includes('perkuliahan')) return isEn ? 'LECTURES' : 'PERKULIAHAN';
          if (lower.includes('uts') || lower.includes('uas') || lower.includes('ujian')) return isEn ? 'ACADEMIC EVALUATION' : 'EVALUASI AKADEMIK';
          if (lower.includes('minggu tenang')) return isEn ? 'PREPARATION' : 'PERSIAPAN';
          return groupKey === 'pra' ? (isEn ? 'PRE-SEMESTER' : 'PRA-SEMESTER') : (isEn ? 'ACADEMIC' : 'AKADEMIK');
        };

        return (
          <section
            id="kalender-akademik"
            className="relative py-20 lg:py-24 bg-[#f7f9fc] border-b border-slate-200/80 overflow-hidden"
          >
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                {/* Kolom Kiri Editorial Serif */}
                <ScrollReveal className="lg:col-span-4 space-y-5">
                  <div className="space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b45309]">
                      {isEn
                        ? 'Academic Calendar · Fasilkom Jayabaya'
                        : 'Kalender Akademik · Fasilkom Jayabaya'}
                    </p>
                    <h2 className="font-serif text-[2.4rem] sm:text-[2.95rem] font-semibold tracking-[-0.02em] text-[#0b1f50] leading-[1.08]">
                      {isEn ? 'Academic Calendar' : 'Kalender Akademik'}
                    </h2>
                    <p className="font-display text-base sm:text-lg font-medium text-slate-600">
                      {tr(calendarSubtitle)}
                    </p>
                  </div>

                  <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-sm">
                    {tr(academicCalendar.intro)}
                  </p>

                  {/* Kartu Periode Semester + Unduh PDF */}
                  <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_8px_24px_-18px_rgba(11,31,80,0.18)] p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#f1f5fb] border border-slate-200/80 text-[#0b1f50] flex items-center justify-center shrink-0">
                        <CalendarDays className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">
                          {isEn ? 'Active Period:' : 'Periode Semester:'}
                        </p>
                        <p className="text-xs sm:text-[13px] font-bold text-[#0b1f50] truncate tabular-nums">
                          {tr(academicCalendar.praSemester[0]?.periode ?? academicCalendar.subtitle)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'kalender-akademik' })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f4f7fc] hover:bg-[#0b1f50] text-[#0b1f50] hover:text-white border border-slate-200/90 hover:border-[#0b1f50] text-[11.5px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{isEn ? 'PDF' : 'Unduh PDF'}</span>
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'kalender-akademik' })}
                      className="btn-lift w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#0b1f50] hover:bg-[#13327c] text-white text-xs sm:text-sm font-bold shadow-[0_12px_28px_-14px_rgba(11,31,80,0.65)] transition-colors cursor-pointer"
                    >
                      <CalendarDays className="w-4 h-4 text-[#ffd166]" aria-hidden="true" />
                      <span>
                        {isEn
                          ? 'Open Full Academic Calendar'
                          : 'Buka Kalender Akademik Lengkap'}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#ffd166]" aria-hidden="true" />
                    </button>
                  </div>
                </ScrollReveal>

                {/* Kolom Kanan Linimasa Berkelompok */}
                <ScrollReveal delayMs={80} className="lg:col-span-8 space-y-6">
                  {groups.map((group) => (
                    <div key={group.key} className="space-y-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 px-1">
                        {group.label}
                      </p>
                      <ol className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_10px_28px_-22px_rgba(11,31,80,0.18)] divide-y divide-slate-200/75 overflow-hidden">
                        {group.rows.map((item, idx) => {
                          const globalIdx = group.offset + idx;
                          const isHighlighted = group.key === 'keg' && idx === 0;
                          const RowIcon =
                            globalIdx === 0 ? ClipboardList : isHighlighted ? CalendarDays : Clock;
                          return (
                            <motion.li
                              key={item.id}
                              initial={{ opacity: 0, y: 10 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={{ once: true, amount: 0.2 }}
                              transition={{
                                duration: 0.4,
                                delay: globalIdx * 0.05,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className={`group px-5 sm:px-6 py-4.5 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-5 transition-colors ${
                                isHighlighted
                                  ? 'bg-[#fffcf5]/75 hover:bg-[#fff8e8]'
                                  : 'hover:bg-[#f6f9fe]'
                              }`}
                            >
                              <div className="flex items-center gap-3.5 sm:w-[225px] shrink-0">
                                <span
                                  className={`font-mono text-xs font-extrabold tabular-nums w-6 ${
                                    isHighlighted ? 'text-[#b45309]' : 'text-slate-400'
                                  }`}
                                >
                                  {String(globalIdx + 1).padStart(2, '0')}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11.5px] font-bold tabular-nums border whitespace-nowrap ${
                                    isHighlighted
                                      ? 'bg-[#fff3d6] text-[#92400e] border-[#fcd34d]/80'
                                      : 'bg-white text-[#0b1f50] border-slate-200/95'
                                  }`}
                                >
                                  <span>{tr(item.periode)}</span>
                                </span>
                                {isHighlighted && (
                                  <span
                                    aria-hidden="true"
                                    className="w-2 h-2 rounded-full bg-[#f59e0b] shrink-0 shadow-[0_0_0_3px_rgba(245,158,11,0.2)]"
                                  />
                                )}
                              </div>

                              <div className="flex-1 min-w-0 sm:pl-4 sm:border-l sm:border-slate-200/75 space-y-0.5">
                                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                                  {rowCategory(item.kegiatan, group.key)}
                                </p>
                                <p className="font-display text-[15px] font-bold text-[#0b1f50] group-hover:text-[var(--color-primary)] leading-snug transition-colors">
                                  {tr(item.kegiatan)}
                                </p>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                  {describeRow(item.kegiatan, group.key)}
                                </p>
                              </div>

                              <span
                                aria-hidden="true"
                                className="hidden sm:flex w-8 h-8 rounded-lg bg-[#f4f7fc] border border-slate-200/75 text-slate-400 group-hover:text-[#0b1f50] group-hover:border-[#0b1f50]/25 items-center justify-center shrink-0 transition-colors"
                              >
                                <RowIcon className="w-4 h-4" />
                              </span>
                            </motion.li>
                          );
                        })}
                      </ol>
                    </div>
                  ))}
                </ScrollReveal>
              </div>
            </div>
          </section>
        );
      })()}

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
          className="absolute inset-x-0 top-0 h-[2px] accent-rule-blue-gold opacity-75 pointer-events-none"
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
                    className="w-10 h-10 rounded-full border border-white/22 bg-white/10 hover:border-[#ffb72b] hover:bg-[#ff9d1a] text-white hover:text-[#0a1f4d] flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollAlumniToIndex(alumniIndex + 1)}
                    aria-label="Profil alumni berikutnya"
                    className="w-10 h-10 rounded-full border border-white/22 bg-white/10 hover:border-[#ffb72b] hover:bg-[#ff9d1a] text-white hover:text-[#0a1f4d] flex items-center justify-center transition-all cursor-pointer"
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
                        className="w-7 h-7 text-[#ffc247]"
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
                    <div className="w-15 h-15 rounded-full overflow-hidden ring-2 ring-[#ffaa22]/75 ring-offset-2 ring-offset-[#12388c] bg-[#143c96] shrink-0 shadow-[0_6px_18px_rgba(6,20,62,0.45)]">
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
                          ? 'w-8 accent-rule-blue-gold'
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
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] accent-rule-blue-gold"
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
                  <MapPin className="w-4 h-4 text-[#ffc247] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-[#ffd166]">
                      {isEn ? 'Pulomas Campus' : 'Kampus Pulomas'}
                    </dt>
                    <dd className="text-white/95 text-xs sm:text-sm mt-0.5 leading-relaxed">
                      {contactInfo.alamat}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#ffc247] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-[#ffd166]">
                      {isEn ? 'Service Hours' : 'Jam Layanan'}
                    </dt>
                    <dd className="text-xs sm:text-sm text-white/90 mt-0.5">
                      {tr(contactInfo.jamLayanan)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Building2 className="w-4 h-4 text-[#ffc247] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-[#ffd166]">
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
