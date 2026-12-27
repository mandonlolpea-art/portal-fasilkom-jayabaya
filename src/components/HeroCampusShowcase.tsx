// # Hero full-bleed terpusat: latar foto kampus menyatu penuh, efek ketik nama universitas di slide 1, transisi slide halus, & bilah navigasi bawah tepat di tengah
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  ACADEMIC_CALENDAR,
  FACULTY_HIGHLIGHTS,
  INITIAL_ANNOUNCEMENTS,
} from '../data/facultyData';
import type {
  AcademicCalendarData,
  AnnouncementItem,
  Article,
  FacultyHighlightStatInput,
  HeroConfig,
} from '../types/faculty';
import { CountUpMetric } from './CountUpMetric';
import {
  estimateReadMinutes,
  formatTanggalIndonesia,
  getExcerpt,
  type AppView,
} from '../utils/articleStore';
import { sortByNewestDate } from '../utils/dateSort';
import { useAutoTranslator } from '../utils/autoTranslate';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { CircuitBackdrop } from './CircuitBackdrop';
import { ResilientImage } from './ResilientImage';

interface HeroCampusShowcaseProps {
  lang: SiteLang;
  articles?: Article[];
  announcements?: AnnouncementItem[];
  academicCalendar?: AcademicCalendarData;
  highlights?: FacultyHighlightStatInput[];
  heroConfig?: HeroConfig;
  onNavigate: (view: AppView) => void;
  onScrollToSection: (sectionId: string) => void;
}

type HeroSlideItem =
  | {
      id: string;
      kind: 'overview';
      tabLabel: string;
      kicker: string;
      title: string;
      description: string;
      dockTitle: string;
      image: string;
      alt: string;
      durationMs: number;
    }
  | {
      id: string;
      kind: 'editorial';
      tabLabel: string;
      kicker: string;
      metaDate: string;
      metaExtra?: string;
      headline: string;
      summary: string;
      authorOrNote?: string;
      dockTitle: string;
      image: string;
      alt: string;
      durationMs: number;
      primaryCtaLabel: string;
      primaryView: AppView;
      secondaryCtaLabel: string;
      secondaryView: AppView;
    };

const HERO_BUILDING_PHOTO = '/images/gedung-kampus-pulomas.png';
const HERO_COMPLEX_PHOTO = '/images/gedung-rektorat-jayabaya.jpg';

const EASE_SILKY: [number, number, number, number] = [0.22, 1, 0.36, 1];

// # Animasi ketik satu per satu (seperti efek typewriter pada nama universitas di hero)
// # Tetap menjaga lebar teks agar tidak lompat-lompat saat huruf muncul, dan langsung penuh bila reduced-motion aktif
function HeroTypewriterText({
  text,
  reducedMotion,
  delayMs = 280,
  charIntervalMs = 58,
}: {
  text: string;
  reducedMotion: boolean;
  delayMs?: number;
  charIntervalMs?: number;
}) {
  const [visibleCount, setVisibleCount] = useState(() =>
    reducedMotion ? text.length : 0,
  );
  const [isDone, setIsDone] = useState(() => reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisibleCount(text.length);
      setIsDone(true);
      return;
    }

    setVisibleCount(0);
    setIsDone(false);

    let intervalId: number | undefined;
    const startTimer = window.setTimeout(() => {
      let current = 0;
      intervalId = window.setInterval(() => {
        current += 1;
        setVisibleCount(current);
        if (current >= text.length) {
          if (intervalId !== undefined) window.clearInterval(intervalId);
          setIsDone(true);
        }
      }, charIntervalMs);
    }, delayMs);

    return () => {
      window.clearTimeout(startTimer);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [text, reducedMotion, delayMs, charIntervalMs]);

  const displayed = text.slice(0, visibleCount);

  return (
    <span className="relative inline-block">
      {/* Teks aksesibel dibaca satu kali saja oleh pembaca layar */}
      <span className="sr-only">{text}</span>
      {/* Teks bayangan transparan agar tinggi & posisi baris stabil sejak awal */}
      <span className="invisible select-none" aria-hidden="true">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 text-center whitespace-nowrap"
      >
        <span>{displayed}</span>
        {!reducedMotion && (
          <span
            className={`inline-block w-[3px] h-[0.82em] ml-1 align-[-0.06em] rounded-xs bg-[#ffb72b] ${
              isDone ? 'hero-caret-blink-soft' : 'hero-caret-blink'
            }`}
          />
        )}
      </span>
    </span>
  );
}

