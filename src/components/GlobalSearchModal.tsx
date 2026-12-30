// # File komponen Modal Pencarian Global (Ctrl+K): mencari cepat Layanan Digital, Artikel, Prodi, Proker, Rapat, Dosen & Alumni
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CalendarDays,
  Globe,
  GraduationCap,
  Images,
  Landmark,
  Newspaper,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { HighlightedText } from './HighlightedText';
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
  type SearchResultType,
} from '../utils/articleStore';
import type { SiteLang } from '../utils/i18n';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  articles: Article[];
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
  initialQuery?: string;
  lang?: SiteLang;
}

const SEARCH_TABS: (SearchResultType | 'Semua')[] = [
  'Semua',
  'Kalender Akademik',
  'Profil',
  'Layanan',
  'Sistem Informasi',
  'Penelitian',
  'Galeri',
  'Beasiswa',
  'Ormawa',
  'Artikel',
  'Proker',
  'Rapat',
  'Dosen',
  'Alumni',
];

const SEARCH_TAB_LABELS_EN: Record<SearchResultType | 'Semua', string> = {
  Semua: 'All',
  'Kalender Akademik': 'Academic Calendar',
  Profil: 'Profile',
  Layanan: 'Services',
  'Sistem Informasi': 'Information Systems',
  Penelitian: 'Research',
  Galeri: 'Gallery',
  Beasiswa: 'Scholarships',
  Ormawa: 'Student Senate',
  Artikel: 'Articles',
  Proker: 'Work Programs',
  Rapat: 'Meetings',
  Dosen: 'Lecturers',
  Alumni: 'Alumni',
};

const QUICK_QUERIES_ID = [
  'kegiatan',
  'Kalender',
  'SIAKAD',
  'Sejarah',
  'KIP-Kuliah',
  'Sistem Informasi',
];

const QUICK_QUERIES_EN = [
  'Calendar',
  'SIAKAD',
  'Scholarship',
  'Research',
  'Gallery',
  'Information Systems',
];

function getTypeIcon(type: SearchResultType) {
  switch (type) {
    case 'Kalender Akademik':
      return <CalendarDays className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Profil':
      return <Landmark className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Layanan':
      return <Globe className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Sistem Informasi':
      return <GraduationCap className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Beasiswa':
      return <Award className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Ormawa':
      return <Sparkles className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Artikel':
      return <Newspaper className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Proker':
      return <Briefcase className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Rapat':
      return <Calendar className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Dosen':
      return <BookOpen className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Alumni':
      return <Users className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Galeri':
      return <Images className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
    case 'Penelitian':
      return <BookOpen className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />;
  }
}

