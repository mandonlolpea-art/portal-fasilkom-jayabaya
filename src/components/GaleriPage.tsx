// # Halaman Galeri Kampus (/galeri) — tema ruang pamer biru safir gelap (darkroom exhibition), filter kategori kaca buram, & Lightbox layar penuh
import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, Maximize2, X } from 'lucide-react';
import type { GalleryCategory, GalleryItem } from '../types/faculty';
import { formatTanggalIndonesia } from '../utils/articleStore';
import { sortByNewestDate } from '../utils/dateSort';
import { useAutoTranslator } from '../utils/autoTranslate';
import type { SiteLang } from '../utils/i18n';
import { isSafeAssetUrl } from '../utils/serverValidation';
import { ResilientImage } from './ResilientImage';
import { PageHeaderBackdrop } from './PageHeaderBanner';

interface GaleriPageProps {
  lang?: SiteLang;
  galleryItems: GalleryItem[];
}

const CATEGORIES: ('Semua' | GalleryCategory)[] = [
  'Semua',
  'Akademik',
  'Kegiatan',
  'Fasilitas',
  'Prestasi',
  'Kemahasiswaan',
];

const CATEGORY_EN: Record<'Semua' | GalleryCategory, string> = {
  Semua: 'All',
  Akademik: 'Academic',
  Kegiatan: 'Events',
  Fasilitas: 'Facilities',
  Prestasi: 'Achievements',
  Kemahasiswaan: 'Student Life',
};

// # Kumpulkan semua foto aman dalam satu album kegiatan (sampul selalu di urutan pertama)
function getAlbumPhotos(item: GalleryItem): string[] {
  const candidates = [item.foto, ...(item.fotos ?? [])];
  const unique: string[] = [];
  for (const raw of candidates) {
    const clean = typeof raw === 'string' ? raw.trim() : '';
    if (clean && isSafeAssetUrl(clean) && !unique.includes(clean)) {
      unique.push(clean);
    }
  }
  return unique;
}