function HeroConstellationMesh() {
  return (
    <div
      className="hidden md:block absolute inset-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Jaringan konstelasi sudut kanan atas */}
      <svg
        viewBox="0 0 360 240"
        fill="none"
        className="absolute right-0 top-12 w-72 xl:w-88 opacity-45"
      >
        <g stroke="rgba(103, 210, 255, 0.28)" strokeWidth="0.9">
          <path d="M90 40 L195 25 L260 95 L165 125 Z" />
          <path d="M195 25 L315 50 L260 95" />
          <path d="M260 95 L345 145 L230 175 L165 125" />
          <path d="M195 25 L165 125" />
          <path d="M315 50 L345 145" />
        </g>
        <g fill="#7dd3fc">
          <circle cx="90" cy="40" r="2.2" opacity="0.55" />
          <circle cx="195" cy="25" r="2.6" opacity="0.7" />
          <circle cx="315" cy="50" r="2.2" opacity="0.55" />
          <circle cx="260" cy="95" r="3" opacity="0.85" />
          <circle cx="165" cy="125" r="2.4" opacity="0.65" />
          <circle cx="230" cy="175" r="2" opacity="0.5" />
          <circle cx="345" cy="145" r="2.3" opacity="0.6" />
        </g>
      </svg>

      {/* Jaringan konstelasi sudut kiri bawah */}
      <svg
        viewBox="0 0 320 200"
        fill="none"
        className="absolute left-0 bottom-14 w-64 xl:w-80 opacity-40"
      >
        <g stroke="rgba(103, 210, 255, 0.25)" strokeWidth="0.9">
          <path d="M20 155 L95 85 L185 115 L125 180 Z" />
          <path d="M95 85 L45 35 L155 45 L185 115" />
          <path d="M185 115 L265 155 L125 180" />
        </g>
        <g fill="#7dd3fc">
          <circle cx="45" cy="35" r="2" opacity="0.55" />
          <circle cx="155" cy="45" r="2.2" opacity="0.55" />
          <circle cx="95" cy="85" r="2.8" opacity="0.75" />
          <circle cx="185" cy="115" r="2.5" opacity="0.7" />
          <circle cx="20" cy="155" r="2.1" opacity="0.5" />
          <circle cx="125" cy="180" r="2.4" opacity="0.6" />
          <circle cx="265" cy="155" r="2" opacity="0.45" />
        </g>
      </svg>
    </div>
  );
}

const HERO_STAT_SUBTITLES: Record<SiteLang, string[]> = {
  id: ['S1 Sistem Informasi', 'Akademisi & Praktisi', 'Kurikulum OBE 8 Semester'],
  en: ['Bachelor of Info. Systems', 'Lecturers & Staff', '8-Semester OBE Curriculum'],
};

