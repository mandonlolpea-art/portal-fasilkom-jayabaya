// # File komponen Navbar: top bar utilitas padat + header kaca jernih bergaya editorial berbayangan lembut & menu mobile beranimasi
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Compass,
  FlaskConical,
  GraduationCap,
  Image,
  Menu,
  Newspaper,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  ACADEMIC_CALENDAR,
  ALUMNI_STORIES,
  INITIAL_GALLERY_ITEMS,
  INITIAL_RESEARCH_ITEMS,
  LECTURERS,
  MEETING_AGENDAS,
  SCHOLARSHIPS,
  WORK_PROGRAMS,
} from '../data/facultyData';
import type {
  AcademicCalendarData,
  AlumniStory,
  Article,
  FacultyProfileInfo,
  GalleryItem,
  Lecturer,
  MeetingAgenda,
  ResearchItem,
  ScholarshipItem,
  WorkProgram,
} from '../types/faculty';
import {
  searchSiteContent,
  type AppView,
} from '../utils/articleStore';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { HighlightedText } from './HighlightedText';

interface NavbarProps {
  currentView: AppView;
  articles?: Article[];
  workPrograms?: WorkProgram[];
  meetingAgendas?: MeetingAgenda[];
  lecturers?: Lecturer[];
  alumniStories?: AlumniStory[];
  galleryItems?: GalleryItem[];
  researchItems?: ResearchItem[];
  academicCalendar?: AcademicCalendarData;
  scholarships?: ScholarshipItem[];
  profile?: FacultyProfileInfo;
  goals?: string[];
  onNavigate: (view: AppView, sectionId?: string) => void;
  onOpenSearch: (initialQuery?: string) => void;
  lang?: SiteLang;
  onChangeLang?: (lang: SiteLang) => void;
}

type DropdownKey = 'tentang' | 'prodi' | 'akademik' | 'kemahasiswaan' | null;

const TOP_SOCIAL_LINKS = [
  {
    name: 'WhatsApp Sekretariat',
    href: 'https://wa.me/62214700872',
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.07c-.24.69-1.42 1.31-1.95 1.39-.5.08-1.13.11-1.83-.11-.42-.14-.97-.32-1.66-.62-2.92-1.26-4.82-4.21-4.97-4.4-.15-.2-1.19-1.58-1.19-3.02 0-1.43.75-2.14 1.02-2.43.27-.29.59-.37.78-.37.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.03.9 2.18.08.15.13.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.18.3.78 1.29 1.67 2.09 1.15 1.02 2.12 1.34 2.42 1.49.3.15.47.12.64-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.02.97.3.15.49.22.56.34.08.13.08.73-.17 1.42z" />
      </svg>
    ),
  },
  {
    name: 'Email FIK Unjaya',
    href: 'mailto:fik@jayabaya.ac.id',
    external: false,
    icon: (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/universitasjayabaya/',
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2.1" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
      </svg>
    ),
  },
];

function FlagIndonesia() {
  return (
    <svg viewBox="0 0 24 16" className="w-6 h-4 block" aria-hidden="true">
      <rect width="24" height="8" y="0" fill="#CE1126" />
      <rect width="24" height="8" y="8" fill="#FFFFFF" />
    </svg>
  );
}

function FlagUnitedKingdom() {
  return (
    <svg viewBox="0 0 24 16" className="w-6 h-4 block" aria-hidden="true">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0 L24 16 M24 0 L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0 0 L24 16 M24 0 L0 16" stroke="#C8102E" strokeWidth="1.4" />
      <path d="M12 0 V16 M0 8 H24" stroke="#FFFFFF" strokeWidth="4.6" />
      <path d="M12 0 V16 M0 8 H24" stroke="#C8102E" strokeWidth="2.6" />
    </svg>
  );
}

const QUICK_HEADER_SUGGESTIONS = [
  'Sistem Informasi',
  'Kalender Akademik',
  'Beasiswa',
  'SIAKAD',
];

