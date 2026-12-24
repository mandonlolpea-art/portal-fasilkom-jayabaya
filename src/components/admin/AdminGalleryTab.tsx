// # Tab Admin CMS: Kelola Galeri Kampus (Unggah foto, judul, kategori, tanggal, keterangan, edit, dan hapus)
import { useState } from 'react';
import { Images, Pencil, Plus, Trash2 } from 'lucide-react';
import type { GalleryCategory, GalleryItem } from '../../types/faculty';
import { validateGalleryForm } from '../../utils/adminFormValidation';
import {
  deleteAdminGalleryItem,
  saveAdminGalleryItem,
} from '../../utils/portalApi';
import { ResilientImage } from '../ResilientImage';
import { AdminMultiImageField } from './AdminShared';

interface AdminGalleryTabProps {
  galleryItems: GalleryItem[];
  canManage: boolean;
  onRefresh: () => Promise<void>;
  onToast: (message: string, tone?: 'success' | 'error') => void;
}

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Akademik',
  'Kegiatan',
  'Fasilitas',
  'Prestasi',
  'Kemahasiswaan',
];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function AdminGalleryTab({
  galleryItems,
  canManage,
  onRefresh,
  onToast,
}: AdminGalleryTabProps) {
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState<GalleryCategory>('Kegiatan');
  const [tanggal, setTanggal] = useState(todayIso());
  const [fotoList, setFotoList] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<GalleryItem | null>(null);

  const resetForm = () => {
    setEditingId(undefined);
    setJudul('');
    setKategori('Kegiatan');
    setTanggal(todayIso());
    setFotoList([]);
    setCaption('');
    setErrors({});
  };

  const handleEdit = (item: GalleryItem) => {
    const album =
      item.fotos && item.fotos.length > 0
        ? item.fotos
        : item.foto
          ? [item.foto]
          : [];
    setEditingId(item.id);
    setJudul(item.judul);
    setKategori(item.kategori);
    setTanggal(item.tanggal);
    setFotoList(album);
    setCaption(item.caption);
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    const found = validateGalleryForm({ judul, tanggal, fotos: fotoList });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      await saveAdminGalleryItem(
        {
          judul: judul.trim(),
          kategori,
          tanggal: tanggal.trim(),
          foto: fotoList[0] ?? '',
          fotos: fotoList,
          caption: caption.trim(),
        },
        editingId,
      );
      await onRefresh();
      onToast(
        editingId
          ? 'Album galeri berhasil diperbarui.'
          : 'Album kegiatan baru berhasil ditambahkan ke galeri.',
      );
      resetForm();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Gagal menyimpan album galeri.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteItem || !canManage || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteAdminGalleryItem(confirmDeleteItem.id);
      await onRefresh();
      onToast('Foto galeri berhasil dihapus.');
      if (editingId === confirmDeleteItem.id) resetForm();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Gagal menghapus foto galeri.', 'error');
    } finally {
      setIsDeleting(false);
      setConfirmDeleteItem(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-xl border border-slate-300/80 shadow-[0_10px_24px_-18px_rgba(11,31,80,0.22)] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 -mx-6 -mt-6 px-6 py-4 bg-gradient-to-r from-[#0b1e49] to-[#122f6e] border-b border-white/10 rounded-t-xl">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
              Admin — Galeri Kampus
            </h2>
            <p className="text-xs text-blue-100/82 mt-0.5 leading-relaxed">
              Satu kegiatan bisa memuat banyak foto sekaligus (maks. 20 foto) untuk ditampilkan sebagai album di halaman /galeri.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#f5c451] bg-white/10 border border-white/15 px-2.5 py-1 rounded-md tabular-nums shrink-0">
            {galleryItems.length} album
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1 space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Judul Foto
              </label>
              <input
                type="text"
                value={judul}
                disabled={!canManage}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Wisuda Sarjana Ke-42"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
              />
              {errors.judul && <p className="text-xs text-red-600">{errors.judul}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Kategori
              </label>
              <select
                value={kategori}
                disabled={!canManage}
                onChange={(e) => setKategori(e.target.value as GalleryCategory)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
              >
                {GALLERY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Tanggal Kegiatan
              </label>
              <input
                type="date"
                value={tanggal}
                disabled={!canManage}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
              />
              {errors.tanggal && <p className="text-xs text-red-600">{errors.tanggal}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Keterangan Singkat (Opsional)
            </label>
            <textarea
              rows={2}
              value={caption}
              disabled={!canManage}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Tuliskan penjelasan singkat mengenai foto tersebut..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
            />
          </div>

          <div className="space-y-1">
            <AdminMultiImageField
              id="galeri-foto-input"
              label="Foto Dokumentasi Kegiatan (Wajib minimal 1 foto)"
              values={fotoList}
              error={errors.foto}
              onChange={(nextUrls) => {
                setFotoList(nextUrls);
                setErrors((prev) => ({ ...prev, foto: undefined }));
              }}
              onError={(msg) => onToast(msg, 'error')}
              disabled={!canManage}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            {canManage && (
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#1346c9] hover:bg-[#0e36a0] disabled:opacity-60 rounded-lg cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isSaving
                    ? 'Menyimpan...'
                    : editingId
                      ? 'Simpan Perubahan Foto'
                      : 'Tambah ke Galeri'}
                </span>
              </button>
            )}
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Batal Edit
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Daftar Foto Galeri Tersimpan */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h3 className="font-display text-base font-bold text-slate-900 mb-4">
          Daftar Foto Galeri
        </h3>
        {galleryItems.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            Belum ada foto galeri tersimpan.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {galleryItems.map((item) => {
              const totalPhotos =
                item.fotos && item.fotos.length > 0 ? item.fotos.length : item.foto ? 1 : 0;
              return (
              <div
                key={item.id}
                className="border border-slate-200 rounded-xl overflow-hidden flex flex-col bg-slate-50/40"
              >
                <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                  <ResilientImage
                    src={item.foto}
                    alt={item.judul}
                    className="w-full h-full object-cover"
                    fallbackTitle={item.judul}
                  />
                  {totalPhotos > 1 && (
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/75 text-white text-[11px] font-semibold tabular-nums">
                      <Images className="w-3 h-3" aria-hidden="true" />
                      {totalPhotos} foto
                    </span>
                  )}
                </div>
                <div className="p-3.5 flex-1 flex flex-col gap-1.5">
                  <p className="text-[11px] font-semibold text-[#1346c9] tabular-nums">
                    {item.kategori} · {item.tanggal}
                  </p>
                  <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                    {item.judul}
                  </p>
                  {item.caption && (
                    <p className="text-xs text-slate-600 line-clamp-2">{item.caption}</p>
                  )}
                  {canManage && (
                    <div className="mt-auto pt-3 flex items-center justify-end gap-1.5 border-t border-slate-200/80">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        aria-label={`Edit ${item.judul}`}
                        className="p-1.5 rounded-lg border border-blue-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteItem(item)}
                        aria-label={`Hapus ${item.judul}`}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Hapus (Tanpa window.confirm) */}
      {confirmDeleteItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h4 className="font-display text-lg font-bold text-slate-900">
              Hapus Foto Galeri?
            </h4>
            <p className="text-sm text-slate-600">
              Foto <strong>{confirmDeleteItem.judul}</strong> akan dihapus permanen dari galeri kampus.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmDeleteItem(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
