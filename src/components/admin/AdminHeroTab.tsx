// # File tab Pengelola Hero Beranda Admin: atur tampilan slide utama, foto hero, sorotan berita, kalender, dan slide kustom
import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Pencil, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import type {
  Article,
  FacultySettingsPayload,
  HeroConfig,
  HeroCtaTargetView,
  HeroCustomSlide,
} from '../../types/faculty';
import { DEFAULT_HERO_CONFIG_FALLBACK } from '../../utils/serverValidation';
import { saveAdminSettings } from '../../utils/portalApi';
import { ResilientImage } from '../ResilientImage';
import {
  AdminImageField,
  AdminSectionHeader,
  type DeleteModalState,
} from './AdminShared';

const HERO_CTA_TARGETS: { value: HeroCtaTargetView; label: string }[] = [
  { value: 'profil', label: 'Halaman Profil Fakultas' },
  { value: 'sistem-informasi', label: 'Program Studi S1 Sistem Informasi' },
  { value: 'kalender-akademik', label: 'Kalender Akademik' },
  { value: 'articles', label: 'Semua Artikel & Berita' },
  { value: 'article-detail', label: 'Artikel / Berita Tertentu' },
  { value: 'penelitian', label: 'Penelitian & Publikasi' },
  { value: 'galeri', label: 'Galeri Kampus' },
  { value: 'beasiswa', label: 'Beasiswa & Pembiayaan' },
  { value: 'layanan', label: 'Layanan Digital Kampus' },
  { value: 'dosen', label: 'Direktori Dosen' },
  { value: 'alumni', label: 'Kisah Alumni (Beranda)' },
];