export function Navbar({
  currentView,
  articles = [],
  workPrograms = WORK_PROGRAMS,
  meetingAgendas = MEETING_AGENDAS,
  lecturers = LECTURERS,
  alumniStories = ALUMNI_STORIES,
  galleryItems = INITIAL_GALLERY_ITEMS,
  researchItems = INITIAL_RESEARCH_ITEMS,
  academicCalendar = ACADEMIC_CALENDAR,
  scholarships = SCHOLARSHIPS,
  profile,
  goals,
  onNavigate,
  onOpenSearch,
  lang = 'id',
  onChangeLang,
}: NavbarProps) {
  const t = getTranslation(lang);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const isScrolledRef = useRef(false);
  const dropdownCloseTimerRef = useRef<number | null>(null);
  const searchCloseTimerRef = useRef<number | null>(null);
  const inAdmin = currentView.name === 'admin';

  const liveSearchResults = useMemo(() => {
    if (!headerQuery.trim()) {
      return [];
    }
    return searchSiteContent(headerQuery, {
      articles,
      prokers: workPrograms,
      agendas: meetingAgendas,
      lecturers,
      alumni: alumniStories,
      galleryItems,
      researchItems,
      academicCalendar,
      scholarships,
      profile,
      goals,
    });
  }, [
    headerQuery,
    articles,
    workPrograms,
    meetingAgendas,
    lecturers,
    alumniStories,
    galleryItems,
    researchItems,
    academicCalendar,
    scholarships,
    profile,
    goals,
  ]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setSearchFocused(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
        setSearchFocused(false);
      }
    };
    let rafId: number | null = null;
    const syncScroll = () => {
      rafId = null;
      const y = window.scrollY;
      const next = isScrolledRef.current ? y > 18 : y > 56;
      if (next !== isScrolledRef.current) {
        isScrolledRef.current = next;
        setIsScrolled(next);
      }
    };
    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(syncScroll);
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };
    syncScroll();
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (dropdownCloseTimerRef.current !== null) {
        window.clearTimeout(dropdownCloseTimerRef.current);
      }
      if (searchCloseTimerRef.current !== null) {
        window.clearTimeout(searchCloseTimerRef.current);
      }
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const clearDropdownCloseTimer = () => {
    if (dropdownCloseTimerRef.current !== null) {
      window.clearTimeout(dropdownCloseTimerRef.current);
      dropdownCloseTimerRef.current = null;
    }
  };

  const clearSearchCloseTimer = () => {
    if (searchCloseTimerRef.current !== null) {
      window.clearTimeout(searchCloseTimerRef.current);
      searchCloseTimerRef.current = null;
    }
  };

  const openDropdownOnHover = (key: Exclude<DropdownKey, null>) => {
    clearDropdownCloseTimer();
    clearSearchCloseTimer();
    setSearchFocused(false);
    setOpenDropdown(key);
  };

  const scheduleDropdownClose = () => {
    clearDropdownCloseTimer();
    dropdownCloseTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
      dropdownCloseTimerRef.current = null;
    }, 130);
  };

  const openSearchOnHover = () => {
    clearSearchCloseTimer();
    clearDropdownCloseTimer();
    setOpenDropdown(null);
    setSearchFocused(true);
  };

  const scheduleSearchClose = () => {
    clearSearchCloseTimer();
    searchCloseTimerRef.current = window.setTimeout(() => {
      setSearchFocused(false);
      searchCloseTimerRef.current = null;
    }, 130);
  };

  const handleNavClick = (view: AppView, scrollTargetId?: string) => {
    clearDropdownCloseTimer();
    clearSearchCloseTimer();
    setMobileOpen(false);
    setOpenDropdown(null);
    setSearchFocused(false);
    onNavigate(view, scrollTargetId);
  };

  const toggleDropdown = (key: Exclude<DropdownKey, null>) => {
    clearDropdownCloseTimer();
    setSearchFocused(false);
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const isProfilActive =
    currentView.name === 'profil' || currentView.name === 'galeri';
  const isProdiActive = currentView.name === 'sistem-informasi';
  const isAkademikActive =
    currentView.name === 'kalender-akademik' ||
    currentView.name === 'articles' ||
    currentView.name === 'article-detail' ||
    currentView.name === 'penelitian' ||
    currentView.name === 'proker' ||
    currentView.name === 'rapat';
  const isKemahasiswaanActive =
    currentView.name === 'beasiswa' ||
    currentView.name === 'ormawa' ||
    currentView.name === 'alumni';

  const activeNavKey =
    currentView.name === 'home'
      ? 'home'
      : isProfilActive
        ? 'profil'
        : isProdiActive
          ? 'prodi'
          : isAkademikActive
            ? 'akademik'
            : isKemahasiswaanActive
              ? 'kemahasiswaan'
              : null;

  const mobileNavLinks: {
    label: string;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      label: t.nav.beranda,
      active: currentView.name === 'home',
      onClick: () => handleNavClick({ name: 'home' }),
    },
    {
      label: t.nav.profilSejarah,
      active: isProfilActive,
      onClick: () => handleNavClick({ name: 'profil' }),
    },
    {
      label: `Prodi: ${t.nav.sistemInformasi}`,
      active: isProdiActive,
      onClick: () => handleNavClick({ name: 'sistem-informasi' }),
    },
    {
      label: t.nav.layanan,
      active: currentView.name === 'layanan',
      onClick: () => handleNavClick({ name: 'layanan' }),
    },
    {
      label: t.nav.prokerFakultas,
      active: currentView.name === 'proker',
      onClick: () => handleNavClick({ name: 'proker' }),
    },
    {
      label: t.nav.rapatFakultas,
      active: currentView.name === 'rapat',
      onClick: () => handleNavClick({ name: 'rapat' }),
    },
    {
      label: t.nav.kalenderAkademik,
      active: currentView.name === 'kalender-akademik',
      onClick: () => handleNavClick({ name: 'kalender-akademik' }),
    },
    {
      label: t.nav.artikelBerita,
      active:
        currentView.name === 'articles' ||
        currentView.name === 'article-detail',
      onClick: () => handleNavClick({ name: 'articles' }),
    },
    {
      label: t.nav.penelitian,
      active: currentView.name === 'penelitian',
      onClick: () => handleNavClick({ name: 'penelitian' }),
    },
    {
      label: t.nav.galeri,
      active: currentView.name === 'galeri',
      onClick: () => handleNavClick({ name: 'galeri' }),
    },
    {
      label: t.nav.ormawaSenat,
      active: currentView.name === 'ormawa',
      onClick: () => handleNavClick({ name: 'ormawa' }),
    },
    {
      label: t.nav.beasiswa,
      active: currentView.name === 'beasiswa',
      onClick: () => handleNavClick({ name: 'beasiswa' }),
    },
    {
      label: lang === 'en' ? 'Alumni Association' : 'Ikatan Alumni',
      active: currentView.name === 'alumni',
      onClick: () => handleNavClick({ name: 'alumni' }),
    },
    {
      label: t.topBar.dosen,
      active: currentView.name === 'dosen',
      onClick: () => handleNavClick({ name: 'dosen' }),
    },
    {
      label: t.topBar.kontak,
      active: currentView.name === 'kontak',
      onClick: () => handleNavClick({ name: 'kontak' }),
    },
  ];

  const getDesktopLinkClass = (isActive: boolean) => {
    return `group relative h-[62px] px-3.5 xl:px-4 inline-flex items-center gap-1 text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
      isActive
        ? 'text-white font-bold'
        : 'text-white/85 hover:text-[#FFE2B5]'
    }`;
  };

  const renderActiveUnderline = () => (
    <motion.span
      layoutId="nav-active-underline"
      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
      className="absolute bottom-0 inset-x-2 h-[3.5px] rounded-t-full bg-gradient-to-r from-[#ff7b00] via-[#ffb732] to-[#ff7b00] shadow-[0_0_16px_rgba(255,152,0,0.98)]"
      aria-hidden="true"
    />
  );

  const renderHoverUnderline = (isActive: boolean) =>
    !isActive ? (
      <span
        className="pointer-events-none absolute bottom-0 inset-x-2.5 h-[2.5px] rounded-t-full bg-gradient-to-r from-[#ff8800] via-[#ffb732] to-[#ff8800] scale-x-0 group-hover:scale-x-100 origin-center transition-transform duration-250 ease-out"
        aria-hidden="true"
      />
    ) : null;

  return (
    <header
      ref={navRef}
      className={`print:hidden fixed top-0 left-0 right-0 pointer-events-none ${
        mobileOpen ? 'z-50' : 'z-40'
      }`}
    >
      {/* Tingkat 1: Top Utility Bar sesuai desain asli */}
      <div
        className={`hidden lg:block relative h-9 bg-gradient-to-r from-[#061338] via-[#091d54] to-[#061338] text-[var(--color-soft)] border-b border-[#ffaa2b]/30 overflow-hidden origin-top will-change-[transform,opacity] transition-[transform,opacity] duration-[950ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
          isScrolled
            ? 'opacity-0 -translate-y-full scale-y-95 pointer-events-none'
            : 'opacity-100 translate-y-0 scale-y-100 pointer-events-auto'
        }`}
        aria-hidden={isScrolled}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] overflow-hidden"
        >
          <div
            className="header-light-sweep-track h-full w-[34%] bg-gradient-to-r from-transparent via-[#7dd3fc]/80 to-transparent"
            style={{ ['--sweep-duration' as string]: '7.5s' }}
          />
        </div>
        <div className="max-w-[90rem] mx-auto h-9 px-6 lg:px-10 flex items-center justify-between text-xs">
          {/* Kiri: Pemilih Bahasa Bendera ID/EN + Sosmed + Lokasi Kampus */}
          <div className="inline-flex items-center gap-3.5">
            <div
              role="group"
              aria-label="Pilih bahasa tampilan"
              className="inline-flex items-center gap-1.5"
            >
              <button
                type="button"
                data-lang-btn="id"
                aria-label="Bahasa Indonesia"
                title="Bahasa Indonesia"
                aria-pressed={lang === 'id'}
                onClick={() => onChangeLang?.('id')}
                className={`rounded-[3px] overflow-hidden border transition-all cursor-pointer ${
                  lang === 'id'
                    ? 'border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/80 opacity-100 scale-105 shadow-xs'
                    : 'border-white/30 opacity-75 hover:opacity-100'
                }`}
              >
                <FlagIndonesia />
              </button>
              <button
                type="button"
                data-lang-btn="en"
                aria-label="English"
                title="English"
                aria-pressed={lang === 'en'}
                onClick={() => onChangeLang?.('en')}
                className={`rounded-[3px] overflow-hidden border transition-all cursor-pointer ${
                  lang === 'en'
                    ? 'border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/80 opacity-100 scale-105 shadow-xs'
                    : 'border-white/30 opacity-75 hover:opacity-100'
                }`}
              >
                <FlagUnitedKingdom />
              </button>
            </div>

            <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />

            <div
              aria-label="Kontak cepat dan media sosial Fakultas Ilmu Komputer"
              className="inline-flex items-center gap-3"
            >
              {TOP_SOCIAL_LINKS.map((soc) => (
                <a
                  key={soc.name}
                  href={soc.href}
                  target={soc.external ? '_blank' : undefined}
                  rel={soc.external ? 'noopener noreferrer' : undefined}
                  aria-label={soc.name}
                  title={soc.name}
                  className="text-white/90 hover:text-[var(--color-accent)] transition-colors"
                >
                  {soc.icon}
                </a>
              ))}
            </div>

            <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
            <span className="text-[11px] font-medium text-white/80 tracking-wide">
              Kampus Pulomas · Jakarta Timur
            </span>
          </div>

          {/* Kanan: Tautan Sekunder + SIAKAD + Tombol Daftar PMB */}
          <div className="flex items-center gap-4 xl:gap-5">
            <button
              type="button"
              onClick={() => handleNavClick({ name: 'articles' })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentView.name === 'articles' ||
                currentView.name === 'article-detail'
                  ? 'text-[var(--color-accent)] font-semibold'
                  : 'text-white/90 hover:text-[var(--color-accent)]'
              }`}
            >
              {lang === 'en' ? 'Articles' : 'Artikel'}
            </button>

            <button
              type="button"
              onClick={() => handleNavClick({ name: 'penelitian' })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentView.name === 'penelitian'
                  ? 'text-[var(--color-accent)] font-semibold'
                  : 'text-white/90 hover:text-[var(--color-accent)]'
              }`}
            >
              {lang === 'en' ? 'Publications' : 'Publikasi'}
            </button>

            <button
              type="button"
              onClick={() => handleNavClick({ name: 'dosen' })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentView.name === 'dosen'
                  ? 'text-[var(--color-accent)] font-semibold'
                  : 'text-white/90 hover:text-[var(--color-accent)]'
              }`}
            >
              {t.topBar.dosen}
            </button>

            <button
              type="button"
              onClick={() => handleNavClick({ name: 'layanan' })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentView.name === 'layanan'
                  ? 'text-[var(--color-accent)] font-semibold'
                  : 'text-white/90 hover:text-[var(--color-accent)]'
              }`}
            >
              {t.nav.layanan}
            </button>

            <button
              type="button"
              onClick={() => handleNavClick({ name: 'beasiswa' })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentView.name === 'beasiswa'
                  ? 'text-[var(--color-accent)] font-semibold'
                  : 'text-white/90 hover:text-[var(--color-accent)]'
              }`}
            >
              {t.nav.beasiswa}
            </button>

            <button
              type="button"
              onClick={() => handleNavClick({ name: 'kontak' })}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentView.name === 'kontak'
                  ? 'text-[var(--color-accent)] font-semibold'
                  : 'text-white/90 hover:text-[var(--color-accent)]'
              }`}
            >
              {t.topBar.kontak}
            </button>

            <a
              href="https://mahasiswa.jayabaya.ac.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-0.5 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-white font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              SIAKAD
            </a>

            <a
              href="https://pmb.jayabaya.ac.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="group btn-pill-cta btn-pmb-shimmer inline-flex items-center gap-1 px-3.5 py-0.5 text-xs font-bold shadow-sm transition-shadow whitespace-nowrap shrink-0"
            >
              <span>{lang === 'en' ? 'Apply PMB' : 'Daftar PMB'}</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>

            {inAdmin && (
              <button
                type="button"
                onClick={() => handleNavClick({ name: 'home' })}
                className="px-2.5 py-0.5 rounded bg-white text-[var(--color-primary-dark)] font-bold hover:bg-[var(--color-soft)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.topBar.viewSite}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tingkat 2 (Desktop): Desain asli pod miring poligonal + SVG sirkuit bercahaya + font display */}
      <div className="hidden lg:block pointer-events-none w-full">
        <div
          className={`relative w-full flex items-start will-change-transform transition-transform duration-[950ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
            isScrolled ? '-translate-y-9' : 'translate-y-0'
          }`}
        >
          {/* Bayangan lembut di bawah tepi kanan navbar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[62px] h-4 bg-gradient-to-b from-[#040c22]/38 to-transparent z-0"
          />

          {/* Brand Kiri: Pod Poligonal Asli */}
          <div className="pointer-events-auto relative z-20 shrink-0 h-[80px]">
            <div
              className="relative h-full pl-6 lg:pl-7 xl:pl-10 pr-8 xl:pr-10 flex items-center gap-4 overflow-hidden"
              style={{
                background: 'linear-gradient(90deg, #0b225d 0%, #0e2c7a 100%)',
                clipPath:
                  'polygon(0 0, 100% 0, calc(100% - 17px) 62px, calc(100% - 34px) 80px, 22px 80px, 0 58px)',
              }}
            >
              <div
                className="absolute -left-4 top-1/2 -translate-y-1/2 w-28 h-28 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255, 160, 20, 0.14) 0%, transparent 70%)',
                }}
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => handleNavClick({ name: 'home' })}
                className="relative z-10 flex items-center gap-3.5 text-left whitespace-nowrap shrink-0 group cursor-pointer pb-1"
                aria-label="Beranda Fakultas Ilmu Komputer Universitas Jayabaya"
              >
                <img
                  src="/images/logo-unjaya.png"
                  alt="Logo Universitas Jayabaya"
                  className="w-12 h-12 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(255,160,20,0.34)]"
                />
                <div className="flex flex-col leading-[1.16] min-w-0">
                  <span className="font-display text-[17px] xl:text-[18px] font-extrabold tracking-[-0.015em] transition-colors whitespace-nowrap text-white group-hover:text-[#FFD27D] drop-shadow-[0_1px_6px_rgba(0,0,0,0.32)]">
                    {lang === 'en' ? 'Faculty of Computer Science' : 'Fakultas Ilmu Komputer'}
                  </span>
                  <span className="text-[11.5px] font-semibold tracking-[0.04em] transition-colors whitespace-nowrap text-[#FFE2B5]/95 mt-0.5">
                    Universitas Jayabaya
                  </span>
                </div>
              </button>
              <span
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-white/15 via-[#7dd3fc]/30 to-transparent pointer-events-none"
                aria-hidden="true"
              />
            </div>

            {/* Animasi kilau & glow bar tepi bawah pod */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-[26px] right-[35px] h-[2px] overflow-hidden z-40"
            >
              <div
                className="header-light-sweep-track h-full w-[42%] bg-gradient-to-r from-transparent via-[#fff3a8]/95 to-transparent"
                style={{ ['--sweep-duration' as string]: '4.8s' }}
              />
            </div>
            <span
              className="pointer-events-none absolute bottom-0 left-[44%] -translate-x-1/2 w-32 h-5 bg-gradient-to-t from-[#ffd84d]/38 via-[#ffb703]/12 to-transparent blur-[5px] z-30"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute z-40 bottom-0 left-[44%] -translate-x-1/2 w-28 h-[4.5px] rounded-full bg-gradient-to-r from-[#ff9100] via-[#fff5a8] to-[#ff9100] shadow-[0_0_12px_rgba(255,240,140,0.95),0_0_20px_rgba(255,180,0,0.8)]"
              aria-hidden="true"
            />
            <svg
              viewBox="0 0 26 24"
              fill="none"
              className="absolute left-0 bottom-0 w-[26px] h-[24px] z-30 pointer-events-none select-none drop-shadow-[0_0_6px_rgba(255,152,20,0.65)]"
              aria-hidden="true"
            >
              <path
                d="M 0.5 1.5 L 21.3 22.3 Q 22.1 23 23.2 23 H 26"
                stroke="#ff9614"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span
              className="absolute left-[25px] right-[34px] bottom-[0.1px] h-[1.8px] bg-gradient-to-r from-[#ff9614] via-[#ffb732] to-[#ff8c00] shadow-[0_0_9px_rgba(255,155,15,0.68)] z-30 pointer-events-none"
              aria-hidden="true"
            />
            <svg
              viewBox="0 0 118 80"
              fill="none"
              className="absolute -right-[84px] bottom-0 w-[118px] h-[80px] z-30 pointer-events-none select-none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="navCircuitGlowGrad"
                  x1="0"
                  y1="79"
                  x2="108"
                  y2="27.5"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#ff8c00" />
                  <stop offset="48%" stopColor="#ffab2e" />
                  <stop offset="100%" stopColor="#ff9a14" />
                </linearGradient>
                <filter
                  id="navCircuitSoftGlow"
                  x="-20%"
                  y="-20%"
                  width="140%"
                  height="140%"
                >
                  <feGaussianBlur stdDeviation="1.3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path
                d="M 0 79 H 0.8 Q 2.3 79 3.5 77.8 L 44.5 36.8 Q 53.5 27.5 66.5 27.5 H 104"
                stroke="url(#navCircuitGlowGrad)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#navCircuitSoftGlow)"
              />
              <circle
                cx="108"
                cy="27.5"
                r="5.6"
                fill="rgba(255, 183, 50, 0.16)"
                stroke="rgba(255, 193, 69, 0.62)"
                strokeWidth="1.1"
                className="header-node-pulse"
              />
              <circle cx="108" cy="27.5" r="2.7" fill="#ffe57f" />
              <path
                d="M 24.5 65.5 L 53.5 36.5 Q 57.5 32.5 63.5 32.5 H 88"
                stroke="rgba(255, 226, 181, 0.36)"
                strokeWidth="1.05"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Bilah Kanan: Menu Utama & Pencarian */}
          <div className="pointer-events-auto relative z-10 flex-1 h-[62px] -ml-6">
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, #0e2c7a 0%, #0b225d 52%, #091d52 100%)',
              }}
              aria-hidden="true"
            />
            <span
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#7dd3fc]/28 to-white/15 pointer-events-none z-10"
              aria-hidden="true"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-[22px] right-0 h-[2px] overflow-hidden z-10"
            >
              <div
                className="header-light-sweep-track header-light-sweep-delay h-full w-[28%] bg-gradient-to-r from-transparent via-[#ffd166]/90 via-50% to-[#7dd3fc]/85"
                style={{ ['--sweep-duration' as string]: '6.2s' }}
              />
            </div>
            <span
              className="absolute bottom-0 left-[22px] right-0 h-[1px] bg-gradient-to-r from-[#ff9e1b]/32 via-[#38bdf8]/22 to-transparent pointer-events-none z-10"
              aria-hidden="true"
            />

            <div className="relative z-20 h-full pl-[116px] xl:pl-[128px] pr-6 lg:pr-10 flex items-center justify-between gap-4 min-w-0">
              <nav
                aria-label="Navigasi utama"
                className="flex items-center gap-0.5 xl:gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => handleNavClick({ name: 'home' })}
                  className={getDesktopLinkClass(activeNavKey === 'home')}
                >
                  <span>{t.nav.beranda}</span>
                  {activeNavKey === 'home' && renderActiveUnderline()}
                  {renderHoverUnderline(activeNavKey === 'home')}
                </button>

                {/* Dropdown: Profil */}
                <div
                  className="relative"
                  onMouseEnter={() => openDropdownOnHover('tentang')}
                  onMouseLeave={scheduleDropdownClose}
                >
                  <button
                    type="button"
                    aria-expanded={openDropdown === 'tentang'}
                    onClick={() => toggleDropdown('tentang')}
                    className={getDesktopLinkClass(
                      activeNavKey === 'profil' || openDropdown === 'tentang',
                    )}
                  >
                    <span>{t.nav.profil}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                        openDropdown === 'tentang' ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {activeNavKey === 'profil' && renderActiveUnderline()}
                    {renderHoverUnderline(
                      activeNavKey === 'profil' || openDropdown === 'tentang',
                    )}
                  </button>

                  <AnimatePresence>
                    {openDropdown === 'tentang' && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute left-0 top-full pt-3 z-50"
                      >
                        <div className="nav-glass-panel w-[332px] rounded-2xl p-3 space-y-1">
                          <p className="px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffd166]">
                            {lang === 'en' ? 'Faculty Profile' : 'Profil Fakultas'}
                          </p>
                          {[
                            {
                              icon: Building2,
                              label: t.nav.profilSejarah,
                              desc: lang === 'en' ? 'History, identity & leadership' : 'Sejarah, struktur & pimpinan fakultas',
                              highlight: true,
                              onClick: () => handleNavClick({ name: 'profil' }),
                            },
                            {
                              icon: Compass,
                              label: t.nav.tentangKampus,
                              desc: lang === 'en' ? 'Pulomas Campus facilities' : 'Sekilas Kampus Pulomas Jakarta Timur',
                              onClick: () => handleNavClick({ name: 'home' }, 'tentang-kampus'),
                            },
                            {
                              icon: Sparkles,
                              label: t.nav.visiMisi,
                              desc: lang === 'en' ? 'Vision, mission & key goals' : 'Arah strategis & komitmen fakultas',
                              onClick: () => handleNavClick({ name: 'profil' }, 'profil-visi-misi'),
                            },
                            {
                              icon: Users,
                              label: t.nav.sambutanDekan,
                              desc: lang === 'en' ? 'Welcome message from the Dean' : 'Pesan akademik Dekan FASILKOM',
                              onClick: () => handleNavClick({ name: 'home' }, 'sambutan'),
                            },
                            {
                              icon: Image,
                              label: t.nav.galeri,
                              desc: lang === 'en' ? 'Campus activities & archives' : 'Dokumentasi kegiatan & fasilitas',
                              onClick: () => handleNavClick({ name: 'galeri' }),
                            },
                          ].map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.label}
                                type="button"
                                onClick={item.onClick}
                                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-3 transition-all cursor-pointer border ${
                                  item.highlight
                                    ? 'bg-white/[0.1] hover:bg-white/[0.16] border-white/15'
                                    : 'border-transparent hover:bg-white/[0.1] hover:border-white/15'
                                }`}
                              >
                                <span className="w-9 h-9 rounded-lg bg-white/[0.1] border border-white/16 flex items-center justify-center shrink-0 mt-0.5 text-[#ffd166]">
                                  <Icon className="w-4 h-4" aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[13px] font-bold text-white leading-snug">
                                    {item.label}
                                  </span>
                                  <span className="block text-[11px] text-white/75 leading-snug mt-0.5">
                                    {item.desc}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Dropdown: Prodi */}
                <div
                  className="relative"
                  onMouseEnter={() => openDropdownOnHover('prodi')}
                  onMouseLeave={scheduleDropdownClose}
                >
                  <button
                    type="button"
                    aria-expanded={openDropdown === 'prodi'}
                    onClick={() => toggleDropdown('prodi')}
                    className={getDesktopLinkClass(
                      activeNavKey === 'prodi' || openDropdown === 'prodi',
                    )}
                  >
                    <span>{t.nav.prodi}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                        openDropdown === 'prodi' ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {activeNavKey === 'prodi' && renderActiveUnderline()}
                    {renderHoverUnderline(
                      activeNavKey === 'prodi' || openDropdown === 'prodi',
                    )}
                  </button>

                  <AnimatePresence>
                    {openDropdown === 'prodi' && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute left-0 top-full pt-3 z-50"
                      >
                        <div className="nav-glass-panel w-[320px] rounded-2xl p-3 space-y-1">
                          <p className="px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffd166]">
                            {lang === 'en' ? 'Study Program' : 'Program Studi'}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleNavClick({ name: 'sistem-informasi' })}
                            className="w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-3 bg-white/[0.1] hover:bg-white/[0.16] border border-white/15 transition-all cursor-pointer"
                          >
                            <span className="w-9 h-9 rounded-lg bg-white/[0.1] border border-white/16 flex items-center justify-center shrink-0 mt-0.5 text-[#ffd166]">
                              <BookOpen className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[13px] font-bold text-white leading-snug">
                                {t.nav.sistemInformasi}
                              </span>
                              <span className="block text-[11px] text-white/75 leading-snug mt-0.5">
                                {lang === 'en' ? 'OBE curriculum, labs & career paths' : 'Kurikulum OBE 144 SKS, lab & profil lulusan'}
                              </span>
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNavClick({ name: 'dosen' })}
                            className="w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-3 border border-transparent hover:bg-white/[0.1] hover:border-white/15 transition-all cursor-pointer"
                          >
                            <span className="w-9 h-9 rounded-lg bg-white/[0.1] border border-white/16 flex items-center justify-center shrink-0 mt-0.5 text-[#ffd166]">
                              <Users className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[13px] font-bold text-white leading-snug">
                                {lang === 'en' ? 'Faculty & Lecturers' : 'Direktori Dosen'}
                              </span>
                              <span className="block text-[11px] text-white/75 leading-snug mt-0.5">
                                {lang === 'en' ? 'Lecturers & academic expertise' : 'Direktori dosen tetap & praktisi industri'}
                              </span>
                            </span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Dropdown: Akademik */}
                <div
                  className="relative"
                  onMouseEnter={() => openDropdownOnHover('akademik')}
                  onMouseLeave={scheduleDropdownClose}
                >
                  <button
                    type="button"
                    aria-expanded={openDropdown === 'akademik'}
                    onClick={() => toggleDropdown('akademik')}
                    className={getDesktopLinkClass(
                      activeNavKey === 'akademik' || openDropdown === 'akademik',
                    )}
                  >
                    <span>{t.nav.akademik}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                        openDropdown === 'akademik' ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {activeNavKey === 'akademik' && renderActiveUnderline()}
                    {renderHoverUnderline(
                      activeNavKey === 'akademik' || openDropdown === 'akademik',
                    )}
                  </button>

                  <AnimatePresence>
                    {openDropdown === 'akademik' && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute left-0 top-full pt-3 z-50"
                      >
                        <div className="nav-glass-panel w-[332px] rounded-2xl p-3 space-y-1">
                          <p className="px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffd166]">
                            {lang === 'en' ? 'Academic Services' : 'Layanan Akademik'}
                          </p>
                          {[
                            {
                              icon: ClipboardList,
                              label: t.nav.prokerFakultas,
                              desc: lang === 'en' ? 'Strategic initiatives & work plans' : 'Inisiatif strategis dan agenda kerja fakultas',
                              highlight: true,
                              onClick: () => handleNavClick({ name: 'proker' }),
                            },
                            {
                              icon: Users,
                              label: t.nav.rapatFakultas,
                              desc: lang === 'en' ? 'Senate & coordination schedules' : 'Jadwal rapat senat dan koordinasi internal',
                              onClick: () => handleNavClick({ name: 'rapat' }),
                            },
                            {
                              icon: CalendarDays,
                              label: t.nav.kalenderAkademik,
                              desc: lang === 'en' ? 'Lectures, exams & registration' : 'Jadwal perkuliahan, UTS, UAS, dan registrasi',
                              onClick: () => handleNavClick({ name: 'kalender-akademik' }),
                            },
                            {
                              icon: Newspaper,
                              label: t.nav.artikelBerita,
                              desc: lang === 'en' ? 'News, achievements & articles' : 'Warta, prestasi mahasiswa, dan publikasi umum',
                              onClick: () => handleNavClick({ name: 'articles' }),
                            },
                            {
                              icon: FlaskConical,
                              label: t.nav.penelitian,
                              desc: lang === 'en' ? 'Papers, journals & PKM repository' : 'Repositori karya ilmiah, jurnal, dan PKM dosen',
                              onClick: () => handleNavClick({ name: 'penelitian' }),
                            },
                          ].map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.label}
                                type="button"
                                onClick={item.onClick}
                                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-3 transition-all cursor-pointer border ${
                                  item.highlight
                                    ? 'bg-white/[0.1] hover:bg-white/[0.16] border-white/15'
                                    : 'border-transparent hover:bg-white/[0.1] hover:border-white/15'
                                }`}
                              >
                                <span className="w-9 h-9 rounded-lg bg-white/[0.1] border border-white/16 flex items-center justify-center shrink-0 mt-0.5 text-[#ffd166]">
                                  <Icon className="w-4 h-4" aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[13px] font-bold text-white leading-snug">
                                    {item.label}
                                  </span>
                                  <span className="block text-[11px] text-white/75 leading-snug mt-0.5">
                                    {item.desc}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Dropdown: Kemahasiswaan */}
                <div
                  className="relative"
                  onMouseEnter={() => openDropdownOnHover('kemahasiswaan')}
                  onMouseLeave={scheduleDropdownClose}
                >
                  <button
                    type="button"
                    aria-expanded={openDropdown === 'kemahasiswaan'}
                    onClick={() => toggleDropdown('kemahasiswaan')}
                    className={getDesktopLinkClass(
                      activeNavKey === 'kemahasiswaan' ||
                        openDropdown === 'kemahasiswaan',
                    )}
                  >
                    <span>{t.nav.kemahasiswaan}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                        openDropdown === 'kemahasiswaan' ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {activeNavKey === 'kemahasiswaan' && renderActiveUnderline()}
                    {renderHoverUnderline(
                      activeNavKey === 'kemahasiswaan' ||
                        openDropdown === 'kemahasiswaan',
                    )}
                  </button>

                  <AnimatePresence>
                    {openDropdown === 'kemahasiswaan' && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute right-0 xl:left-0 xl:right-auto top-full pt-3 z-50"
                      >
                        <div className="nav-glass-panel w-[320px] rounded-2xl p-3 space-y-1">
                          <p className="px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffd166]">
                            {lang === 'en' ? 'Student Affairs' : 'Kemahasiswaan'}
                          </p>
                          {[
                            {
                              icon: Users,
                              label: t.nav.ormawaSenat,
                              desc: lang === 'en' ? 'Student senate & organizations' : 'Senat mahasiswa, IMSII & komunitas kampus',
                              highlight: true,
                              onClick: () => handleNavClick({ name: 'ormawa' }),
                            },
                            {
                              icon: Award,
                              label: t.nav.beasiswa,
                              desc: lang === 'en' ? 'Scholarship tracks & requirements' : 'Informasi beasiswa prestasi & bantuan UKT',
                              onClick: () => handleNavClick({ name: 'beasiswa' }),
                            },
                            {
                              icon: GraduationCap,
                              label: lang === 'en' ? 'Alumni Association' : 'Ikatan Alumni',
                              desc: lang === 'en' ? 'IKA FIK Unjaya career network' : 'Jejaring alumni IKA FIK Unjaya & karier',
                              onClick: () => handleNavClick({ name: 'alumni' }),
                            },
                          ].map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.label}
                                type="button"
                                onClick={item.onClick}
                                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-3 transition-all cursor-pointer border ${
                                  item.highlight
                                    ? 'bg-white/[0.1] hover:bg-white/[0.16] border-white/15'
                                    : 'border-transparent hover:bg-white/[0.1] hover:border-white/15'
                                }`}
                              >
                                <span className="w-9 h-9 rounded-lg bg-white/[0.1] border border-white/16 flex items-center justify-center shrink-0 mt-0.5 text-[#ffd166]">
                                  <Icon className="w-4 h-4" aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[13px] font-bold text-white leading-snug">
                                    {item.label}
                                  </span>
                                  <span className="block text-[11px] text-white/75 leading-snug mt-0.5">
                                    {item.desc}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </nav>

              {/* Zone 3: Kotak Pencarian Langsung di Kanan Sayap */}
              {!inAdmin && (
                <div
                  className="relative shrink-0"
                  onMouseEnter={openSearchOnHover}
                  onMouseLeave={scheduleSearchClose}
                >
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setSearchFocused(false);
                      onOpenSearch(headerQuery.trim());
                    }}
                    className="flex items-center gap-2 w-52 xl:w-64 rounded-full px-3.5 py-2 border transition-all bg-white/10 border-white/25 text-white focus-within:bg-white/16 focus-within:border-[#ffa726] focus-within:shadow-[0_0_16px_rgba(255,152,0,0.35)]"
                  >
                    <Search
                      className="w-4 h-4 shrink-0 text-[#ffb732]"
                      aria-hidden="true"
                    />
                    <input
                      id="desktop-navbar-search"
                      type="text"
                      inputMode="search"
                      enterKeyHint="search"
                      value={headerQuery}
                      onFocus={() => setSearchFocused(true)}
                      onChange={(e) => {
                        setHeaderQuery(e.target.value);
                        setSearchFocused(true);
                      }}
                      aria-label="Cari prodi, artikel, dosen, atau layanan"
                      placeholder={
                        lang === 'en' ? 'Search faculty site...' : 'Cari prodi, berita...'
                      }
                      className="w-full min-w-0 bg-transparent text-xs font-medium outline-none text-white placeholder:text-white/70"
                    />
                    {headerQuery ? (
                      <button
                        type="button"
                        onClick={() => setHeaderQuery('')}
                        aria-label="Hapus kata kunci"
                        className="p-0.5 rounded-full transition-colors cursor-pointer text-white/80 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    ) : (
                      <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded border shrink-0 border-white/25 text-white/80 bg-white/10">
                        Ctrl K
                      </kbd>
                    )}
                  </form>

                  {/* Live Search Quick Dropdown (Frosted Glass Editorial Panel) */}
                  {searchFocused && (
                    <div className="absolute right-0 top-full pt-2.5 z-50">
                      <div className="animate-fade-up nav-glass-panel w-[23rem] rounded-2xl overflow-hidden text-white">
                      {!headerQuery.trim() ? (
                        <div className="p-4 space-y-3">
                          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffe2b5]/85">
                            {lang === 'en' ? 'Quick Search' : 'Pencarian Cepat'}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {QUICK_HEADER_SUGGESTIONS.map((item) => (
                              <button
                                key={item}
                                type="button"
                                onClick={() => setHeaderQuery(item)}
                                className="px-2.5 py-1.5 rounded-lg bg-white/[0.1] hover:bg-[#ff9d1a] border border-white/18 hover:border-[#ffb72b] text-xs font-semibold text-white/95 hover:text-[#0a1f4d] transition-colors cursor-pointer"
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchFocused(false);
                              onOpenSearch('');
                            }}
                            className="w-full pt-2.5 border-t border-white/14 flex items-center justify-between text-xs font-bold text-white/95 hover:text-[#ffd166] transition-colors cursor-pointer"
                          >
                            <span>{lang === 'en' ? 'Open Full Search' : 'Buka Pencarian Lengkap'}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <div>
                          <div className="px-4 py-2.5 bg-white/[0.06] border-b border-white/12 flex items-center justify-between text-[11px] text-blue-100/80">
                            <span>
                              {lang === 'en' ? 'Found ' : 'Ditemukan '}
                              <strong className="font-mono text-[#ffd166] tabular-nums">
                                {liveSearchResults.length}
                              </strong>{' '}
                              {lang === 'en' ? 'results' : 'hasil'}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchFocused(false);
                                onOpenSearch(headerQuery.trim());
                              }}
                              className="font-bold text-[#ffd166] hover:text-white transition-colors cursor-pointer"
                            >
                              {lang === 'en' ? 'View all →' : 'Lihat semua →'}
                            </button>
                          </div>

                          {liveSearchResults.length === 0 ? (
                            <div className="p-4 text-xs text-blue-100/80 text-center">
                              {lang === 'en'
                                ? `No results for "${headerQuery.trim()}".`
                                : `Tidak ada hasil untuk "${headerQuery.trim()}".`}
                            </div>
                          ) : (
                            <div className="divide-y divide-white/10 max-h-72 overflow-y-auto">
                              {liveSearchResults.slice(0, 5).map((item) => (
                                <button
                                  key={`${item.type}-${item.id}`}
                                  type="button"
                                  onClick={() => {
                                    setHeaderQuery('');
                                    handleNavClick(item.view, item.sectionId);
                                  }}
                                  className="w-full text-left px-4 py-3 hover:bg-white/[0.08] transition-colors flex items-start justify-between gap-3 cursor-pointer group"
                                >
                                  <div className="min-w-0 space-y-0.5">
                                    <p className="text-[11px] font-bold text-[#ffd166]">
                                      {item.type}
                                    </p>
                                    <p className="text-xs font-bold text-white group-hover:text-[#ffe2b5] line-clamp-1">
                                      <HighlightedText
                                        text={item.title}
                                        query={headerQuery}
                                      />
                                    </p>
                                    <p className="text-[11px] text-blue-100/75 line-clamp-1">
                                      <HighlightedText
                                        text={item.matchedSnippet || item.subtitle}
                                        query={headerQuery}
                                      />
                                    </p>
                                  </div>
                                  <ArrowRight
                                    className="w-3.5 h-3.5 text-white/50 group-hover:text-[#ffd166] shrink-0 mt-1"
                                    aria-hidden="true"
                                  />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tingkat 2 (Mobile < lg): Bar Satu Baris Ringkas sesuai desain asli */}
      <div className="lg:hidden pointer-events-auto relative z-20 h-[70px] bg-[#0b225d]/95 backdrop-blur-md border-b border-[#ff9d1a]/35 shadow-lg">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#ffb72b]/55 to-transparent"
        />
        <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleNavClick({ name: 'home' })}
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 min-w-0 cursor-pointer"
            aria-label="Beranda Fakultas Ilmu Komputer Universitas Jayabaya"
          >
            <img
              src="/images/logo-unjaya.png"
              alt="Logo Universitas Jayabaya"
              className="w-10 h-10 object-contain shrink-0"
            />
            <div className="flex flex-col leading-tight min-w-0">
              <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white truncate">
                {lang === 'en' ? 'Faculty of Computer Science' : 'Fakultas Ilmu Komputer'}
              </span>
              <span className="text-[10.5px] font-semibold text-[#FFE2B5]">
                Universitas Jayabaya
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {inAdmin ? (
              <button
                type="button"
                onClick={() => handleNavClick({ name: 'home' })}
                className="px-3 py-1.5 text-xs font-bold text-[var(--color-ink)] bg-[var(--color-accent)] rounded-full whitespace-nowrap cursor-pointer"
              >
                {t.topBar.viewSite}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenSearch('')}
                aria-label="Buka pencarian website"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--color-accent)] text-[var(--color-ink)] shadow-sm cursor-pointer"
              >
                <Search className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors cursor-pointer border-white/30 bg-white/15 text-white hover:bg-white/25"
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen Mobile Menu with Staggered Links (pointer-events-auto eksplisit agar seluruh tombol responsif di HP) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 lg:hidden pointer-events-auto bg-mesh-sapphire text-white overflow-y-auto"
          >
            <div className="bg-grid-faint fixed inset-0 pointer-events-none" aria-hidden="true" />
            <div className="relative z-10 min-h-full px-5 pt-4 pb-10 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/15">
                  <button
                    type="button"
                    onClick={() => handleNavClick({ name: 'home' })}
                    className="flex items-center gap-2.5 text-left cursor-pointer"
                  >
                    <img
                      src="/images/logo-unjaya.png"
                      alt="Logo Universitas Jayabaya"
                      className="w-9 h-9 object-contain"
                    />
                    <div className="flex flex-col leading-tight">
                      <span className="font-display text-sm font-extrabold tracking-tight text-white">
                        {lang === 'en' ? 'Faculty of Computer Science' : 'Fakultas Ilmu Komputer'}
                      </span>
                      <span className="text-[10.5px] font-semibold text-[#FFE2B5]">
                        Universitas Jayabaya
                      </span>
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    {!inAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          onOpenSearch('');
                        }}
                        aria-label="Cari di menu seluler"
                        className="w-10 h-10 rounded-full bg-[var(--color-accent)] text-[var(--color-ink)] flex items-center justify-center cursor-pointer"
                      >
                        <Search className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      aria-label="Tutup menu navigasi"
                      className="w-10 h-10 rounded-full glass-surface text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between px-3.5 py-2.5 rounded-2xl glass-surface text-xs">
                  <div className="inline-flex items-center gap-3.5">
                    {TOP_SOCIAL_LINKS.map((soc) => (
                      <a
                        key={soc.name}
                        href={soc.href}
                        target={soc.external ? '_blank' : undefined}
                        rel={soc.external ? 'noopener noreferrer' : undefined}
                        aria-label={soc.name}
                        className="text-white/90 hover:text-[var(--color-accent)] transition-colors"
                      >
                        {soc.icon}
                      </a>
                    ))}
                  </div>
                  <div role="group" aria-label="Pilih bahasa tampilan" className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Bahasa Indonesia"
                      aria-pressed={lang === 'id'}
                      onClick={() => onChangeLang?.('id')}
                      className={`rounded-[3px] overflow-hidden border transition-all cursor-pointer ${
                        lang === 'id'
                          ? 'border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/80 opacity-100'
                          : 'border-white/30 opacity-75'
                      }`}
                    >
                      <FlagIndonesia />
                    </button>
                    <button
                      type="button"
                      aria-label="English"
                      aria-pressed={lang === 'en'}
                      onClick={() => onChangeLang?.('en')}
                      className={`rounded-[3px] overflow-hidden border transition-all cursor-pointer ${
                        lang === 'en'
                          ? 'border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/80 opacity-100'
                          : 'border-white/30 opacity-75'
                      }`}
                    >
                      <FlagUnitedKingdom />
                    </button>
                  </div>
                </div>

                <nav aria-label="Navigasi seluler" className="mt-3.5 grid grid-cols-1 gap-1">
                  {mobileNavLinks.map((item, idx) => (
                    <motion.button
                      key={item.label}
                      type="button"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: Math.min(idx * 0.03, 0.35),
                        duration: 0.28,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onClick={item.onClick}
                      className={`w-full text-left px-4 py-2.5 rounded-2xl text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        item.active
                          ? 'bg-white text-[var(--color-primary-dark)] font-bold'
                          : 'text-white/90 hover:bg-white/10'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="w-4 h-4 opacity-70" aria-hidden="true" />
                    </motion.button>
                  ))}
                </nav>
              </div>

              <a
                href="https://pmb.jayabaya.ac.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill-cta w-full px-5 py-3.5 text-sm font-bold flex items-center justify-center gap-2 shadow-lg shrink-0"
              >
                <span>Pendaftaran Mahasiswa Baru (PMB)</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