export function GlobalSearchModal({
  isOpen,
  onClose,
  articles,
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
  initialQuery = '',
  lang = 'id',
}: GlobalSearchModalProps) {
  const isEn = lang === 'en';
  const [query, setQuery] = useState(initialQuery);
  const [activeType, setActiveType] = useState<SearchResultType | 'Semua'>(
    'Semua',
  );
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialQuery) {
      setQuery(initialQuery);
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, initialQuery]);

  const results = useMemo(
    () =>
      searchSiteContent(
        query,
        {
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
        },
        activeType,
      ),
    [
      query,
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
      activeType,
    ],
  );

  if (!isOpen) {
    return null;
  }

  const handleSelect = (view: AppView, sectionId?: string) => {
    onClose();
    onNavigate(view, sectionId);
  };

  const quickQueries = isEn ? QUICK_QUERIES_EN : QUICK_QUERIES_ID;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        isEn
          ? 'Quick search for Faculty of Computer Science website'
          : 'Pencarian cepat website Fakultas Ilmu Komputer'
      }
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4 bg-slate-900/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="animate-fade-up w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Kolom Pencarian Utama */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3 bg-white border border-slate-300 focus-within:border-[var(--color-primary)] rounded-xl px-4 py-2.5 shadow-2xs">
            <Search
              className="w-5 h-5 text-[var(--color-primary)] shrink-0"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={isEn ? 'Website search query' : 'Kata kunci pencarian website'}
              placeholder={
                isEn
                  ? 'Search Information Systems, articles, research, gallery, lecturers, or alumni...'
                  : 'Cari prodi Sistem Informasi, artikel, penelitian, galeri, dosen, atau alumni...'
              }
              className="flex-1 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 bg-transparent outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={isEn ? 'Clear search query' : 'Hapus kata kunci'}
                className="btn-lift text-xs font-semibold text-slate-500 hover:text-slate-900 px-2 py-1 rounded cursor-pointer"
              >
                {isEn ? 'Clear' : 'Bersihkan'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close search' : 'Tutup pencarian'}
              className="btn-lift w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tab Kategori Pencarian */}
          <div
            role="tablist"
            aria-label={isEn ? 'Filter search content type' : 'Filter jenis konten pencarian'}
            className="flex flex-wrap items-center gap-1.5 mt-3"
          >
            {SEARCH_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeType === tab}
                onClick={() => setActiveType(tab)}
                className={`btn-lift px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                  activeType === tab
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                }`}
              >
                {isEn ? SEARCH_TAB_LABELS_EN[tab] : tab}
              </button>
            ))}
          </div>

          {/* Saran Kata Kunci Cepat */}
          <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              {isEn ? 'Quick suggestions:' : 'Saran cepat:'}
            </span>
            {quickQueries.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuery(q)}
                className="btn-lift px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-[var(--color-accent)] hover:text-[var(--color-primary-dark)] hover:border-[var(--color-accent)] font-medium cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Daftar Hasil Pencarian */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
            <span>
              {isEn ? 'Showing ' : 'Menampilkan '}
              <strong className="font-mono tabular-nums text-slate-900">
                {results.length}
              </strong>{' '}
              {isEn ? 'results' : 'hasil'}
              {query.trim() ? `${isEn ? ' for' : ' untuk'} "${query.trim()}"` : ''}
            </span>
            <span className="hidden sm:inline font-mono text-[11px]">
              {isEn ? 'Press ESC to close' : 'Tekan ESC untuk menutup'}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="py-12 px-4 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50 space-y-3">
              <p className="text-sm font-semibold text-slate-900">
                {isEn
                  ? 'No content matches that search query.'
                  : 'Tidak ada konten yang cocok dengan kata kunci tersebut.'}
              </p>
              <p className="text-xs text-slate-500">
                {isEn
                  ? 'Try another keyword such as "Information Systems", "Research", "Gallery", or select "All".'
                  : 'Coba cari dengan kata kunci lain seperti "Sistem Informasi", "Penelitian", "Galeri", atau pilih filter "Semua".'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveType('Semua');
                }}
                className="btn-lift px-4 py-2 text-xs font-bold text-[var(--color-primary-dark)] bg-[var(--color-accent)] hover:bg-[#ffc43d] rounded-full cursor-pointer"
              >
                {isEn ? 'Show All Content' : 'Tampilkan Semua Konten'}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-white">
              {results.slice(0, 20).map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onClick={() => handleSelect(item.view, item.sectionId)}
                  className="w-full text-left p-4 hover:bg-slate-50 transition-colors flex items-start justify-between gap-4 group cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                      {getTypeIcon(item.type)}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-[var(--color-primary)]">
                          {isEn ? SEARCH_TAB_LABELS_EN[item.type] : item.type}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{item.meta}</span>
                      </p>
                      <p className="font-display text-sm sm:text-base font-bold text-slate-900 group-hover:text-[var(--color-primary)] transition-colors leading-snug">
                        <HighlightedText text={item.title} query={query} />
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        <HighlightedText
                          text={item.matchedSnippet || item.subtitle}
                          query={query}
                        />
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-slate-400 group-hover:text-[var(--color-accent)] group-hover:translate-x-0.5 transition-all shrink-0 mt-2"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
