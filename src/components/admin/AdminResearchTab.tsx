// # Tab Admin CMS: Kelola Penelitian & Publikasi Ilmiah Dosen (halaman /penelitian)
import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { ResearchItem, ResearchType } from '../../types/faculty';
import { validateResearchForm } from '../../utils/adminFormValidation';
import {
  deleteAdminResearchItem,
  saveAdminResearchItem,
} from '../../utils/portalApi';
import { ResilientImage } from '../ResilientImage';
import { AdminImageField } from './AdminShared';

interface AdminResearchTabProps {
  researchItems: ResearchItem[];
  canManage: boolean;
  onRefresh: () => Promise<void>;
  onToast: (message: string, tone?: 'success' | 'error') => void;
}

const RESEARCH_TYPES: ResearchType[] = [
  'Jurnal Ilmiah',
  'Prosiding',
  'Buku',
  'HKI',
  'Pengabdian',
];

function normalizeJenisLabel(jenis: ResearchType): ResearchType {
  if (jenis === 'Jurnal Nasional' || jenis === 'Jurnal Internasional') {
    return 'Jurnal Ilmiah';
  }
  return jenis;
}

export function AdminResearchTab({
  researchItems,
  canManage,
  onRefresh,
  onToast,
}: AdminResearchTabProps) {
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [judul, setJudul] = useState('');
  const [penulis, setPenulis] = useState('');
  const [tahun, setTahun] = useState(String(new Date().getFullYear()));
  const [jenis, setJenis] = useState<ResearchType>('Jurnal Ilmiah');
  const [publikasi, setPublikasi] = useState('');
  const [tautan, setTautan] = useState('');
  const [abstrak, setAbstrak] = useState('');
  const [foto, setFoto] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<ResearchItem | null>(null);

  const resetForm = () => {
    setEditingId(undefined);
    setJudul('');
    setPenulis('');
    setTahun(String(new Date().getFullYear()));
    setJenis('Jurnal Ilmiah');
    setPublikasi('');
    setTautan('');
    setAbstrak('');
    setFoto('');
    setErrors({});
  };

  const handleEdit = (item: ResearchItem) => {
    setEditingId(item.id);
    setJudul(item.judul);
    setPenulis(item.penulis);
    setTahun(String(item.tahun));
    setJenis(normalizeJenisLabel(item.jenis));
    setPublikasi(item.publikasi);
    setTautan(item.tautan);
    setAbstrak(item.abstrak);
    setFoto(item.foto ?? '');
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    const found = validateResearchForm({ judul, penulis, tahun, jenis, publikasi, tautan, foto });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      await saveAdminResearchItem(
        {
          judul: judul.trim(),
          penulis: penulis.trim(),
          tahun: Number(tahun),
          jenis,
          publikasi: publikasi.trim(),
          tautan: tautan.trim(),
          abstrak: abstrak.trim(),
          foto: foto.trim(),
        },
        editingId,
      );
      await onRefresh();
      onToast(
        editingId
          ? 'Data penelitian berhasil diperbarui.'
          : 'Data penelitian baru berhasil ditambahkan.',
      );
      resetForm();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Gagal menyimpan data penelitian.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteItem || !canManage || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteAdminResearchItem(confirmDeleteItem.id);
      await onRefresh();
      onToast('Data penelitian berhasil dihapus.');
      if (editingId === confirmDeleteItem.id) resetForm();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Gagal menghapus data penelitian.', 'error');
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
              Admin — Penelitian &amp; Publikasi Ilmiah
            </h2>
            <p className="text-xs text-blue-100/82 mt-0.5 leading-relaxed">
              Catat jurnal, prosiding, buku ajar, HKI, dan pengabdian dosen untuk ditampilkan di halaman /penelitian.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#f5c451] bg-white/10 border border-white/15 px-2.5 py-1 rounded-md tabular-nums shrink-0">
            {researchItems.length} publikasi
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Judul Penelitian / Publikasi
              </label>
              <input
                type="text"
                value={judul}
                disabled={!canManage}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Analisis Kematangan Tata Kelola TI Berbasis COBIT 2019"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
              />
              {errors.judul && <p className="text-xs text-red-600">{errors.judul}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Tahun Terbit
              </label>
              <input
                type="number"
                value={tahun}
                min={1995}
                max={2035}
                disabled={!canManage}
                onChange={(e) => setTahun(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
              />
              {errors.tahun && <p className="text-xs text-red-600">{errors.tahun}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Nama Penulis (Dosen / Tim)
              </label>
              <input
                type="text"
                value={penulis}
                disabled={!canManage}
                onChange={(e) => setPenulis(e.target.value)}
                placeholder="Dr. Ratna Sari Dewi, M.T."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
              />
              {errors.penulis && <p className="text-xs text-red-600">{errors.penulis}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Jenis Publikasi
              </label>
              <select
                value={jenis}
                disabled={!canManage}
                onChange={(e) => setJenis(e.target.value as ResearchType)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
              >
                {RESEARCH_TYPES.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Jurnal / Penerbit / Konferensi
              </label>
              <input
                type="text"
                value={publikasi}
                disabled={!canManage}
                onChange={(e) => setPublikasi(e.target.value)}
                placeholder="Jurnal Sistem Informasi (SINTA 2)"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
              />
              {errors.publikasi && <p className="text-xs text-red-600">{errors.publikasi}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Tautan Publikasi / DOI (Opsional)
            </label>
            <input
              type="url"
              value={tautan}
              disabled={!canManage}
              onChange={(e) => setTautan(e.target.value)}
              placeholder="https://doi.org/..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
            />
            {errors.tautan && <p className="text-xs text-red-600">{errors.tautan}</p>}
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Ringkasan / Abstrak (Opsional)
            </label>
            <textarea
              rows={3}
              value={abstrak}
              disabled={!canManage}
              onChange={(e) => setAbstrak(e.target.value)}
              placeholder="Tuliskan ringkasan singkat tujuan dan hasil penelitian..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[var(--color-primary)] outline-none disabled:bg-slate-100"
            />
          </div>

          <AdminImageField
            id="research-foto-url"
            label={
              jenis === 'Pengabdian'
                ? 'Foto Dokumentasi Kegiatan PKM (Wajib)'
                : 'Foto Dokumentasi Kegiatan / Sampul (Opsional)'
            }
            value={foto}
            disabled={!canManage}
            error={errors.foto}
            onChange={(url) => {
              setFoto(url);
              setErrors((prev) => ({ ...prev, foto: undefined }));
            }}
            onError={(msg) => onToast(msg, 'error')}
          />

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
                      ? 'Simpan Perubahan'
                      : 'Tambah Publikasi'}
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

      {/* Tabel Daftar Publikasi */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 overflow-x-auto">
        <h3 className="font-display text-base font-bold text-slate-900 mb-4">
          Daftar Publikasi Tersimpan
        </h3>
        {researchItems.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            Belum ada data penelitian tersimpan.
          </p>
        ) : (
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                <th className="py-2.5 pr-3 font-semibold">Foto</th>
                <th className="py-2.5 pr-3 font-semibold">Tahun</th>
                <th className="py-2.5 pr-3 font-semibold">Jenis</th>
                <th className="py-2.5 pr-3 font-semibold">Status</th>
                <th className="py-2.5 pr-3 font-semibold">Judul &amp; Penulis</th>
                <th className="py-2.5 pr-3 font-semibold">Publikasi</th>
                <th className="py-2.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {researchItems.map((item) => {
                const isSyncedFromNews = item.id.startsWith('pkm-');
                const statusLabel = isSyncedFromNews
                  ? 'Dari Berita'
                  : item.tautan?.trim()
                    ? 'Terbit'
                    : item.jenis === 'HKI'
                      ? 'Terdaftar'
                      : 'Arsip';
                const statusClass = isSyncedFromNews
                  ? 'bg-blue-50 text-[#0e296b] border-blue-200'
                  : item.tautan?.trim()
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : item.jenis === 'HKI'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200';
                return (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-3">
                    {item.foto?.trim() ? (
                      <div className="w-14 h-10 rounded overflow-hidden bg-slate-100 border border-slate-200">
                        <ResilientImage
                          src={item.foto}
                          alt={item.judul}
                          className="w-full h-full object-cover"
                          fallbackTitle={item.judul}
                        />
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs font-bold tabular-nums text-slate-700">
                    {item.tahun}
                  </td>
                  <td className="py-3 pr-3 text-xs text-slate-600 whitespace-nowrap">
                    {normalizeJenisLabel(item.jenis)}
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-0.5 text-[11px] font-semibold rounded border ${statusClass}`}
                    >
                      {statusLabel}
                    </span>
                  </td>
                  <td className="py-3 pr-3 min-w-[220px]">
                    <p className="font-semibold text-slate-900 leading-snug">{item.judul}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.penulis}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs text-slate-600 max-w-[200px]">
                    {item.publikasi}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    {canManage && (
                      <div className="inline-flex items-center gap-1.5">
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
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Konfirmasi Hapus (Tanpa window.confirm) */}
      {confirmDeleteItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h4 className="font-display text-lg font-bold text-slate-900">
              Hapus Data Penelitian?
            </h4>
            <p className="text-sm text-slate-600">
              Publikasi <strong>{confirmDeleteItem.judul}</strong> akan dihapus permanen.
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