export function HeroCampusShowcase({
  lang,
  articles = [],
  announcements = INITIAL_ANNOUNCEMENTS,
  academicCalendar = ACADEMIC_CALENDAR,
  highlights = FACULTY_HIGHLIGHTS,
  heroConfig,
  onNavigate,
  onScrollToSection,
}: HeroCampusShowcaseProps) {
  const t = getTranslation(lang);
  const stageRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const slideTimingRef = useRef<{
    index: number;
    remainingMs: number;
    startedAt: number | null;
  }>({
    index: 0,
    remainingMs: 14000,
    startedAt: null,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScrollProgress, [0, 1], ['0%', '9%']);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [isRailHovered, setIsRailHovered] = useState(false);
  const [isTouchHolding, setIsTouchHolding] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);

  const publishedArticles = useMemo(
    () => sortByNewestDate(articles.filter((a) => a.status === 'terbit')),
    [articles],
  );

  // # Kumpulkan teks dinamis slide berita, kalender, dan slide kustom untuk terjemahan otomatis saat mode EN
  const heroAutoTexts = useMemo(() => {
    const selectedIds = heroConfig?.selectedArticleIds ?? [];
    const chosenNews =
      selectedIds.length > 0
        ? selectedIds
            .map((id) => publishedArticles.find((a) => a.id === id))
            .filter((a): a is Article => Boolean(a))
        : publishedArticles.slice(0, 2);
    const calFirst = academicCalendar.praSemester[0];
    const calClass = academicCalendar.kegiatanAkademik[0];
    const customSlides = (heroConfig?.customSlides ?? []).filter(
      (s) => s.active !== false,
    );
    return [
      ...chosenNews.flatMap((n) => [
        n.kategori,
        n.judul,
        getExcerpt(n.isi, 205),
      ]),
      academicCalendar.judul,
      academicCalendar.intro,
      calFirst?.kegiatan,
      calFirst?.periode,
      calClass?.kegiatan,
      calClass?.periode,
      ...customSlides.flatMap((c) => [c.eyebrow, c.title, c.subtitle, c.ctaLabel]),
    ];
  }, [publishedArticles, academicCalendar, heroConfig]);
  const tr = useAutoTranslator(lang, heroAutoTexts);

  const slides: HeroSlideItem[] = useMemo(() => {
    const published = publishedArticles;
    const academicAnn = sortByNewestDate(announcements)[0] ?? INITIAL_ANNOUNCEMENTS[0];

    const overviewImage =
      heroConfig && heroConfig.overviewImage !== undefined
        ? heroConfig.overviewImage
        : HERO_BUILDING_PHOTO;

    const overviewSlide: HeroSlideItem =
      lang === 'en'
        ? {
            id: 'campus-pulomas',
            kind: 'overview',
            tabLabel: 'Campus',
            kicker: 'PULOMAS CAMPUS · EAST JAKARTA',
            title: heroConfig?.overviewTitle?.trim() || t.hero.title,
            description: t.hero.description,
            dockTitle: 'Universitas Jayabaya · Superior Accreditation',
            image: overviewImage,
            alt: 'Main Building of Universitas Jayabaya at Pulomas Campus',
            durationMs: 14000,
          }
        : {
            id: 'campus-pulomas',
            kind: 'overview',
            tabLabel: 'Kampus',
            kicker: heroConfig?.overviewEyebrow?.trim() || t.hero.eyebrow,
            title: heroConfig?.overviewTitle?.trim() || t.hero.title,
            description: heroConfig?.overviewDescription?.trim() || t.hero.description,
            dockTitle: 'Universitas Jayabaya · Akreditasi Unggul',
            image: overviewImage,
            alt: 'Gedung Utama Universitas Jayabaya Kampus Pulomas',
            durationMs: 14000,
          };

    const resultSlides: HeroSlideItem[] = [];
    if (heroConfig?.showOverviewSlide !== false) {
      resultSlides.push(overviewSlide);
    }

    if (heroConfig?.showNewsSlides !== false) {
      const selectedIds = heroConfig?.selectedArticleIds ?? [];
      const chosenNews =
        selectedIds.length > 0
          ? selectedIds
              .map((id) => published.find((a) => a.id === id))
              .filter((a): a is Article => Boolean(a))
          : published.slice(0, 2);

      chosenNews.forEach((newsItem, idx) => {
        resultSlides.push({
          id: `news-${newsItem.id}`,
          kind: 'editorial',
          tabLabel:
            idx === 0
              ? lang === 'en'
                ? 'Top News'
                : 'Berita'
              : lang === 'en'
                ? `Highlight ${idx > 1 ? idx : ''}`.trim()
                : `Sorotan ${idx > 1 ? idx : ''}`.trim(),
          kicker: tr(newsItem.kategori),
          metaDate: formatTanggalIndonesia(newsItem.tanggal),
          metaExtra:
            lang === 'en'
              ? `${estimateReadMinutes(newsItem.isi)} min read`
              : `${estimateReadMinutes(newsItem.isi)} menit baca`,
          headline: tr(newsItem.judul),
          summary: tr(getExcerpt(newsItem.isi, 205)),
          authorOrNote: newsItem.penulis,
          dockTitle: tr(newsItem.judul),
          image: newsItem.foto || HERO_BUILDING_PHOTO,
          alt: tr(newsItem.judul),
          durationMs: 6500,
          primaryCtaLabel:
            lang === 'en' ? 'Read Full Story' : 'Baca Berita Lengkap',
          primaryView: { name: 'article-detail', slug: newsItem.slug },
          secondaryCtaLabel:
            idx === 0
              ? lang === 'en'
                ? 'All Articles'
                : 'Semua Artikel'
              : lang === 'en'
                ? 'Faculty Profile'
                : 'Profil Fakultas',
          secondaryView: idx === 0 ? { name: 'articles' } : { name: 'profil' },
        });
      });
    }

    if (heroConfig?.showCalendarSlide !== false) {
      const calendarFirstEvent = academicCalendar.praSemester[0];
      const calendarClassEvent = academicCalendar.kegiatanAkademik[0];

      resultSlides.push(
        lang === 'en'
          ? {
              id: 'academic-info',
              kind: 'editorial',
              tabLabel: 'Calendar',
              kicker: 'Academic Info',
              metaDate: tr(academicCalendar.judul),
              metaExtra: 'Official Calendar',
              headline: tr(academicCalendar.judul),
              summary:
                calendarFirstEvent && calendarClassEvent
                  ? `${tr(calendarFirstEvent.kegiatan)} runs ${tr(calendarFirstEvent.periode)}, and ${tr(calendarClassEvent.kegiatan)} runs ${tr(calendarClassEvent.periode)}.`
                  : tr(academicCalendar.intro),
              authorOrNote: `${academicCalendar.subtitle} · Pulomas Campus`,
              dockTitle: 'Academic Calendar & Admissions',
              image: HERO_COMPLEX_PHOTO,
              alt: 'Academic and Rectorate Complex at Universitas Jayabaya Pulomas Campus',
              durationMs: 6500,
              primaryCtaLabel: 'Open Academic Calendar',
              primaryView: { name: 'kalender-akademik' },
              secondaryCtaLabel: 'Scholarships & PMB',
              secondaryView: { name: 'beasiswa' },
            }
          : {
              id: 'academic-info',
              kind: 'editorial',
              tabLabel: 'Kalender',
              kicker: academicAnn?.label ?? 'Kalender Akademik',
              metaDate: academicAnn?.tanggal ?? academicCalendar.penetapan,
              metaExtra: 'Info Jadwal Akademik',
              headline: academicAnn?.judul ?? academicCalendar.judul,
              summary: academicAnn?.ringkas || academicCalendar.intro,
              authorOrNote: `Biro Administrasi Akademik · ${academicCalendar.subtitle}`,
              dockTitle: 'Info Kalender Akademik & PMB',
              image: HERO_COMPLEX_PHOTO,
              alt: 'Kawasan Gedung Rektorat dan Akademik Universitas Jayabaya Kampus Pulomas',
              durationMs: 6500,
              primaryCtaLabel: 'Buka Kalender Akademik',
              primaryView: { name: 'kalender-akademik' },
              secondaryCtaLabel: 'Info Beasiswa & PMB',
              secondaryView: { name: 'beasiswa' },
            },
      );
    }

    const customSlides = (heroConfig?.customSlides ?? []).filter(
      (s) => s.active !== false,
    );
    customSlides.forEach((custom, idx) => {
      const targetView: AppView =
        custom.ctaTargetView === 'article-detail' && custom.ctaTargetSlug
          ? { name: 'article-detail', slug: custom.ctaTargetSlug }
          : {
              name:
                custom.ctaTargetView === 'article-detail'
                  ? 'articles'
                  : custom.ctaTargetView,
            };
      resultSlides.push({
        id: `custom-${custom.id}`,
        kind: 'editorial',
        tabLabel: custom.eyebrow.slice(0, 14) || `Info ${idx + 1}`,
        kicker: tr(custom.eyebrow || 'Sorotan Fakultas'),
        metaDate: 'Fakultas Ilmu Komputer',
        headline: tr(custom.title),
        summary: tr(custom.subtitle),
        dockTitle: tr(custom.title),
        image: custom.image,
        alt: tr(custom.title),
        durationMs: 7000,
        primaryCtaLabel: tr(custom.ctaLabel || 'Selengkapnya'),
        primaryView: targetView,
        secondaryCtaLabel:
          lang === 'en' ? 'Study Program' : 'Program Studi',
        secondaryView: { name: 'sistem-informasi' },
      });
    });

    return resultSlides.length > 0 ? resultSlides : [overviewSlide];
  }, [publishedArticles, announcements, academicCalendar, heroConfig, lang, t, tr]);

  const safeActiveIndex = activeIndex % slides.length;
  const activeSlide = slides[safeActiveIndex] ?? slides[0];

  useEffect(() => {
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    setPrefersReducedMotion(reduced);

    const handleVisibility = () => {
      setIsDocumentVisible(document.visibilityState === 'visible');
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);

    const stageEl = stageRef.current;
    let io: IntersectionObserver | null = null;
    if (stageEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          setIsInView(entries[0]?.isIntersecting ?? true);
        },
        { threshold: 0.1 },
      );
      io.observe(stageEl);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      io?.disconnect();
    };
  }, []);

  const isAutoPaused =
    prefersReducedMotion ||
    !isInView ||
    !isDocumentVisible ||
    isRailHovered ||
    isTouchHolding;

  const goToIndex = useCallback(
    (nextIdx: number, dir: 1 | -1) => {
      const normalized = (nextIdx + slides.length) % slides.length;
      const target = slides[normalized];
      slideTimingRef.current = {
        index: normalized,
        remainingMs: target?.durationMs ?? 6500,
        startedAt: null,
      };
      setSlideDir(dir);
      setActiveIndex(normalized);
    },
    [slides],
  );

  useEffect(() => {
    const timing = slideTimingRef.current;
    if (timing.index !== safeActiveIndex) {
      timing.index = safeActiveIndex;
      timing.remainingMs = activeSlide.durationMs;
      timing.startedAt = null;
    }

    if (isAutoPaused) {
      return;
    }

    const waitMs = Math.max(50, timing.remainingMs);
    timing.startedAt = performance.now();

    const timer = window.setTimeout(() => {
      timing.startedAt = null;
      timing.remainingMs = 0;
      setSlideDir(1);
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, waitMs);

    return () => {
      window.clearTimeout(timer);
      if (timing.startedAt !== null) {
        const elapsed = performance.now() - timing.startedAt;
        timing.remainingMs = Math.max(0, timing.remainingMs - elapsed);
        timing.startedAt = null;
      }
    };
  }, [safeActiveIndex, activeSlide.durationMs, isAutoPaused, slides.length]);

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    setIsTouchHolding(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;
    setIsTouchHolding(false);
    if (startX === null || endX === null) return;
    const dx = endX - startX;
    if (Math.abs(dx) > 40) {
      if (dx < 0) goToIndex(safeActiveIndex + 1, 1);
      else goToIndex(safeActiveIndex - 1, -1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToIndex(safeActiveIndex - 1, -1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToIndex(safeActiveIndex + 1, 1);
    }
  };

  return (
    <section
      ref={stageRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label={
        lang === 'en'
          ? 'Faculty of Computer Science Universitas Jayabaya Showcase'
          : 'Galeri Utama Fakultas Ilmu Komputer Universitas Jayabaya'
      }
      className={`relative bg-[#071436] text-white pt-[92px] sm:pt-[112px] lg:pt-[116px] flex flex-col justify-between overflow-hidden ${
        activeSlide.kind === 'overview'
          ? 'min-h-[680px] sm:min-h-[820px]'
          : 'min-h-[560px] sm:min-h-[620px] lg:min-h-[min(100svh,680px)]'
      }`}
    >
      {/* FOTO FULL-BLEED + PARALLAX KEDALAMAN + TRANSISI SWIPE / WIPE HORIZONTAL HALUS */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: heroImageY }}
        className="absolute inset-0 pointer-events-none will-change-transform"
      >
        <AnimatePresence mode="sync" initial={false} custom={slideDir}>
          <motion.div
            key={activeSlide.id}
            custom={slideDir}
            initial={
              prefersReducedMotion
                ? false
                : {
                    opacity: 0.35,
                    scale: 1.07,
                    x: slideDir * 64,
                    clipPath:
                      slideDir === 1
                        ? 'inset(0 0 0 100%)'
                        : 'inset(0 100% 0 0)',
                  }
            }
            animate={{
              opacity: 1,
              scale: 1.02,
              x: 0,
              clipPath: 'inset(0 0% 0 0%)',
            }}
            exit={
              prefersReducedMotion
                ? undefined
                : {
                    opacity: 0.15,
                    x: slideDir * -48,
                    scale: 1.04,
                  }
            }
            transition={{ duration: 0.72, ease: EASE_SILKY }}
            className="absolute inset-0 pointer-events-none will-change-[transform,opacity,clip-path]"
          >
            {activeSlide.image ? (
              <ResilientImage
                src={activeSlide.image}
                alt={activeSlide.alt}
                className="w-full h-full object-cover object-[center_34%]"
                fallbackTitle={activeSlide.dockTitle}
              />
            ) : (
              <div className="w-full h-full bg-mesh-sapphire" aria-hidden="true" />
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Sapuan Cahaya Halus (Swipe Sheen) Melintas Sekali Saat Berganti Slide */}
      {!prefersReducedMotion && (
        <div
          key={`sheen-${activeSlide.id}`}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-[44%] z-[5] bg-gradient-to-r from-transparent via-[#bae6fd]/20 to-transparent hero-swipe-sheen ${
            slideDir === 1 ? 'hero-swipe-sheen-fwd' : 'hero-swipe-sheen-bwd'
          }`}
        />
      )}

      {/* Scrim Sinematik Terpusat: Foto Kampus Tetap Tajam, Kontras Judul & Tombol Tinggi */}
      <div
        className="hero-unified-scrim absolute inset-0 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="hidden lg:block absolute inset-x-10 top-[116px] bottom-16 pointer-events-none z-[4]"
        aria-hidden="true"
      >
        <span className="absolute left-0 top-0 w-7 h-7 border-l border-t border-[#ffb72b]/40" />
        <span className="absolute right-0 top-0 w-7 h-7 border-r border-t border-[#ffb72b]/40" />
        <span className="absolute left-0 bottom-0 w-7 h-7 border-l border-b border-white/25" />
        <span className="absolute right-0 bottom-0 w-7 h-7 border-r border-b border-white/25" />
      </div>
      <div className="opacity-14 pointer-events-none" aria-hidden="true">
        <CircuitBackdrop variant="hero" />
      </div>
      <HeroConstellationMesh />

      {/* PANGGUNG KONTEN ATAS + PANAH KIRI/KANAN: panah ikut berpusat di samping judul agar tidak turun saat hero memanjang */}
      <div
        className={`relative z-10 w-full flex-1 flex justify-center ${
          activeSlide.kind === 'overview'
            ? 'min-h-[430px] sm:min-h-[500px] lg:min-h-[clamp(500px,calc(100svh-116px),585px)] items-center pt-6 pb-8 sm:pt-8 sm:pb-10 [@media(max-height:620px)]:items-start [@media(max-height:620px)]:pt-4'
            : 'min-h-[380px] sm:min-h-[430px] lg:min-h-[470px] items-center pt-4 pb-4 sm:pt-6 sm:pb-6'
        }`}
      >
        {/* Tombol Kiri & Kanan Tepi Panggung Atas: hanya tampil mulai layar tablet agar tidak menumpuk teks di HP */}
        <button
          type="button"
          onClick={() => goToIndex(safeActiveIndex - 1, -1)}
          aria-label={
            lang === 'en' ? 'Previous hero slide' : 'Slide hero sebelumnya'
          }
          className="hidden md:flex absolute left-5 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#091b4a]/60 hover:bg-[#0e296b]/92 border border-white/30 hover:border-[#ffb732]/85 text-white/90 hover:text-[#FFE2B5] opacity-85 hover:opacity-100 hover:scale-105 focus-visible:opacity-100 backdrop-blur-md shadow-[0_6px_20px_rgba(4,10,28,0.45)] hover:shadow-[0_0_20px_rgba(255,167,38,0.35)] items-center justify-center transition-all duration-300 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => goToIndex(safeActiveIndex + 1, 1)}
          aria-label={lang === 'en' ? 'Next hero slide' : 'Slide hero berikutnya'}
          className="hidden md:flex absolute right-5 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#091b4a]/60 hover:bg-[#0e296b]/92 border border-white/30 hover:border-[#ffb732]/85 text-white/90 hover:text-[#FFE2B5] opacity-85 hover:opacity-100 hover:scale-105 focus-visible:opacity-100 backdrop-blur-md shadow-[0_6px_20px_rgba(4,10,28,0.45)] hover:shadow-[0_0_20px_rgba(255,167,38,0.35)] items-center justify-center transition-all duration-300 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
        </button>

        <div className="w-full max-w-6xl mx-auto px-5 sm:px-10 md:px-16 lg:px-20 flex items-center justify-center">
          <div className="w-full min-h-[260px] sm:min-h-[300px] flex items-center justify-center">
            <AnimatePresence mode="wait" initial={false}>
            {activeSlide.kind === 'overview' ? (
              <motion.div
                key={activeSlide.id}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: slideDir * 56, y: 6 }
                }
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, x: slideDir * -48, y: -4 }
                }
                transition={{ duration: 0.4, ease: EASE_SILKY }}
                className="w-full max-w-5xl mx-auto text-center space-y-6 sm:space-y-8"
              >
                <div className="space-y-4 sm:space-y-5">
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0.04, ease: EASE_SILKY }}
                    className="inline-flex items-center justify-center gap-3 max-w-full"
                  >
                    <span
                      className="hidden sm:block h-[1.5px] w-8 bg-gradient-to-r from-transparent to-[#ffb72b]"
                      aria-hidden="true"
                    />
                    <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[#bae6fd] [text-shadow:0_2px_12px_rgba(4,10,28,0.92)]">
                      {activeSlide.kicker}
                    </p>
                    <span
                      className="hidden sm:block h-[1.5px] w-8 bg-gradient-to-l from-transparent to-[#ffb72b]"
                      aria-hidden="true"
                    />
                  </motion.div>

                  <motion.h1
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.62, delay: 0.1, ease: EASE_SILKY }}
                    className="font-display text-[2.15rem] sm:text-5xl lg:text-[4rem] xl:text-[4.35rem] font-extrabold leading-[1.1] tracking-[-0.024em] [text-wrap:balance] [text-shadow:0_4px_24px_rgba(4,10,28,0.88)]"
                  >
                    <span className="block text-[#ffb72b]">
                      {(lang === 'en' ? t.hero.title : activeSlide.title)
                        .replace(/\s*Universitas Jayabaya\s*$/i, '')
                        .trim() || 'Fakultas Ilmu Komputer'}
                    </span>
                    <span className="block text-white mt-2 sm:mt-2.5 text-[1.65rem] sm:text-[2.75rem] lg:text-[3.25rem] xl:text-[3.55rem]">
                      <HeroTypewriterText
                        text="Universitas Jayabaya"
                        reducedMotion={prefersReducedMotion}
                        delayMs={320}
                        charIntervalMs={56}
                      />
                    </span>
                  </motion.h1>

                  <motion.p
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.56, delay: 0.22, ease: EASE_SILKY }}
                    className="text-sm sm:text-[17px] text-white/95 leading-relaxed max-w-3xl mx-auto pt-1 [text-shadow:0_2px_14px_rgba(4,10,28,0.92)]"
                  >
                    {activeSlide.description}
                  </motion.p>
                </div>

                {/* # Jarak lega di bawah deskripsi dan antar tombol CTA */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.52, delay: 0.3, ease: EASE_SILKY }}
                  className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 pt-2 sm:pt-3"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'sistem-informasi' })}
                    className="btn-pill-cta inline-flex items-center gap-2.5 px-7 sm:px-8 py-3.5 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{t.hero.ctaProdi}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onScrollToSection('sambutan')}
                    className="btn-lift inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 text-sm font-semibold text-white hover:text-[#FFE2B5] bg-[#0b1f54]/72 hover:bg-[#0e296b]/90 border border-white/25 rounded-full whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-sm"
                  >
                    <span>{t.hero.ctaSambutan}</span>
                    <ArrowDown className="w-4 h-4 text-[#ffb732]" aria-hidden="true" />
                  </button>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key={activeSlide.id}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: slideDir * 72, y: 8 }
                }
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, x: slideDir * -58, y: -6 }
                }
                transition={{ duration: 0.42, ease: EASE_SILKY }}
                className="w-full max-w-4xl mx-auto text-center space-y-4 sm:space-y-5"
              >
                {/* Judul fakultas tetap ada secara semantik untuk pembaca layar */}
                <h1 className="sr-only">{t.hero.title}</h1>

                <motion.div
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, x: slideDir * 22, y: 8 }
                  }
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ duration: 0.44, delay: 0.05, ease: EASE_SILKY }}
                  className="inline-flex items-center justify-center gap-2 text-[11px] sm:text-xs whitespace-nowrap max-w-full [text-shadow:0_2px_10px_rgba(4,10,28,0.88)]"
                >
                  <span
                    className="h-[2px] w-6 bg-[#ffa726] shadow-[0_0_10px_rgba(255,152,0,0.85)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-bold uppercase tracking-[0.18em] text-[#ffb732] shrink-0">
                    {activeSlide.kicker}
                  </span>
                  <span className="text-white/55 shrink-0" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-white/95 font-medium tabular-nums truncate">
                    {activeSlide.metaDate}
                  </span>
                  {activeSlide.metaExtra && (
                    <>
                      <span
                        className="hidden sm:inline text-white/55 shrink-0"
                        aria-hidden="true"
                      >
                        ·
                      </span>
                      <span className="hidden sm:inline text-[#bae6fd] shrink-0">
                        {activeSlide.metaExtra}
                      </span>
                    </>
                  )}
                  <span
                    className="h-[2px] w-6 bg-[#ffa726] shadow-[0_0_10px_rgba(255,152,0,0.85)] shrink-0"
                    aria-hidden="true"
                  />
                </motion.div>

                <div className="space-y-2 sm:space-y-2.5">
                  <motion.h2
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, x: slideDir * 32, y: 14 }
                    }
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ duration: 0.54, delay: 0.1, ease: EASE_SILKY }}
                    className="font-display text-2xl sm:text-4xl lg:text-[2.85rem] font-extrabold leading-[1.12] tracking-[-0.025em] [text-wrap:balance] text-white [text-shadow:0_4px_20px_rgba(4,10,28,0.9)]"
                  >
                    {activeSlide.headline}
                  </motion.h2>

                  <motion.p
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, x: slideDir * 24, y: 14 }
                    }
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ duration: 0.52, delay: 0.16, ease: EASE_SILKY }}
                    className="text-xs sm:text-[15px] text-white/95 leading-relaxed max-w-2xl mx-auto [text-shadow:0_2px_14px_rgba(4,10,28,0.92)] line-clamp-3"
                  >
                    {activeSlide.summary}
                  </motion.p>
                </div>

                {activeSlide.authorOrNote && (
                  <motion.p
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.42, delay: 0.21, ease: EASE_SILKY }}
                    className="text-[11px] sm:text-xs font-semibold text-[#bae6fd] [text-shadow:0_2px_10px_rgba(4,10,28,0.88)]"
                  >
                    {activeSlide.authorOrNote}
                  </motion.p>
                )}

                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.25, ease: EASE_SILKY }}
                  className="flex flex-wrap items-center justify-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(activeSlide.primaryView)}
                    className="btn-pill-cta inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{activeSlide.primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(activeSlide.secondaryView)}
                    className="btn-lift inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 text-sm font-semibold text-white hover:text-[#FFE2B5] bg-[#0b1f54]/70 hover:bg-[#0e296b]/90 border border-white/25 rounded-full whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-sm"
                  >
                    <span>{activeSlide.secondaryCtaLabel}</span>
                    <ArrowUpRight className="w-4 h-4 text-[#ffb732]" aria-hidden="true" />
                  </button>
                </motion.div>
              </motion.div>
            )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* RINGKASAN UTAMA FAKULTAS: hanya tampil pada slide pertama (overview), diletakkan lebih ke bawah tanpa terpotong */}
      <AnimatePresence initial={false}>
        {activeSlide.kind === 'overview' && (
          <motion.div
            key="hero-stats-dock"
            id="ringkasan-fakultas"
            aria-label={
              lang === 'en' ? 'Faculty key highlights' : 'Ringkasan utama fakultas'
            }
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
            transition={{ duration: 0.32, ease: EASE_SILKY }}
            className="relative z-20 w-full max-w-4xl mx-auto px-4 sm:px-8 pt-2 sm:pt-7 pb-3 sm:pb-4"
          >
            <div className="relative rounded-2xl bg-[#071538]/76 backdrop-blur-lg border border-white/20 grid grid-cols-3 divide-x divide-white/14 overflow-hidden shadow-[0_20px_48px_-14px_rgba(3,9,28,0.82)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#ffb72b]/85 to-transparent"
              />
              {(highlights.length > 0 ? highlights : FACULTY_HIGHLIGHTS)
                .slice(0, 3)
                .map((stat, idx) => {
                  const numericVal = Number.parseInt(stat.angka, 10) || 0;
                  const localized = t.statsLabels[stat.label];
                  const defaultCaption = FACULTY_HIGHLIGHTS[idx]?.keterangan;
                  const isDefaultCaption =
                    !stat.keterangan?.trim() ||
                    stat.keterangan.trim() === defaultCaption;
                  const subCaption = isDefaultCaption
                    ? (HERO_STAT_SUBTITLES[lang][idx] ?? stat.keterangan)
                    : tr(stat.keterangan);
                  return (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => onNavigate({ name: stat.target })}
                      className="group relative px-2 sm:px-6 py-3.5 sm:py-4.5 text-center flex flex-col items-center justify-center gap-0.5 hover:bg-white/[0.08] transition-colors cursor-pointer"
                    >
                      <ArrowUpRight
                        className="hidden sm:block absolute top-2.5 right-2.5 w-3.5 h-3.5 text-[#ffd166] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                        aria-hidden="true"
                      />
                      <span className="font-display text-xl sm:text-[1.95rem] font-extrabold text-white group-hover:text-[#ffd166] transition-colors leading-none tabular-nums">
                        <CountUpMetric value={numericVal} />
                      </span>
                      <span className="text-[11px] sm:text-[13px] font-bold text-white/95 leading-tight mt-1.5">
                        {localized ? localized.label : stat.label}
                      </span>
                      <span className="hidden sm:block text-[11px] text-[#bae6fd]/85 leading-snug">
                        {subCaption}
                      </span>
                    </button>
                  );
                })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BAR KONTROL BAWAH MINIMAL (Sesuai Referensi: bersih, ringan, & tidak menutupi foto gedung) */}
      <div
        onMouseEnter={() => setIsRailHovered(true)}
        onMouseLeave={() => setIsRailHovered(false)}
        className="relative z-20 w-full px-4 sm:px-8 lg:px-10 pb-5 sm:pb-5 pt-1"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 items-center gap-3">
          {/* Kiri: Identitas Akreditasi Singkat */}
          <p className="hidden md:block md:justify-self-start text-xs font-medium text-white/85 tracking-wide [text-shadow:0_1px_8px_rgba(4,10,28,0.85)] whitespace-nowrap">
            {lang === 'en'
              ? 'Universitas Jayabaya · Superior Accreditation'
              : 'Universitas Jayabaya · Akreditasi Unggul'}
          </p>

          {/* Tengah: Kapsul Navigasi Slide (< > Explore [01 ====] • • • 01 / 04) tepat di tengah layar */}
          <div
            role="tablist"
            aria-label={
              lang === 'en'
                ? 'Select hero slide'
                : 'Pilih slide hero'
            }
            className="justify-self-center inline-flex items-center gap-2 sm:gap-3 rounded-full bg-[#09183e]/72 hover:bg-[#09183e]/82 backdrop-blur-md border border-white/22 px-3 sm:px-4 py-2 shadow-[0_10px_28px_rgba(3,9,28,0.55)] max-w-full"
          >
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => goToIndex(safeActiveIndex - 1, -1)}
                aria-label={lang === 'en' ? 'Previous slide' : 'Slide sebelumnya'}
                className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goToIndex(safeActiveIndex + 1, 1)}
                aria-label={lang === 'en' ? 'Next slide' : 'Slide berikutnya'}
                className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <span className="hidden sm:inline text-xs font-medium text-white/90 pr-1 whitespace-nowrap">
              {lang === 'en' ? 'Explore' : 'Jelajahi'}
            </span>

            <div className="flex items-center gap-2 overflow-hidden">
              {slides.map((slide, idx) => {
                const isSelected = idx === safeActiveIndex;
                const displayNum = String(idx + 1).padStart(2, '0');
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`${displayNum} ${slide.tabLabel}`}
                    onClick={() =>
                      goToIndex(idx, idx >= safeActiveIndex ? 1 : -1)
                    }
                    className={`cursor-pointer transition-all duration-300 flex items-center ${
                      isSelected
                        ? 'rounded-full border border-[#ffb72b]/85 bg-[#ffb72b]/18 px-2.5 py-1 gap-2 shrink-0'
                        : 'w-5 sm:w-7 h-1.5 rounded-full bg-white/32 hover:bg-white/55 shrink-0'
                    }`}
                  >
                    {isSelected && (
                      <>
                        <span className="font-mono text-[10px] font-bold text-[#ffd166] leading-none tabular-nums">
                          {displayNum}
                        </span>
                        <span
                          className="relative w-10 sm:w-14 h-1 rounded-full bg-white/25 overflow-hidden"
                          aria-hidden="true"
                        >
                          <span
                            key={`${slide.id}-${safeActiveIndex}`}
                            className="block h-full w-full rounded-full bg-[#ffb72b] hero-slide-progress-fill"
                            style={{
                              animationDuration: `${slide.durationMs}ms`,
                              animationPlayState: isAutoPaused
                                ? 'paused'
                                : 'running',
                            }}
                          />
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap pl-1 text-white/65 shrink-0">
              <span className="text-[#ffd166]">
                {String(safeActiveIndex + 1).padStart(2, '0')}
              </span>{' '}
              / {String(slides.length).padStart(2, '0')}
            </span>
          </div>

          {/* Kanan: Tautan Gulir Halus ke Bawah */}
          <button
            type="button"
            onClick={() => onScrollToSection('tentang-kampus')}
            className="hidden md:inline-flex md:justify-self-end items-center gap-1.5 text-xs font-medium text-white/90 hover:text-[#ffd166] transition-colors cursor-pointer [text-shadow:0_1px_8px_rgba(4,10,28,0.85)] whitespace-nowrap"
          >
            <span>{lang === 'en' ? 'Scroll to explore' : 'Gulir ke bawah'}</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Garis cahaya tipis pembatas bawah Hero agar menyatu rapi dengan dock ringkasan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#0e296b] via-[#ff9d1a]/75 to-[#0e296b] z-10"
      />
    </section>
  );
}
