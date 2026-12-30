'use client';

// # Komponen induk sisi klien (Client Component) Portal FASILKOM Universitas Jayabaya pada Next.js App Router
import { useCallback, useEffect, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';
import {
  ACADEMIC_CALENDAR,
  ALUMNI_STORIES,
  DEFAULT_IKATAN_ALUMNI,
  FACULTY_GOALS,
  FACULTY_HIGHLIGHTS,
  FACULTY_MISI,
  FACULTY_PROFILE_INFO,
  FACULTY_VISI,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ARTICLES,
  INITIAL_GALLERY_ITEMS,
  INITIAL_RESEARCH_ITEMS,
  LECTURERS,
  MEETING_AGENDAS,
  SCHOLARSHIPS,
  WORK_PROGRAMS,
} from '../data/facultyData';
import type { PublicPortalData } from '../types/faculty';
import {
  parsePathname,
  viewToPathname,
  type AppView,
} from '../utils/articleStore';
import type { SiteLang } from '../utils/i18n';
import { fetchPublicPortalData } from '../utils/portalApi';
import { DEFAULT_ORMAWA_ITEMS } from '../utils/serverValidation';
import { AdminPortal } from './AdminPortal';
import { ArticleDetailPage } from './ArticleDetailPage';
import { ArticlesPage } from './ArticlesPage';
import { BeasiswaPage } from './BeasiswaPage';
import { DosenPage } from './DosenPage';
import { Footer } from './Footer';
import { GaleriPage } from './GaleriPage';
import { GlobalSearchModal } from './GlobalSearchModal';
import { HomePage } from './HomePage';
import { IkatanAlumniPage } from './IkatanAlumniPage';
import { KalenderAkademikPage } from './KalenderAkademikPage';
import { KontakPage } from './KontakPage';
import { LayananPage } from './LayananPage';
import { Navbar } from './Navbar';
import { NotFoundPage } from './NotFoundPage';
import { OrmawaPage } from './OrmawaPage';
import { PenelitianPage } from './PenelitianPage';
import { ProfilPage } from './ProfilPage';
import { ProkerPage } from './ProkerPage';
import { RapatPage } from './RapatPage';
import { SistemInformasiPage } from './SistemInformasiPage';

const STORAGE_LANG_KEY = 'fasilkom_unjaya_site_lang_v1';

const FALLBACK_PORTAL_DATA: PublicPortalData = {
  articles: INITIAL_ARTICLES.filter((a) => a.status === 'terbit'),
  announcements: INITIAL_ANNOUNCEMENTS,
  academicCalendar: ACADEMIC_CALENDAR,
  workPrograms: WORK_PROGRAMS,
  meetingAgendas: MEETING_AGENDAS,
  lecturers: LECTURERS,
  alumniStories: ALUMNI_STORIES,
  scholarships: SCHOLARSHIPS,
  galleryItems: INITIAL_GALLERY_ITEMS,
  researchItems: INITIAL_RESEARCH_ITEMS,
  calendarDownloadCount: 0,
  settings: {
    highlights: FACULTY_HIGHLIGHTS,
    profile: FACULTY_PROFILE_INFO,
    visi: FACULTY_VISI,
    misi: FACULTY_MISI,
    goals: FACULTY_GOALS,
    academicCalendarMeta: {
      judul: ACADEMIC_CALENDAR.judul,
      subtitle: ACADEMIC_CALENDAR.subtitle,
      intro: ACADEMIC_CALENDAR.intro,
      penetapan: ACADEMIC_CALENDAR.penetapan,
      catatanPenutup: ACADEMIC_CALENDAR.catatanPenutup,
      semesterAntara: ACADEMIC_CALENDAR.semesterAntara,
    },
    contactInfo: {
      email: 'fik@jayabaya.ac.id',
      telepon: '(021) 4700-1234',
      jamLayanan: 'Senin – Jumat · 08.00 – 16.00 WIB',
      alamat: 'Jl. Pulomas Selatan Kav. 23, Jakarta Timur 13210',
    },
    heroConfig: {
      showOverviewSlide: true,
      overviewEyebrow: 'Program Sarjana (S1) Sistem Informasi · Kampus Pulomas',
      overviewTitle: 'Fakultas Ilmu Komputer',
      overviewDescription:
        'Memadukan analitika data, sistem informasi enterprise, dan tata kelola TI untuk menyiapkan talenta digital berintegritas bersama Universitas Jayabaya.',
      overviewImage: '/images/gedung-kampus-pulomas.png',
      showNewsSlides: true,
      selectedArticleIds: [],
      showCalendarSlide: true,
      customSlides: [],
    },
    ikatanAlumni: DEFAULT_IKATAN_ALUMNI,
    ormawa: DEFAULT_ORMAWA_ITEMS,
  },
};

export function PortalClientApp({
  initialPathname,
  initialData,
}: {
  initialPathname: string;
  initialData?: PublicPortalData;
}) {
  const [portalData, setPortalData] = useState<PublicPortalData>(
    initialData ?? FALLBACK_PORTAL_DATA,
  );
  const [currentView, setCurrentView] = useState<AppView>(() =>
    parsePathname(initialPathname),
  );
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchSeedQuery, setSearchSeedQuery] = useState('');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [siteLang, setSiteLang] = useState<SiteLang>('id');

  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  // Muat preferensi bahasa setelah hidrasi klien agar SSR & CSR selalu konsisten
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_LANG_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (parsed === 'en') setSiteLang('en');
      }
    } catch {
      // Abaikan jika penyimpanan lokal tidak tersedia
    }
  }, []);

  const refreshPortalData = useCallback(async () => {
    try {
      const liveData = await fetchPublicPortalData();
      setPortalData(liveData);
    } catch {
      // Tetap gunakan data bawaan/SSR jika jaringan sedang terputus sementara
    }
  }, []);

  useEffect(() => {
    if (!initialData) {
      void refreshPortalData();
    }
  }, [initialData, refreshPortalData]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentView(parsePathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleKeyShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const desktopInput = document.getElementById(
          'desktop-navbar-search',
        ) as HTMLInputElement | null;
        if (desktopInput && window.innerWidth >= 1024) {
          desktopInput.focus();
        } else {
          setIsSearchOpen((prev) => !prev);
        }
      }
    };
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 480);
    };
    window.addEventListener('keydown', handleKeyShortcut);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyShortcut);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = siteLang;
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, JSON.stringify(siteLang));
    } catch {
      // Abaikan jika browser memblokir penyimpanan lokal
    }
  }, [siteLang]);

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setCurrentView(view);
    const nextPath = viewToPathname(view);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 300);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isAdminRoute = currentView.name === 'admin';
  const isNotFoundRoute = currentView.name === 'not-found';
  const hidePublicChrome = isAdminRoute || isNotFoundRoute;

  useEffect(() => {
    document.title = isAdminRoute
      ? 'Portal Admin CMS — Fakultas Ilmu Komputer Universitas Jayabaya'
      : isNotFoundRoute
        ? siteLang === 'en'
          ? '404 — Page Not Found | FASILKOM Universitas Jayabaya'
          : '404 — Halaman Tidak Ditemukan | FASILKOM Universitas Jayabaya'
        : 'Fakultas Ilmu Komputer — Universitas Jayabaya';
  }, [isAdminRoute, isNotFoundRoute, siteLang]);

  const activeArticle =
    currentView.name === 'article-detail'
      ? portalData.articles.find((a) => a.slug === currentView.slug)
      : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-[var(--color-ink)] overflow-x-clip">
        {!hidePublicChrome && (
          <Navbar
            currentView={currentView}
            onNavigate={handleNavigate}
            onOpenSearch={(seed?: string) => {
              setSearchSeedQuery(seed ?? '');
              setIsSearchOpen(true);
            }}
            articles={portalData.articles}
            workPrograms={portalData.workPrograms}
            meetingAgendas={portalData.meetingAgendas}
            lecturers={portalData.lecturers}
            alumniStories={portalData.alumniStories}
            galleryItems={portalData.galleryItems}
            researchItems={portalData.researchItems}
            academicCalendar={portalData.academicCalendar}
            scholarships={portalData.scholarships}
            profile={portalData.settings.profile}
            goals={portalData.settings.goals}
            lang={siteLang}
            onChangeLang={setSiteLang}
          />
        )}

        {!hidePublicChrome && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothScrollProgress }}
            className="print:hidden fixed top-0 left-0 right-0 h-[3px] z-[60] origin-left bg-gradient-to-r from-[#1e56d9] via-[#3b82f6] to-[#ff9814] pointer-events-none"
          />
        )}

        <main className="flex-1 flex flex-col">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={
                currentView.name === 'article-detail'
                  ? `article-detail-${currentView.slug}`
                  : currentView.name
              }
              initial={isAdminRoute ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={isAdminRoute ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 flex flex-col"
            >
              {currentView.name === 'home' && (
                <HomePage
                  articles={portalData.articles}
                  announcements={portalData.announcements}
                  academicCalendar={portalData.academicCalendar}
                  workPrograms={portalData.workPrograms}
                  meetingAgendas={portalData.meetingAgendas}
                  alumniStories={portalData.alumniStories}
                  galleryItems={portalData.galleryItems}
                  researchItems={portalData.researchItems}
                  highlights={portalData.settings.highlights}
                  visi={portalData.settings.visi}
                  misi={portalData.settings.misi}
                  goals={portalData.settings.goals}
                  contactInfo={portalData.settings.contactInfo}
                  heroConfig={portalData.settings.heroConfig}
                  onNavigate={handleNavigate}
                  lang={siteLang}
                />
              )}

              {currentView.name === 'profil' && (
                <ProfilPage
                  onNavigate={handleNavigate}
                  lang={siteLang}
                  lecturers={portalData.lecturers}
                  profile={portalData.settings.profile}
                  visi={portalData.settings.visi}
                  misi={portalData.settings.misi}
                  goals={portalData.settings.goals}
                />
              )}

              {currentView.name === 'sistem-informasi' && (
                <SistemInformasiPage lang={siteLang} />
              )}

              {currentView.name === 'articles' && (
                <ArticlesPage
                  articles={portalData.articles}
                  onNavigate={handleNavigate}
                  lang={siteLang}
                />
              )}

              {currentView.name === 'article-detail' && (
                <ArticleDetailPage
                  article={activeArticle}
                  allArticles={portalData.articles}
                  onNavigate={handleNavigate}
                  lang={siteLang}
                />
              )}

              {currentView.name === 'kalender-akademik' && (
                <KalenderAkademikPage
                  lang={siteLang}
                  academicCalendar={portalData.academicCalendar}
                  downloadCount={portalData.calendarDownloadCount ?? 0}
                  onDownloadCountChange={(count) =>
                    setPortalData((prev) => ({
                      ...prev,
                      calendarDownloadCount: count,
                    }))
                  }
                />
              )}

              {currentView.name === 'proker' && (
                <ProkerPage
                  workPrograms={portalData.workPrograms}
                  lang={siteLang}
                />
              )}

              {currentView.name === 'rapat' && (
                <RapatPage
                  meetingAgendas={portalData.meetingAgendas}
                  lang={siteLang}
                />
              )}

              {currentView.name === 'beasiswa' && (
                <BeasiswaPage
                  scholarships={portalData.scholarships}
                  onNavigate={handleNavigate}
                  lang={siteLang}
                />
              )}

              {currentView.name === 'ormawa' && (
                <OrmawaPage
                  ormawaItems={portalData.settings.ormawa}
                  lang={siteLang}
                  onNavigate={handleNavigate}
                />
              )}

              {currentView.name === 'layanan' && (
                <LayananPage onNavigate={handleNavigate} lang={siteLang} />
              )}

              {currentView.name === 'dosen' && (
                <DosenPage lecturers={portalData.lecturers} lang={siteLang} />
              )}

              {currentView.name === 'alumni' && (
                <IkatanAlumniPage
                  alumniStories={portalData.alumniStories}
                  ikatanAlumni={portalData.settings.ikatanAlumni}
                  onNavigate={handleNavigate}
                  lang={siteLang}
                />
              )}

              {currentView.name === 'galeri' && (
                <GaleriPage
                  galleryItems={portalData.galleryItems ?? []}
                  lang={siteLang}
                />
              )}

              {currentView.name === 'penelitian' && (
                <PenelitianPage
                  researchItems={portalData.researchItems ?? []}
                  onNavigate={handleNavigate}
                  lang={siteLang}
                />
              )}

              {currentView.name === 'kontak' && (
                <KontakPage
                  lang={siteLang}
                  contactInfo={portalData.settings.contactInfo}
                />
              )}

              {currentView.name === 'admin' && (
                <AdminPortal
                  onNavigate={handleNavigate}
                  onPortalDataChanged={refreshPortalData}
                />
              )}

              {currentView.name === 'not-found' && (
                <NotFoundPage
                  path={currentView.path}
                  onNavigate={handleNavigate}
                  onOpenSearch={() => {
                    setSearchSeedQuery('');
                    setIsSearchOpen(true);
                  }}
                  lang={siteLang}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {!hidePublicChrome && (
          <Footer
            onNavigate={handleNavigate}
            lang={siteLang}
            contactInfo={portalData.settings.contactInfo}
          />
        )}

        {!isAdminRoute && (
          <GlobalSearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            articles={portalData.articles}
            workPrograms={portalData.workPrograms}
            meetingAgendas={portalData.meetingAgendas}
            lecturers={portalData.lecturers}
            alumniStories={portalData.alumniStories}
            galleryItems={portalData.galleryItems}
            researchItems={portalData.researchItems}
            academicCalendar={portalData.academicCalendar}
            scholarships={portalData.scholarships}
            profile={portalData.settings.profile}
            goals={portalData.settings.goals}
            onNavigate={handleNavigate}
            initialQuery={searchSeedQuery}
            lang={siteLang}
          />
        )}

        <AnimatePresence>
          {showBackToTop && !isAdminRoute && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.78, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.78, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -3, scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Kembali ke atas halaman"
              className="print:hidden fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-[#0b1f50] hover:bg-[#13337f] text-white shadow-[0_12px_28px_-8px_rgba(11,31,80,0.65)] flex items-center justify-center cursor-pointer"
            >
              <svg
                className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="21"
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="2.2"
                />
                <motion.circle
                  cx="24"
                  cy="24"
                  r="21"
                  fill="none"
                  stroke="#ffaa22"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  style={{ pathLength: smoothScrollProgress }}
                />
              </svg>
              <ArrowUp className="w-4 h-4 relative z-10" aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