export function AdminHeroTab({
  settings,
  articles,
  canEdit,
  onSuccess,
  onError,
  onAskDelete,
}: {
  settings: FacultySettingsPayload;
  articles: Article[];
  canEdit: boolean;
  onSuccess: (msg: string) => Promise<void> | void;
  onError: (msg: string) => void;
  onAskDelete: (req: DeleteModalState) => void;
}) {
  const [heroConfig, setHeroConfig] = useState<HeroConfig>(
    settings.heroConfig ?? { ...DEFAULT_HERO_CONFIG_FALLBACK },
  );
  const [savingHero, setSavingHero] = useState(false);

  // State form tambah / ubah slide kustom
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [slideForm, setSlideForm] = useState<Omit<HeroCustomSlide, 'id'>>({
    eyebrow: '',
    title: '',
    subtitle: '',
    image: '',
    ctaLabel: 'Selengkapnya',
    ctaTargetView: 'profil',
    ctaTargetSlug: '',
    active: true,
  });

  useEffect(() => {
    setHeroConfig(settings.heroConfig ?? { ...DEFAULT_HERO_CONFIG_FALLBACK });
  }, [settings.heroConfig]);

  const validArticleIdSet = new Set(articles.map((a) => a.id));
  const activeSelectedArticleIds = heroConfig.selectedArticleIds.filter((id) =>
    validArticleIdSet.has(id),
  );

  const persistHeroConfig = async (
    nextConfig: HeroConfig,
    successMessage: string,
  ): Promise<boolean> => {
    setSavingHero(true);
    try {
      const cleanConfig: HeroConfig = {
        ...nextConfig,
        selectedArticleIds: nextConfig.selectedArticleIds.filter((id) =>
          validArticleIdSet.has(id),
        ),
      };
      await saveAdminSettings({
        ...settings,
        heroConfig: cleanConfig,
      });
      setHeroConfig(cleanConfig);
      await onSuccess(successMessage);
      return true;
    } catch (err) {
      onError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan pengaturan Hero Beranda.',
      );
      return false;
    } finally {
      setSavingHero(false);
    }
  };

  const handleSaveMainConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (!heroConfig.overviewTitle.trim()) {
      onError('Judul utama Hero Beranda wajib diisi.');
      return;
    }
    await persistHeroConfig(
      heroConfig,
      'Pengaturan Hero Beranda berhasil disimpan.',
    );
  };

  const toggleArticleHighlight = (articleId: string) => {
    setHeroConfig((prev) => {
      const exists = prev.selectedArticleIds.includes(articleId);
      const nextIds = exists
        ? prev.selectedArticleIds.filter((id) => id !== articleId)
        : [...prev.selectedArticleIds, articleId];
      return { ...prev, selectedArticleIds: nextIds };
    });
  };

  const resetSlideForm = () => {
    setEditingSlideId(null);
    setSlideForm({
      eyebrow: '',
      title: '',
      subtitle: '',
      image: '',
      ctaLabel: 'Selengkapnya',
      ctaTargetView: 'profil',
      ctaTargetSlug: '',
      active: true,
    });
  };

  const handleSaveCustomSlide = async (e: FormEvent) => {
    e.preventDefault();
    if (slideForm.title.trim().length < 3) {
      onError('Judul slide tambahan minimal 3 karakter.');
      return;
    }
    if (slideForm.ctaTargetView === 'article-detail' && !slideForm.ctaTargetSlug) {
      onError('Pilih artikel tujuan untuk tombol slide kustom.');
      return;
    }

    const nextSlide: HeroCustomSlide = {
      id: editingSlideId ?? `slide-${Date.now()}`,
      eyebrow: slideForm.eyebrow.trim() || 'Sorotan FIK Unjaya',
      title: slideForm.title.trim(),
      subtitle: slideForm.subtitle.trim(),
      image: slideForm.image.trim(),
      ctaLabel: slideForm.ctaLabel.trim() || 'Selengkapnya',
      ctaTargetView: slideForm.ctaTargetView,
      ctaTargetSlug:
        slideForm.ctaTargetView === 'article-detail'
          ? slideForm.ctaTargetSlug
          : undefined,
      active: slideForm.active,
    };

    const nextCustomSlides = editingSlideId
      ? heroConfig.customSlides.map((s) => (s.id === editingSlideId ? nextSlide : s))
      : [...heroConfig.customSlides, nextSlide];

    const nextConfig: HeroConfig = {
      ...heroConfig,
      customSlides: nextCustomSlides,
    };
    const wasEditing = Boolean(editingSlideId);
    const saved = await persistHeroConfig(
      nextConfig,
      wasEditing
        ? 'Slide tambahan Hero berhasil diperbarui.'
        : 'Slide tambahan Hero berhasil ditambahkan.',
    );
    if (saved) {
      resetSlideForm();
    }
  };

  const handleToggleSlideActive = async (slideId: string) => {
    const nextConfig: HeroConfig = {
      ...heroConfig,
      customSlides: heroConfig.customSlides.map((s) =>
        s.id === slideId ? { ...s, active: !s.active } : s,
      ),
    };
    await persistHeroConfig(
      nextConfig,
      'Status tampil slide tambahan berhasil diubah.',
    );
  };

  const sortedArticles = [...articles].sort((a, b) =>
    b.tanggal.localeCompare(a.tanggal),
  );

  return (
    <div className="space-y-6">
      {/* Pemandu Bagian Halaman */}
      <div className="bg-[#0e224d] text-white rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#f3c64f]">
            Pengaturan Tampilan Awal Website
          </p>
          <p className="text-sm font-bold mt-0.5">
            Atur isi, foto latar, sorotan berita, serta slide tambahan di bagian paling atas Beranda.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            disabled={savingHero}
            onClick={() =>
              void persistHeroConfig(
                heroConfig,
                'Seluruh pengaturan Hero Beranda berhasil disimpan.',
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0e224d] bg-[#f3c64f] hover:bg-[#fbbf24] disabled:opacity-60 rounded-lg cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{savingHero ? 'Menyimpan...' : 'Simpan Pengaturan Hero'}</span>
          </button>
        )}
      </div>

      {/* BAGIAN 1: SLIDE UTAMA BERANDA */}
      <form onSubmit={handleSaveMainConfig} noValidate className="space-y-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <AdminSectionHeader
            title="Bagian 1 — Slide Utama Beranda (Identitas Fakultas)"
            description="Ubah teks utama, unggah foto kampus baru, atau hapus foto latar jika ingin tampilan warna biru polos."
            badgeText="Bagian 1 dari 3"
          />

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={heroConfig.showOverviewSlide}
                disabled={!canEdit}
                onChange={(e) =>
                  setHeroConfig((p) => ({
                    ...p,
                    showOverviewSlide: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded border-slate-300 text-[#0e224d]"
              />
              <span>Tampilkan Slide Utama Fakultas di Hero Beranda</span>
            </label>

            {canEdit &&
              heroConfig.overviewImage !== DEFAULT_HERO_CONFIG_FALLBACK.overviewImage && (
                <button
                  type="button"
                  onClick={() =>
                    setHeroConfig((p) => ({
                      ...p,
                      overviewImage: DEFAULT_HERO_CONFIG_FALLBACK.overviewImage,
                    }))
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e56d9] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Gunakan Foto Gedung Bawaan</span>
                </button>
              )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="hero-eyebrow"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Keterangan Lokasi / Subjudul Kecil
              </label>
              <input
                id="hero-eyebrow"
                type="text"
                value={heroConfig.overviewEyebrow}
                disabled={!canEdit}
                onChange={(e) =>
                  setHeroConfig((p) => ({
                    ...p,
                    overviewEyebrow: e.target.value,
                  }))
                }
                placeholder="Program Sarjana (S1) Sistem Informasi · Kampus Pulomas"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label
                htmlFor="hero-title"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Judul Utama Hero
              </label>
              <input
                id="hero-title"
                type="text"
                value={heroConfig.overviewTitle}
                disabled={!canEdit}
                onChange={(e) =>
                  setHeroConfig((p) => ({
                    ...p,
                    overviewTitle: e.target.value,
                  }))
                }
                placeholder="Fakultas Ilmu Komputer"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="hero-desc"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Deskripsi Singkat Hero
              </label>
              <textarea
                id="hero-desc"
                rows={2}
                value={heroConfig.overviewDescription}
                disabled={!canEdit}
                onChange={(e) =>
                  setHeroConfig((p) => ({
                    ...p,
                    overviewDescription: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <AdminImageField
            id="hero-overview-image"
            label="Foto Latar Utama Hero (Klik 'Hapus Foto' jika ingin menghapus foto latar)"
            value={heroConfig.overviewImage}
            disabled={!canEdit}
            onChange={(url) =>
              setHeroConfig((p) => ({ ...p, overviewImage: url }))
            }
            onError={onError}
          />
        </section>

        {/* BAGIAN 2: SOROTAN ARTIKEL & SLIDE KALENDER OTOMATIS */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <AdminSectionHeader
            title="Bagian 2 — Sorotan Artikel & Slide Kalender"
            description="Pilih berita mana saja yang ingin ditampilkan di Hero Beranda, atau nonaktifkan jika tidak ingin tampil."
            badgeText="Bagian 2 dari 3"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={heroConfig.showNewsSlides}
                disabled={!canEdit}
                onChange={(e) =>
                  setHeroConfig((p) => ({
                    ...p,
                    showNewsSlides: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded border-slate-300 text-[#0e224d]"
              />
              <span>Tampilkan Slide Sorotan Berita / Artikel</span>
            </label>

            <label className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={heroConfig.showCalendarSlide}
                disabled={!canEdit}
                onChange={(e) =>
                  setHeroConfig((p) => ({
                    ...p,
                    showCalendarSlide: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded border-slate-300 text-[#0e224d]"
              />
              <span>Tampilkan Slide Info Kalender Akademik</span>
            </label>
          </div>

          {heroConfig.showNewsSlides && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Pilih Artikel untuk Ditampilkan di Hero Beranda
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Jika tidak ada yang dicentang, sistem otomatis menampilkan 2 berita terbit terbaru.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs px-2.5 py-1 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {activeSelectedArticleIds.length} dipilih
                  </span>
                  {canEdit && activeSelectedArticleIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setHeroConfig((p) => ({ ...p, selectedArticleIds: [] }))
                      }
                      className="text-xs font-semibold text-[#1e56d9] hover:underline cursor-pointer"
                    >
                      Reset Otomatis
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/40">
                {sortedArticles.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 text-center">
                    Belum ada artikel tersedia.
                  </p>
                ) : (
                  sortedArticles.map((art) => {
                    const checked = heroConfig.selectedArticleIds.includes(art.id);
                    return (
                      <label
                        key={art.id}
                        className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs cursor-pointer transition-colors ${
                          checked ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={!canEdit}
                            onChange={() => toggleArticleHighlight(art.id)}
                            className="w-4 h-4 rounded border-slate-300 text-[#0e224d] shrink-0"
                          />
                          <span className="font-semibold text-slate-900 truncate">
                            {art.judul}
                          </span>
                        </span>
                        <span className="flex items-center gap-2 shrink-0 text-[11px] text-slate-500">
                          <span>{art.kategori}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded font-semibold ${
                              art.status === 'terbit'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {art.status === 'terbit' ? 'Terbit' : 'Draf'}
                          </span>
                        </span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {canEdit && (
            <div className="pt-2 border-t border-slate-200 flex justify-end">
              <button
                type="submit"
                disabled={savingHero}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {savingHero
                    ? 'Menyimpan...'
                    : 'Simpan Pengaturan Bagian 1 & 2'}
                </span>
              </button>
            </div>
          )}
        </section>
      </form>

      {/* BAGIAN 3: SLIDE KUSTOM TAMBAHAN KHUSUS HERO BERANDA */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <AdminSectionHeader
          title="Bagian 3 — Slide Kustom Tambahan (Banner Khusus Beranda)"
          description="Buat slide promosi, pengumuman penerimaan mahasiswa baru, atau agenda khusus di Hero Beranda."
          badgeText={`${heroConfig.customSlides.length} slide kustom`}
        />

        {canEdit && (
          <form
            onSubmit={handleSaveCustomSlide}
            noValidate
            className="space-y-4 p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200"
          >
            {editingSlideId && (
              <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-[#0e224d]">
                Sedang mengubah slide kustom: <strong>{slideForm.title}</strong>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-4">
                <label
                  htmlFor="hero-slide-eyebrow"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Label Kecil / Tab Hero
                </label>
                <input
                  id="hero-slide-eyebrow"
                  type="text"
                  value={slideForm.eyebrow}
                  onChange={(e) =>
                    setSlideForm((p) => ({ ...p, eyebrow: e.target.value }))
                  }
                  placeholder="Contoh: Info PMB 2027"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div className="md:col-span-8">
                <label
                  htmlFor="hero-slide-title"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Judul Utama Slide Tambahan (min. 3 karakter)
                </label>
                <input
                  id="hero-slide-title"
                  type="text"
                  value={slideForm.title}
                  onChange={(e) =>
                    setSlideForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="Pendaftaran Mahasiswa Baru Jalur Beasiswa Dibuka"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div className="md:col-span-12">
                <label
                  htmlFor="hero-slide-subtitle"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Ringkasan Teks Slide
                </label>
                <textarea
                  id="hero-slide-subtitle"
                  rows={2}
                  value={slideForm.subtitle}
                  onChange={(e) =>
                    setSlideForm((p) => ({ ...p, subtitle: e.target.value }))
                  }
                  placeholder="Penjelasan singkat yang tampil di tengah Hero Beranda..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="hero-slide-cta"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Teks Tombol Utama
                </label>
                <input
                  id="hero-slide-cta"
                  type="text"
                  value={slideForm.ctaLabel}
                  onChange={(e) =>
                    setSlideForm((p) => ({ ...p, ctaLabel: e.target.value }))
                  }
                  placeholder="Selengkapnya"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="hero-slide-target"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Tujuan Saat Tombol Diklik
                </label>
                <select
                  id="hero-slide-target"
                  value={slideForm.ctaTargetView}
                  onChange={(e) =>
                    setSlideForm((p) => ({
                      ...p,
                      ctaTargetView: e.target.value as HeroCtaTargetView,
                      ctaTargetSlug:
                        e.target.value === 'article-detail'
                          ? p.ctaTargetSlug || sortedArticles[0]?.slug || ''
                          : undefined,
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  {HERO_CTA_TARGETS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4 flex items-end pb-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slideForm.active}
                    onChange={(e) =>
                      setSlideForm((p) => ({ ...p, active: e.target.checked }))
                    }
                    className="w-4 h-4 rounded border-slate-300 text-[#0e224d]"
                  />
                  <span>Aktifkan slide ini sekarang</span>
                </label>
              </div>

              {slideForm.ctaTargetView === 'article-detail' && (
                <div className="md:col-span-12">
                  <label
                    htmlFor="hero-slide-article"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Pilih Artikel Tujuan
                  </label>
                  <select
                    id="hero-slide-article"
                    value={slideForm.ctaTargetSlug ?? ''}
                    onChange={(e) =>
                      setSlideForm((p) => ({
                        ...p,
                        ctaTargetSlug: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="">-- Pilih Artikel --</option>
                    {sortedArticles.map((art) => (
                      <option key={art.id} value={art.slug}>
                        {art.judul} {art.status === 'draf' ? '(Draf)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <AdminImageField
              id="hero-slide-image"
              label="Foto Latar Slide Tambahan (Opsional)"
              value={slideForm.image}
              onChange={(url) => setSlideForm((p) => ({ ...p, image: url }))}
              onError={onError}
            />

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={savingHero}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {savingHero
                    ? 'Menyimpan...'
                    : editingSlideId
                      ? 'Perbarui Slide Kustom'
                      : 'Tambah Slide Kustom'}
                </span>
              </button>
              {editingSlideId && (
                <button
                  type="button"
                  onClick={resetSlideForm}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg bg-white cursor-pointer"
                >
                  Batal Ubah
                </button>
              )}
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-200 pt-1">
          {heroConfig.customSlides.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              Belum ada slide kustom tambahan. Gunakan formulir di atas bila ingin menambahkan banner khusus di Hero Beranda.
            </p>
          ) : (
            heroConfig.customSlides.map((slide) => (
              <div
                key={slide.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-20 h-14 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                    <ResilientImage
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover"
                      fallbackTitle="Tanpa foto"
                    />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[#1e56d9]">
                        {slide.eyebrow}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                          slide.active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {slide.active ? 'Aktif' : 'Disembunyikan'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      {slide.title}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-1">
                      {slide.subtitle || `Tombol: ${slide.ctaLabel}`}
                    </p>
                  </div>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={savingHero}
                      onClick={() => void handleToggleSlideActive(slide.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {slide.active ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Sembunyikan</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Tampilkan</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSlideId(slide.id);
                        setSlideForm({
                          eyebrow: slide.eyebrow,
                          title: slide.title,
                          subtitle: slide.subtitle,
                          image: slide.image,
                          ctaLabel: slide.ctaLabel,
                          ctaTargetView: slide.ctaTargetView,
                          ctaTargetSlug: slide.ctaTargetSlug ?? '',
                          active: slide.active,
                        });
                      }}
                      aria-label={`Ubah slide '${slide.title}'`}
                      className="p-1.5 rounded border border-slate-200 text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskDelete({
                          title: 'Hapus slide kustom Hero ini?',
                          description: `Slide "${slide.title}" akan dihapus dari daftar Hero Beranda.`,
                          onConfirm: async () => {
                            const nextConfig: HeroConfig = {
                              ...heroConfig,
                              customSlides: heroConfig.customSlides.filter(
                                (s) => s.id !== slide.id,
                              ),
                            };
                            const saved = await persistHeroConfig(
                              nextConfig,
                              'Slide kustom Hero berhasil dihapus.',
                            );
                            if (saved && editingSlideId === slide.id) {
                              resetSlideForm();
                            }
                          },
                        })
                      }
                      aria-label={`Hapus slide '${slide.title}'`}
                      className="p-1.5 rounded border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
