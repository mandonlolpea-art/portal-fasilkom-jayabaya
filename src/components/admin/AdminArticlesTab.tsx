// # File tab Pengelola Artikel & Berita Admin: daftar, pencarian, filter status, tambah, ubah, dan hapus artikel
import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  Article,
  ArticleCategory,
  ArticleFormInput,
  ArticleStatus,
  ArticleType,
} from '../../types/faculty';
import { validateOptionalPhotoUrl } from '../../utils/adminFormValidation';
import {
  ARTICLE_CATEGORIES,
  filterArticles,
  formatTanggalIndonesia,
  getArticleType,
  validateArticleInput,
  type AppView,
  type FieldErrors,
} from '../../utils/articleStore';
import { deleteAdminArticle, saveAdminArticle } from '../../utils/portalApi';
import { ResilientImage } from '../ResilientImage';
import {
  AdminImageField,
  AdminSectionHeader,
  type DeleteModalState,
} from './AdminShared';

export function AdminArticlesTab({
  articles,
  canEdit,
  onNavigate,
  onSuccess,
  onError,
  onAskDelete,
}: {
  articles: Article[];
  canEdit: boolean;
  onNavigate: (view: AppView) => void;
  onSuccess: (msg: string) => Promise<void> | void;
  onError: (msg: string) => void;
  onAskDelete: (req: DeleteModalState) => void;
}) {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ArticleStatus | 'semua'>(
    'semua',
  );
  const [typeFilter, setTypeFilter] = useState<ArticleType | 'semua'>('semua');
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const [formInput, setFormInput] = useState<ArticleFormInput>({
    judul: '',
    tipe: 'artikel',
    kategori: 'Kegiatan',
    isi: '',
    foto: '',
    caption: '',
    penulis: 'Humas Fakultas Ilmu Komputer',
    status: 'terbit',
    tanggal: new Date().toISOString().slice(0, 10),
    ketuaPelaksana: '',
    tahunPkm: new Date().getFullYear(),
  });
  const [formErrors, setFormErrors] = useState<
    FieldErrors<'judul' | 'kategori' | 'tanggal' | 'status' | 'isi' | 'foto' | 'tahunPkm'>
  >({});

  const filtered = useMemo(
    () =>
      filterArticles(articles, {
        query: searchQuery,
        status: statusFilter,
        type: typeFilter,
      }),
    [articles, searchQuery, statusFilter, typeFilter],
  );

  const artikelCount = useMemo(
    () => articles.filter((a) => getArticleType(a) === 'artikel').length,
    [articles],
  );
  const beritaCount = useMemo(
    () => articles.filter((a) => getArticleType(a) === 'berita').length,
    [articles],
  );

  const openCreate = (defaultType: ArticleType = 'artikel') => {
    const today = new Date().toISOString().slice(0, 10);
    setEditingId(undefined);
    setFormErrors({});
    setFormInput({
      judul: '',
      tipe: defaultType,
      kategori: 'Kegiatan',
      isi: '',
      foto: '',
      caption: '',
      penulis: 'Humas Fakultas Ilmu Komputer',
      status: 'terbit',
      tanggal: today,
      ketuaPelaksana: '',
      tahunPkm: Number(today.slice(0, 4)),
    });
    setMode('form');
  };

  const openEdit = (article: Article) => {
    const fallbackYear = Number(article.tanggal.slice(0, 4)) || new Date().getFullYear();
    setEditingId(article.id);
    setFormErrors({});
    setFormInput({
      judul: article.judul,
      tipe: getArticleType(article),
      kategori: article.kategori,
      isi: article.isi,
      foto: article.foto,
      caption: article.caption ?? '',
      penulis: article.penulis,
      status: article.status,
      tanggal: article.tanggal,
      ketuaPelaksana: article.ketuaPelaksana ?? '',
      tahunPkm: article.tahunPkm ?? fallbackYear,
    });
    setMode('form');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors: FieldErrors<
      'judul' | 'kategori' | 'tanggal' | 'status' | 'isi' | 'foto' | 'tahunPkm'
    > = {
      ...validateArticleInput(formInput),
    };
    if (formInput.isi.trim().length > 0 && formInput.isi.trim().length < 30) {
      errors.isi = 'Isi artikel minimal 30 karakter.';
    }
    const fotoErr = validateOptionalPhotoUrl(formInput.foto);
    if (fotoErr) {
      errors.foto = fotoErr;
    } else if (
      formInput.kategori === 'Pengabdian' &&
      formInput.status === 'terbit' &&
      !formInput.foto.trim()
    ) {
      errors.foto =
        'Berita Pengabdian (PKM) yang diterbitkan wajib menyertakan foto dokumentasi.';
    }
    if (formInput.kategori === 'Pengabdian' && formInput.tahunPkm !== undefined) {
      const thn = Number(formInput.tahunPkm);
      if (!Number.isInteger(thn) || thn < 1995 || thn > 2035) {
        errors.tahunPkm = 'Tahun PKM harus di antara 1995 sampai 2035.';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      onError('Mohon periksa kembali kolom bertanda merah pada form artikel.');
      return;
    }
    setFormErrors({});
    setSaving(true);
    try {
      const payload: ArticleFormInput = {
        ...formInput,
        ketuaPelaksana:
          formInput.kategori === 'Pengabdian'
            ? formInput.ketuaPelaksana?.trim() || ''
            : undefined,
        tahunPkm:
          formInput.kategori === 'Pengabdian'
            ? Number(formInput.tahunPkm || formInput.tanggal.slice(0, 4))
            : undefined,
      };
      await saveAdminArticle(payload, editingId);
      const wasEditing = Boolean(editingId);
      const isSyncedPkm =
        payload.kategori === 'Pengabdian' && payload.status === 'terbit';
      setMode('list');
      await onSuccess(
        isSyncedPkm
          ? wasEditing
            ? 'Berita Pengabdian diperbarui dan disinkronkan ke Tab Pengabdian (Penelitian).'
            : 'Berita Pengabdian tayang dan otomatis masuk ke Tab Pengabdian (Penelitian) lengkap dengan fotonya.'
          : wasEditing
            ? 'Perubahan artikel berhasil disimpan ke database.'
            : 'Artikel baru berhasil disimpan ke database.',
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal menyimpan artikel.');
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'form') {
    return (
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-4xl space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0e224d]">
              {editingId
                ? 'Admin — Ubah Artikel & Berita'
                : 'Admin — Tulis Artikel & Berita Baru'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Lengkapi judul, isi berita, dan unggah foto dokumentasi jika tersedia.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMode('list')}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            &larr; Kembali ke daftar
          </button>
        </div>

        <div>
          <label
            htmlFor="artikel-judul"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Judul Artikel
          </label>
          <input
            id="artikel-judul"
            type="text"
            maxLength={200}
            value={formInput.judul}
            disabled={!canEdit}
            onChange={(e) =>
              setFormInput((p) => ({ ...p, judul: e.target.value }))
            }
            placeholder="Masukkan judul artikel"
            className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e56d9]/20 ${
              formErrors.judul
                ? 'border-red-500'
                : 'border-slate-300 focus:border-[#1e56d9]'
            }`}
          />
          {formErrors.judul && (
            <p className="text-xs text-red-600 mt-1">{formErrors.judul}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label
              htmlFor="artikel-tipe"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Jenis Konten
            </label>
            <select
              id="artikel-tipe"
              value={formInput.tipe ?? 'artikel'}
              disabled={!canEdit}
              onChange={(e) =>
                setFormInput((p) => ({
                  ...p,
                  tipe: e.target.value as ArticleType,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:border-[#1e56d9]"
            >
              <option value="artikel">Artikel (Tulisan / Fitur)</option>
              <option value="berita">Berita (Kabar Kampus)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="artikel-kategori"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Kategori
            </label>
            <select
              id="artikel-kategori"
              value={formInput.kategori}
              disabled={!canEdit}
              onChange={(e) => {
                const nextKategori = e.target.value as ArticleCategory;
                setFormInput((p) => ({
                  ...p,
                  kategori: nextKategori,
                  tahunPkm:
                    nextKategori === 'Pengabdian'
                      ? p.tahunPkm || Number(p.tanggal.slice(0, 4)) || new Date().getFullYear()
                      : p.tahunPkm,
                }));
              }}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:border-[#1e56d9]"
            >
              {ARTICLE_CATEGORIES.map((k) => (
                <option key={k} value={k}>
                  {k === 'Pengabdian' ? 'Pengabdian (PKM)' : k}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="artikel-tanggal"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Tanggal Publikasi
            </label>
            <input
              id="artikel-tanggal"
              type="date"
              value={formInput.tanggal}
              disabled={!canEdit}
              onChange={(e) => {
                const nextDate = e.target.value;
                const nextYear = Number(nextDate.slice(0, 4));
                setFormInput((p) => ({
                  ...p,
                  tanggal: nextDate,
                  tahunPkm:
                    p.kategori === 'Pengabdian' &&
                    Number.isInteger(nextYear) &&
                    nextYear >= 1995 &&
                    nextYear <= 2035
                      ? nextYear
                      : p.tahunPkm,
                }));
              }}
              className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 font-mono ${
                formErrors.tanggal
                  ? 'border-red-500'
                  : 'border-slate-300 focus:border-[#1e56d9]'
              }`}
            />
            {formErrors.tanggal && (
              <p className="text-xs text-red-600 mt-1">{formErrors.tanggal}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="artikel-status"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Status
            </label>
            <select
              id="artikel-status"
              value={formInput.status}
              disabled={!canEdit}
              onChange={(e) =>
                setFormInput((p) => ({
                  ...p,
                  status: e.target.value as ArticleStatus,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:border-[#1e56d9]"
            >
              <option value="terbit">Terbit (Tampil di website)</option>
              <option value="draf">Draf (Disimpan, tersembunyi)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="artikel-penulis"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Penulis
            </label>
            <input
              id="artikel-penulis"
              type="text"
              maxLength={120}
              value={formInput.penulis ?? ''}
              disabled={!canEdit}
              onChange={(e) =>
                setFormInput((p) => ({ ...p, penulis: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900"
            />
          </div>
        </div>

        {/* Kolom tambahan muncul otomatis khusus saat kategori Pengabdian (PKM) dipilih */}
        {formInput.kategori === 'Pengabdian' && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-800">
                Sinkronisasi Otomatis PKM → Penelitian &amp; Publikasi
              </p>
              <p className="text-xs text-amber-900/80 leading-relaxed">
                Jika status dipilih <strong>Terbit</strong>, berita beserta foto dokumentasinya akan
                otomatis masuk ke daftar <strong>Penelitian &amp; Publikasi &gt; Tab Pengabdian</strong>.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="artikel-ketua-pkm"
                  className="block text-xs font-semibold text-slate-800 mb-1.5"
                >
                  Nama Ketua Pelaksana PKM
                </label>
                <input
                  id="artikel-ketua-pkm"
                  type="text"
                  maxLength={180}
                  value={formInput.ketuaPelaksana ?? ''}
                  disabled={!canEdit}
                  onChange={(e) =>
                    setFormInput((p) => ({ ...p, ketuaPelaksana: e.target.value }))
                  }
                  placeholder="Contoh: Dr. Ratna Sari Dewi, M.T."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-amber-300 bg-white text-slate-900 focus:border-[#1e56d9]"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Jika dikosongkan, sistem otomatis memakai nama Penulis.
                </p>
              </div>
              <div>
                <label
                  htmlFor="artikel-tahun-pkm"
                  className="block text-xs font-semibold text-slate-800 mb-1.5"
                >
                  Tahun Pelaksanaan
                </label>
                <input
                  id="artikel-tahun-pkm"
                  type="number"
                  min={1995}
                  max={2035}
                  value={formInput.tahunPkm ?? ''}
                  disabled={!canEdit}
                  onChange={(e) =>
                    setFormInput((p) => ({
                      ...p,
                      tahunPkm: e.target.value ? Number(e.target.value) : undefined,
                    }))
                  }
                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 font-mono ${
                    formErrors.tahunPkm ? 'border-red-500' : 'border-amber-300 focus:border-[#1e56d9]'
                  }`}
                />
                {formErrors.tahunPkm && (
                  <p className="text-xs text-red-600 mt-1">{formErrors.tahunPkm}</p>
                )}
              </div>
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="artikel-caption"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Keterangan Foto (Opsional)
          </label>
          <input
            id="artikel-caption"
            type="text"
            maxLength={280}
            value={formInput.caption ?? ''}
            disabled={!canEdit}
            onChange={(e) =>
              setFormInput((p) => ({ ...p, caption: e.target.value }))
            }
            placeholder="Keterangan singkat gambar artikel"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900"
          />
        </div>

        <div>
          <label
            htmlFor="artikel-isi"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Isi Artikel (minimal 30 karakter; pisahkan paragraf dengan satu baris kosong)
          </label>
          <textarea
            id="artikel-isi"
            rows={8}
            value={formInput.isi}
            disabled={!canEdit}
            onChange={(e) =>
              setFormInput((p) => ({ ...p, isi: e.target.value }))
            }
            placeholder="Tulis isi artikel..."
            className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1e56d9]/20 ${
              formErrors.isi
                ? 'border-red-500'
                : 'border-slate-300 focus:border-[#1e56d9]'
            }`}
          />
          {formErrors.isi && (
            <p className="text-xs text-red-600 mt-1">{formErrors.isi}</p>
          )}
        </div>

        <AdminImageField
          id="artikel-foto-url"
          label={
            formInput.kategori === 'Pengabdian' && formInput.status === 'terbit'
              ? 'Foto Dokumentasi PKM (Wajib untuk status Terbit)'
              : 'Foto Artikel (Opsional)'
          }
          value={formInput.foto}
          disabled={!canEdit}
          error={formErrors.foto}
          onChange={(url) => {
            setFormInput((p) => ({ ...p, foto: url }));
            setFormErrors((prev) => ({ ...prev, foto: undefined }));
          }}
          onError={onError}
        />

        <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
          {canEdit && (
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {saving
                ? 'Menyimpan...'
                : editingId
                  ? 'Simpan Perubahan'
                  : 'Simpan Artikel'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode('list')}
            className="px-4 py-2.5 text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
          >
            Batal
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-300/80 shadow-xs rounded-xl p-6 space-y-5">
        <AdminSectionHeader
          title="Admin — Artikel & Berita Fakultas"
          description="Kelola tulisan artikel dan kabar berita kampus secara terpisah agar rapi di portal publik."
          badgeText={`${artikelCount} artikel · ${beritaCount} berita`}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Cari judul artikel atau berita di admin"
              placeholder="Cari judul artikel/berita..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:border-[#1e56d9]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {(['semua', 'artikel', 'berita'] as const).map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setTypeFilter(tp)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    typeFilter === tp
                      ? 'bg-white text-[#0e224d] font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tp === 'semua'
                    ? 'Semua Jenis'
                    : tp === 'artikel'
                      ? `Artikel (${artikelCount})`
                      : `Berita (${beritaCount})`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {(['semua', 'terbit', 'draf'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-[#0e224d] font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st === 'semua' ? 'Semua' : st === 'terbit' ? 'Terbit' : 'Draf'}
                </button>
              ))}
            </div>

            {canEdit && (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openCreate('artikel')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0e224d] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Tambah Artikel</span>
                </button>
                <button
                  type="button"
                  onClick={() => openCreate('berita')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Tambah Berita</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Foto</th>
                <th className="py-3 px-4">Judul</th>
                <th className="py-3 px-4">Jenis</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-slate-500">
                    Tidak ada artikel atau berita yang cocok dengan filter ini.
                  </td>
                </tr>
              ) : (
                filtered.map((article) => {
                  const isNews = getArticleType(article) === 'berita';
                  return (
                  <tr key={article.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="w-14 h-10 rounded overflow-hidden bg-slate-100 border border-slate-200">
                        <ResilientImage
                          src={article.foto}
                          alt={article.judul}
                          className="w-full h-full object-cover"
                          fallbackTitle="Tanpa foto"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 max-w-xs">
                      <span className="line-clamp-1">{article.judul}</span>
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded font-semibold ${
                          isNews
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-blue-50 text-[#0e296b] border border-blue-200'
                        }`}
                      >
                        {isNews ? 'Berita' : 'Artikel'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      <span>{article.kategori}</span>
                      {article.kategori === 'Pengabdian' && article.status === 'terbit' && (
                        <span className="ml-1.5 inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                          PKM
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {formatTanggalIndonesia(article.tanggal)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium ${
                          article.status === 'terbit'
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {article.status === 'terbit' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {article.status === 'terbit' ? 'Terbit' : 'Draf'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {article.status === 'terbit' && (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({
                                name: 'article-detail',
                                slug: article.slug,
                              })
                            }
                            aria-label={`Lihat '${article.judul}'`}
                            className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-[#1e56d9] hover:bg-slate-100 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(article)}
                          aria-label={`Ubah '${article.judul}'`}
                          className="p-1.5 rounded border border-slate-200 text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() =>
                              onAskDelete({
                                title: 'Hapus artikel ini?',
                                description: `Artikel "${article.judul}" akan dihapus permanen dari database dan portal publik.`,
                                onConfirm: async () => {
                                  await deleteAdminArticle(article.id);
                                  await onSuccess(
                                    `Artikel "${article.judul}" berhasil dihapus.`,
                                  );
                                },
                              })
                            }
                            aria-label={`Hapus '${article.judul}'`}
                            className="p-1.5 rounded border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
