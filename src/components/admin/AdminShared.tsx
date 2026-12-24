// # File komponen utilitas Admin: modal konfirmasi hapus, tajuk modul Admin, dan komponen unggah foto tanpa foto contoh bawaan
import { useState, type ChangeEvent } from 'react';
import { ImagePlus, Loader2, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import { uploadAdminImage } from '../../utils/portalApi';
import { isSafeAssetUrl } from '../../utils/serverValidation';
import { ResilientImage } from '../ResilientImage';

export interface DeleteModalState {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}

export function AdminSectionHeader({
  title,
  description,
  badgeText,
}: {
  title: string;
  description?: string;
  badgeText?: string;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 -mx-6 -mt-6 px-6 py-4 bg-gradient-to-r from-[#0b1e49] to-[#122f6e] border-b border-white/10 rounded-t-xl">
      <div>
        <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
          {title}
        </h2>
        {description && (
          <p className="text-xs text-blue-100/82 mt-0.5 leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {badgeText && (
        <span className="font-mono text-xs font-semibold text-[#f5c451] bg-white/10 border border-white/15 px-2.5 py-1 rounded-md tabular-nums shrink-0">
          {badgeText}
        </span>
      )}
    </div>
  );
}

export function ConfirmDeleteModal({
  target,
  busy,
  onCancel,
}: {
  target: DeleteModalState | null;
  busy: boolean;
  onCancel: () => void;
}) {
  if (!target) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-delete-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2
            id="admin-delete-modal-title"
            className="font-display text-lg font-bold text-slate-900"
          >
            {target.title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Tutup dialog"
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          {target.description}
        </p>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void target.onConfirm()}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {busy ? 'Menghapus...' : 'Ya, Hapus Permanen'}
          </button>
        </div>
      </div>
    </div>
  );
}

const ACCEPTED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SOURCE_BYTES = 10 * 1024 * 1024;
const MAX_DIMENSION_PX = 1600;
const PASS_THROUGH_BYTES = 900 * 1024;

function bacaFileSebagaiDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca data berkas gambar.'));
      }
    };
    reader.onerror = () => {
      reject(new Error('Berkas gambar tidak dapat dibaca oleh browser.'));
    };
    reader.readAsDataURL(file);
  });
}

function muatElemenGambar(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Format gambar rusak atau tidak didukung.'));
    img.src = src;
  });
}