function formatDateByLang(isoDate: string, lang: SiteLang): string {
  if (lang !== 'en') return formatTanggalIndonesia(isoDate);
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function GaleriPage({ lang = 'id', galleryItems }: GaleriPageProps) {
  const [activeCategory, setActiveCategory] = useState<'Semua' | GalleryCategory>('Semua');
  const [lightbox, setLightbox] = useState<{ albumIndex: number; photoIndex: number } | null>(
    null,
  );

  // Pastikan album galeri selalu tampil dari tanggal terbaru meskipun data awal belum terurut
  const sortedItems = useMemo(() => sortByNewestDate(galleryItems), [galleryItems]);

  const filtered = useMemo(() => {
    if (activeCategory === 'Semua') return sortedItems;
    return sortedItems.filter((item) => item.kategori === activeCategory);
  }, [sortedItems, activeCategory]);

  // Terjemahkan judul & keterangan album secara otomatis saat mode EN aktif
  const dynamicTexts = useMemo(
    () => galleryItems.flatMap((item) => [item.judul, item.caption]),
    [galleryItems],
  );
  const tr = useAutoTranslator(lang, dynamicTexts);

  const activeAlbum = lightbox !== null ? filtered[lightbox.albumIndex] ?? null : null;
  const activePhotos = useMemo(
    () => (activeAlbum ? getAlbumPhotos(activeAlbum) : []),
    [activeAlbum],
  );
  const currentPhotoUrl =
    lightbox !== null && activePhotos.length > 0
      ? activePhotos[Math.min(lightbox.photoIndex, activePhotos.length - 1)]
      : '';

  const totalPhotoCount = useMemo(
    () => filtered.reduce((acc, item) => acc + Math.max(1, getAlbumPhotos(item).length), 0),
    [filtered],
  );

  useEffect(() => {
    if (!lightbox || activePhotos.length === 0) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight' && activePhotos.length > 1) {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                photoIndex: (prev.photoIndex + 1) % activePhotos.length,
              }
            : null,
        );
      }
      if (e.key === 'ArrowLeft' && activePhotos.length > 1) {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                photoIndex: (prev.photoIndex - 1 + activePhotos.length) % activePhotos.length,
              }
            : null,
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightbox, activePhotos.length]);

  return (
    <div className="relative bg-gradient-to-b from-[#07153a] via-[#091c4a] to-[#050f29] min-h-[calc(100vh-4rem)] pb-24 text-white overflow-x-clip">
      {/* Header dengan Foto Mahasiswa FIK Universitas Jayabaya */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/12 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/mahasiswa-fik-unjaya.jpg"
          objectPositionClass="object-[center_32%]"
          variant="centered"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-[108px] sm:pt-[120px] lg:pt-[144px] pb-16 text-center space-y-3">
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#FFE2B5]">
            {lang === 'en' ? 'CAMPUS DOCUMENTATION' : 'DOKUMENTASI KAMPUS'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold hero-gradient-text">
            {lang === 'en' ? 'Campus Gallery' : 'Galeri Kampus'}
          </h1>
          <p className="text-sm sm:text-base text-[#dbeafe]/90 max-w-2xl mx-auto leading-relaxed">
            {lang === 'en'
              ? 'Photographs of facilities, academic activities, student leadership, and achievements at the Faculty of Computer Science, Universitas Jayabaya.'
              : 'Dokumentasi fasilitas, kegiatan akademik, kepemimpinan mahasiswa, dan capaian sivitas Fakultas Ilmu Komputer Universitas Jayabaya.'}
          </p>
        </div>
      </section>

      {/* Area Ruang Pamer Darkroom Biru Safir */}
      <section className="relative">
        {/* Cahaya ambien lembut & tekstur titik halus */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#1e40af]/22 blur-[110px]" />
          <div className="absolute top-32 -right-24 w-[360px] h-[360px] rounded-full bg-[#ffb72b]/10 blur-[110px]" />
          <div className="absolute bottom-0 left-1/3 w-[520px] h-[280px] rounded-full bg-[#0ea5e9]/10 blur-[120px]" />
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12">
          {/* Bar Filter Kategori Kaca Buram */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#0c2155]/60 border border-white/12 backdrop-blur-md px-5 py-3 shadow-[0_14px_34px_-22px_rgba(2,8,28,0.85)]">
            <div
              role="tablist"
              aria-label={lang === 'en' ? 'Filter gallery by category' : 'Filter kategori galeri'}
              className="flex flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-2"
            >
              {CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveCategory(cat);
                      setLightbox(null);
                    }}
                    className={`relative py-1.5 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-[#ffd166] font-bold'
                        : 'text-blue-100/72 hover:text-white font-medium'
                    }`}
                  >
                    <span>{lang === 'en' ? CATEGORY_EN[cat] : cat}</span>
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#ff9408] to-[#ffd166]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="font-mono text-xs text-blue-100/75 tabular-nums shrink-0">
              {lang === 'en'
                ? `${filtered.length} ${filtered.length === 1 ? 'album' : 'albums'} · ${totalPhotoCount} photos`
                : `${filtered.length} kegiatan · ${totalPhotoCount} foto`}
            </p>
          </div>

          {/* Grid Ruang Pamer Fotografi */}
          {filtered.length === 0 ? (
            <div className="py-20 text-center space-y-3 rounded-3xl border border-white/10 bg-[#0b1f4f]/45 mt-8">
              <p className="text-base font-semibold text-white">
                {lang === 'en'
                  ? 'No photos in this category yet.'
                  : 'Belum ada foto pada kategori ini.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('Semua')}
                className="text-sm font-semibold text-[#ffd166] hover:underline cursor-pointer"
              >
                {lang === 'en' ? 'Show all photos' : 'Tampilkan semua foto'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 pt-8">
              {filtered.map((item, idx) => {
                const isLead = idx === 0 && activeCategory === 'Semua' && filtered.length >= 4;
                const album = getAlbumPhotos(item);
                const coverSrc = album[0] ?? item.foto;
                return (
                  <figure
                    key={item.id}
                    className={`group relative flex flex-col rounded-2xl overflow-hidden border border-white/12 hover:border-[#ffb72b]/55 bg-[#0c2052]/65 backdrop-blur-sm shadow-[0_20px_48px_-26px_rgba(2,8,28,0.92)] hover:shadow-[0_24px_56px_-24px_rgba(255,183,43,0.18)] transition-all duration-300 ${
                      isLead ? 'sm:col-span-2 lg:col-span-2' : ''
                    }`}
                  >
                    {isLead ? (
                      <div className="relative w-full h-full min-h-[280px] aspect-[16/9] overflow-hidden bg-[#061332]">
                        <button
                          type="button"
                          onClick={() => setLightbox({ albumIndex: idx, photoIndex: 0 })}
                          aria-label={tr(item.judul)}
                          className="absolute inset-0 w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd166]"
                        >
                          <ResilientImage
                            src={coverSrc}
                            alt={tr(item.judul)}
                            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                            fallbackTitle={item.judul}
                          />
                        </button>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040c24]/92 via-[#040c24]/38 to-transparent"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-4 right-4 w-9 h-9 rounded-full bg-[#061332]/72 border border-white/20 text-white/85 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-xs"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </span>
                        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col gap-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2.5">
                              <span className="font-bold uppercase tracking-[0.14em] text-[#ffd166]">
                                {lang === 'en' ? CATEGORY_EN[item.kategori] : item.kategori}
                              </span>
                              <span className="text-white/35" aria-hidden="true">·</span>
                              <span className="text-blue-100/80 tabular-nums">
                                {formatDateByLang(item.tanggal, lang)}
                              </span>
                            </div>
                            {album.length > 1 && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/12 border border-white/15 text-white text-xs font-semibold tabular-nums backdrop-blur-xs">
                                <Images className="w-3.5 h-3.5 text-[#ffd166]" aria-hidden="true" />
                                {album.length} {lang === 'en' ? 'photos' : 'foto'}
                              </span>
                            )}
                          </div>
                          <h2 className="font-display text-xl sm:text-2xl lg:text-[1.65rem] font-bold text-white leading-snug group-hover:text-[#ffd166] transition-colors">
                            {tr(item.judul)}
                          </h2>
                          {item.caption && (
                            <p className="text-sm text-blue-100/82 leading-relaxed line-clamp-2 max-w-2xl">
                              {tr(item.caption)}
                            </p>
                          )}
                        </figcaption>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setLightbox({ albumIndex: idx, photoIndex: 0 })}
                          className="relative w-full aspect-[4/3] overflow-hidden bg-[#061332] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd166]"
                        >
                          <ResilientImage
                            src={coverSrc}
                            alt={tr(item.judul)}
                            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.045]"
                            fallbackTitle={item.judul}
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050f29]/55 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#061332]/72 border border-white/20 text-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-xs"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </span>
                          {album.length > 1 && (
                            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#050f29]/80 border border-white/15 text-white text-xs font-semibold tabular-nums backdrop-blur-xs">
                              <Images className="w-3.5 h-3.5 text-[#ffd166]" aria-hidden="true" />
                              {album.length} {lang === 'en' ? 'photos' : 'foto'}
                            </span>
                          )}
                        </button>

                        <figcaption className="p-4 sm:p-5 flex-1 flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold uppercase tracking-[0.1em] text-[#ffd166]">
                              {lang === 'en' ? CATEGORY_EN[item.kategori] : item.kategori}
                            </span>
                            <span className="text-blue-200/70 tabular-nums">
                              {formatDateByLang(item.tanggal, lang)}
                            </span>
                          </div>
                          <h2 className="font-display text-base sm:text-lg font-bold text-white leading-snug group-hover:text-[#ffd166] transition-colors">
                            <button
                              type="button"
                              onClick={() => setLightbox({ albumIndex: idx, photoIndex: 0 })}
                              className="text-left cursor-pointer"
                            >
                              {tr(item.judul)}
                            </button>
                          </h2>
                          {item.caption && (
                            <p className="text-sm text-blue-100/75 leading-relaxed line-clamp-2 mt-0.5">
                              {tr(item.caption)}
                            </p>
                          )}
                        </figcaption>
                      </>
                    )}
                  </figure>
                );
              })}
            </div>
          )}

          {/* Petunjuk Navigasi Galeri */}
          {filtered.length > 0 && (
            <p className="mt-12 text-center text-xs text-blue-200/60 tracking-wide">
              {lang === 'en'
                ? 'Click any photograph to open fullscreen view · Use arrow keys or Esc to navigate.'
                : 'Klik foto mana pun untuk melihat tampilan penuh · Gunakan tombol panah keyboard atau Esc untuk berpindah foto.'}
            </p>
          )}
        </div>
      </section>

      {/* Lightbox Layar Penuh untuk Menjelajahi Seluruh Foto dalam Satu Kegiatan */}
      {activeAlbum && lightbox !== null && currentPhotoUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr(activeAlbum.judul)}
          className="fixed inset-0 z-50 bg-[#050c20]/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightbox(null)}
        >
          <div
            className="flex items-center justify-between text-white/90 max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-mono text-xs tabular-nums text-white/80">
              {String(lightbox.photoIndex + 1).padStart(2, '0')} /{' '}
              {String(activePhotos.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label={lang === 'en' ? 'Close photo viewer' : 'Tutup pratinjau foto'}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-3 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {activePhotos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightbox({
                    ...lightbox,
                    photoIndex: (lightbox.photoIndex - 1 + activePhotos.length) % activePhotos.length,
                  })
                }
                aria-label={lang === 'en' ? 'Previous photo in album' : 'Foto sebelumnya dalam kegiatan'}
                className="absolute left-0 sm:left-2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/45 hover:bg-black/75 border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
            )}

            <img
              src={currentPhotoUrl}
              alt={`${tr(activeAlbum.judul)} — ${lightbox.photoIndex + 1}`}
              className="max-h-[60vh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
            />

            {activePhotos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightbox({
                    ...lightbox,
                    photoIndex: (lightbox.photoIndex + 1) % activePhotos.length,
                  })
                }
                aria-label={lang === 'en' ? 'Next photo in album' : 'Foto berikutnya dalam kegiatan'}
                className="absolute right-0 sm:right-2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/45 hover:bg-black/75 border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            className="max-w-4xl w-full mx-auto text-center text-white space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#ffd166]">
                {lang === 'en' ? CATEGORY_EN[activeAlbum.kategori] : activeAlbum.kategori} ·{' '}
                {formatDateByLang(activeAlbum.tanggal, lang)}
              </p>
              <h3 className="font-display text-base sm:text-lg font-bold">
                {tr(activeAlbum.judul)}
              </h3>
              {activeAlbum.caption && (
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-2xl mx-auto">
                  {tr(activeAlbum.caption)}
                </p>
              )}
            </div>

            {/* Deretan thumbnail navigasi cepat saat satu kegiatan berisi lebih dari 1 foto */}
            {activePhotos.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
                {activePhotos.map((thumbUrl, thumbIdx) => {
                  const isActiveThumb = thumbIdx === lightbox.photoIndex;
                  return (
                    <button
                      key={`${thumbUrl}-${thumbIdx}`}
                      type="button"
                      onClick={() => setLightbox({ ...lightbox, photoIndex: thumbIdx })}
                      aria-label={
                        lang === 'en'
                          ? `Show photo ${thumbIdx + 1}`
                          : `Tampilkan foto ${thumbIdx + 1}`
                      }
                      className={`w-14 h-10 rounded-md overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        isActiveThumb
                          ? 'border-[#ffd166] opacity-100 scale-105'
                          : 'border-white/25 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={thumbUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