// # Perkecil dimensi & kompres ukuran foto di browser sebelum diunggah agar cepat dan tidak ditolak batas ukuran server
async function siapkanGambarUnggahan(file: File): Promise<string> {
  const rawDataUrl = await bacaFileSebagaiDataUrl(file);
  const img = await muatElemenGambar(rawDataUrl);

  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) {
    throw new Error('Dimensi gambar tidak valid.');
  }

  if (file.size <= PASS_THROUGH_BYTES && Math.max(width, height) <= MAX_DIMENSION_PX) {
    return rawDataUrl;
  }

  const ratio = Math.min(1, MAX_DIMENSION_PX / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * ratio));
  const targetHeight = Math.max(1, Math.round(height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return rawDataUrl;
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  // Gunakan WebP untuk PNG/WebP agar tetap tajam dan mendukung transparansi, atau JPEG untuk foto biasa
  const outputMime =
    file.type === 'image/png' || file.type === 'image/webp'
      ? 'image/webp'
      : 'image/jpeg';

  let compressed = canvas.toDataURL(outputMime, 0.85);
  if (!compressed.startsWith('data:image/')) {
    compressed = canvas.toDataURL('image/jpeg', 0.85);
  }
  return compressed;
}

export function AdminImageField({
  id,
  label,
  value,
  disabled,
  error,
  onChange,
  onError,
}: {
  id: string;
  label: string;
  value: string;
  disabled?: boolean;
  error?: string;
  onChange: (nextUrl: string) => void;
  onError: (msg: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setLocalError(null);
    setUploadSuccess(null);

    if (!ACCEPTED_MIME_TYPES.has(file.type)) {
      const msg = 'Format file harus JPG, PNG, atau WebP.';
      setLocalError(msg);
      onError(msg);
      return;
    }

    if (file.size > MAX_SOURCE_BYTES) {
      const msg = 'Ukuran file gambar maksimal 10 MB sebelum kompresi.';
      setLocalError(msg);
      onError(msg);
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await siapkanGambarUnggahan(file);
      const uploadedUrl = await uploadAdminImage(dataUrl);
      onChange(uploadedUrl);
      setUploadSuccess(`Foto "${file.name}" berhasil diunggah.`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal mengunggah gambar ke server.';
      setLocalError(msg);
      onError(msg);
    } finally {
      setUploading(false);
    }
  };

  const displayError = error || localError;

  return (
    <div className="space-y-2.5 pt-3 border-t border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-slate-700">
          {label}
        </label>
        <div className="flex items-center gap-2">
          {value && !disabled && (
            <button
              type="button"
              onClick={() => {
                setLocalError(null);
                setUploadSuccess(null);
                onChange('');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hapus Foto</span>
            </button>
          )}
          <label
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
              disabled || uploading
                ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'border-[#0e224d]/25 bg-[#0e224d] text-white hover:bg-[#173673] cursor-pointer'
            }`}
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{uploading ? 'Mengunggah...' : 'Unggah Foto (JPG / PNG / WebP)'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={disabled || uploading}
              onChange={(e) => void handleFileChange(e)}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-28 h-20 rounded-lg overflow-hidden border border-dashed border-slate-300 bg-slate-50 shrink-0 flex items-center justify-center">
          {value ? (
            <ResilientImage
              src={value}
              alt="Pratinjau foto"
              className="w-full h-full object-cover"
              fallbackTitle="Pratinjau Foto"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-400 px-2 text-center">
              <ImagePlus className="w-5 h-5 mb-1" aria-hidden="true" />
              <span className="text-[10px] font-medium leading-tight">
                Belum ada foto
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-1.5">
          <input
            id={id}
            type="text"
            value={value}
            disabled={disabled}
            onChange={(e) => {
              setLocalError(null);
              setUploadSuccess(null);
              onChange(e.target.value);
            }}
            placeholder="Kosongkan jika belum ada foto, atau unggah berkas di atas"
            className={`w-full px-3 py-2 text-xs font-mono rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e56d9]/25 ${
              displayError
                ? 'border-red-500'
                : 'border-slate-300 focus:border-[#1e56d9]'
            }`}
          />
          <p className="text-[11px] text-slate-500">
            Opsional. Mendukung file JPG, PNG, atau WebP (otomatis disesuaikan ukurannya sebelum disimpan).
          </p>
          {uploadSuccess && (
            <p className="text-[11px] font-semibold text-emerald-700">
              {uploadSuccess}
            </p>
          )}
          {displayError && (
            <p className="text-[11px] font-medium text-red-600">
              {displayError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// # Komponen unggah banyak foto sekaligus untuk satu album kegiatan galeri (maksimal 20 foto)
const MAX_MULTI_PHOTOS = 20;

export function AdminMultiImageField({
  id,
  label,
  values,
  disabled,
  error,
  onChange,
  onError,
}: {
  id: string;
  label: string;
  values: string[];
  disabled?: boolean;
  error?: string;
  onChange: (nextUrls: string[]) => void;
  onError: (msg: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [progressText, setProgressText] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const handleFilesChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (fileList.length === 0) return;

    setLocalError(null);
    setUploadSuccess(null);

    const remainingSlots = MAX_MULTI_PHOTOS - values.length;
    if (remainingSlots <= 0) {
      const msg = `Maksimal ${MAX_MULTI_PHOTOS} foto per kegiatan.`;
      setLocalError(msg);
      onError(msg);
      return;
    }

    // Ambil berkas sesuai sisa kuota album agar server tetap ringan
    const selectedFiles = fileList.slice(0, remainingSlots);
    const skippedCount = fileList.length - selectedFiles.length;

    setUploading(true);
    const uploadedUrls: string[] = [];
    const failedNames: string[] = [];

    try {
      for (let i = 0; i < selectedFiles.length; i += 1) {
        const file = selectedFiles[i];
        setProgressText(`Mengunggah ${i + 1} / ${selectedFiles.length} foto...`);

        if (!ACCEPTED_MIME_TYPES.has(file.type)) {
          failedNames.push(`${file.name} (format harus JPG/PNG/WebP)`);
          continue;
        }
        if (file.size > MAX_SOURCE_BYTES) {
          failedNames.push(`${file.name} (melebihi 10 MB)`);
          continue;
        }

        try {
          const dataUrl = await siapkanGambarUnggahan(file);
          const uploadedUrl = await uploadAdminImage(dataUrl);
          if (!values.includes(uploadedUrl) && !uploadedUrls.includes(uploadedUrl)) {
            uploadedUrls.push(uploadedUrl);
          }
        } catch (err) {
          const reason = err instanceof Error ? err.message : 'gagal diunggah';
          failedNames.push(`${file.name} (${reason})`);
        }
      }

      if (uploadedUrls.length > 0) {
        onChange([...values, ...uploadedUrls]);
        setUploadSuccess(
          `${uploadedUrls.length} foto berhasil ditambahkan ke album.${
            skippedCount > 0 ? ` (${skippedCount} dilewati karena batas ${MAX_MULTI_PHOTOS} foto)` : ''
          }`,
        );
      }
      if (failedNames.length > 0) {
        const msg = `Sebagian foto gagal: ${failedNames.join(', ')}.`;
        setLocalError(msg);
        onError(msg);
      }
    } finally {
      setUploading(false);
      setProgressText(null);
    }
  };

  const handleAddManualUrl = () => {
    const clean = manualUrl.trim();
    if (!clean) return;
    setLocalError(null);
    setUploadSuccess(null);

    if (values.length >= MAX_MULTI_PHOTOS) {
      const msg = `Maksimal ${MAX_MULTI_PHOTOS} foto per kegiatan.`;
      setLocalError(msg);
      return;
    }
    if (!isSafeAssetUrl(clean)) {
      const msg = 'URL foto tidak aman. Gunakan path lokal (/uploads/... atau /images/...) atau https://.';
      setLocalError(msg);
      return;
    }
    if (values.includes(clean)) {
      setLocalError('Foto dengan URL tersebut sudah ada di dalam album ini.');
      return;
    }
    onChange([...values, clean]);
    setManualUrl('');
    setUploadSuccess('Foto dari URL berhasil ditambahkan ke album.');
  };

  const handleSetCover = (idx: number) => {
    if (idx <= 0 || idx >= values.length) return;
    const chosen = values[idx];
    const next = [chosen, ...values.filter((_, i) => i !== idx)];
    onChange(next);
  };

  const handleRemove = (idx: number) => {
    const next = values.filter((_, i) => i !== idx);
    onChange(next);
  };

  const displayError = error || localError;

  return (
    <div className="space-y-3 pt-3 border-t border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label htmlFor={id} className="text-xs font-semibold text-slate-700">
            {label}
          </label>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            {values.length} / {MAX_MULTI_PHOTOS} foto. Foto pertama otomatis menjadi sampul utama.
          </p>
        </div>

        <label
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
            disabled || uploading || values.length >= MAX_MULTI_PHOTOS
              ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'border-[#0e224d]/25 bg-[#0e224d] text-white hover:bg-[#173673] cursor-pointer'
          }`}
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{uploading ? progressText || 'Mengunggah...' : 'Pilih Banyak Foto (JPG/PNG/WebP)'}</span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={disabled || uploading || values.length >= MAX_MULTI_PHOTOS}
            onChange={(e) => void handleFilesChange(e)}
            className="sr-only"
          />
        </label>
      </div>

      {/* Tambah URL foto secara manual (opsional) */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id={id}
          type="text"
          value={manualUrl}
          disabled={disabled || uploading}
          onChange={(e) => {
            setManualUrl(e.target.value);
            setLocalError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddManualUrl();
            }
          }}
          placeholder="Opsional: tempel URL foto aman (/images/... atau https://...)"
          className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e56d9]/25 focus:border-[#1e56d9] disabled:bg-slate-100"
        />
        <button
          type="button"
          disabled={disabled || uploading || !manualUrl.trim()}
          onClick={handleAddManualUrl}
          className="inline-flex items-center justify-center gap-1 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tambah URL</span>
        </button>
      </div>

      {uploadSuccess && (
        <p className="text-[11px] font-semibold text-emerald-700">{uploadSuccess}</p>
      )}
      {displayError && (
        <p className="text-[11px] font-medium text-red-600">{displayError}</p>
      )}

      {/* Grid pratinjau seluruh foto dalam album */}
      {values.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-8 px-4 text-center">
          <ImagePlus className="w-6 h-6 text-slate-400 mx-auto mb-1.5" aria-hidden="true" />
          <p className="text-xs font-medium text-slate-600">
            Belum ada foto di dalam album kegiatan ini.
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Klik tombol &ldquo;Pilih Banyak Foto&rdquo; di atas untuk mengunggah beberapa foto sekaligus.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {values.map((url, idx) => {
            const isCover = idx === 0;
            return (
              <div
                key={`${url}-${idx}`}
                className={`group relative rounded-xl overflow-hidden border bg-slate-50 ${
                  isCover ? 'border-[#1346c9] ring-2 ring-[#1346c9]/15' : 'border-slate-200'
                }`}
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <ResilientImage
                    src={url}
                    alt={`Foto album ${idx + 1}`}
                    className="w-full h-full object-cover"
                    fallbackTitle={`Foto ${idx + 1}`}
                  />
                </div>

                <div className="absolute top-1.5 left-1.5 flex items-center gap-1">
                  {isCover ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0e224d] text-white text-[10px] font-bold shadow-xs">
                      <Star className="w-2.5 h-2.5 fill-[#ffd166] text-[#ffd166]" aria-hidden="true" />
                      Sampul
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded bg-slate-900/70 text-white text-[10px] font-mono tabular-nums">
                      {idx + 1}
                    </span>
                  )}
                </div>

                {!disabled && (
                  <div className="p-1.5 flex items-center justify-between gap-1 bg-white border-t border-slate-100">
                    {!isCover ? (
                      <button
                        type="button"
                        onClick={() => handleSetCover(idx)}
                        className="text-[10px] font-semibold text-[#1346c9] hover:underline cursor-pointer truncate"
                      >
                        Jadikan Sampul
                      </button>
                    ) : (
                      <span className="text-[10px] font-medium text-slate-400">
                        Foto utama
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      aria-label={`Hapus foto ${idx + 1}`}
                      className="p-1 rounded text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

