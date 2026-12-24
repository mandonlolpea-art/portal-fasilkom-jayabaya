// # File tab Beasiswa Admin: kelola daftar program beasiswa & bantuan studi
import { useRef, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { ScholarshipItem } from '../../types/faculty';
import { validateScholarshipForm } from '../../utils/adminFormValidation';
import type { FieldErrors } from '../../utils/articleStore';
import {
  deleteAdminScholarship,
  saveAdminScholarship,
} from '../../utils/portalApi';
import { AdminSectionHeader, type DeleteModalState } from './AdminShared';

const SCHOLARSHIP_CATEGORIES: ScholarshipItem['kategori'][] = [
  'Pemerintah',
  'Pemprov DKI',
  'Yayasan',
  'Swasta',
];

export function AdminCatalogTab({
  scholarships,
  canEdit,
  onSuccess,
  onError,
  onAskDelete,
}: {
  scholarships: ScholarshipItem[];
  canEdit: boolean;
  onSuccess: (msg: string) => Promise<void> | void;
  onError: (msg: string) => void;
  onAskDelete: (req: DeleteModalState) => void;
}) {
  const schSectionRef = useRef<HTMLElement | null>(null);

  const [editingSchId, setEditingSchId] = useState<string | undefined>(
    undefined,
  );
  const [schForm, setSchForm] = useState({
    nama: '',
    penyelenggara: '',
    kategori: 'Pemerintah' as ScholarshipItem['kategori'],
    ringkas: '',
    manfaatText: '',
    syaratText: '',
  });
  const [schErrors, setSchErrors] = useState<
    FieldErrors<'nama' | 'penyelenggara' | 'ringkas' | 'manfaatText' | 'syaratText'>
  >({});
  const [savingSch, setSavingSch] = useState(false);

  const resetSchForm = () => {
    setEditingSchId(undefined);
    setSchErrors({});
    setSchForm({
      nama: '',
      penyelenggara: '',
      kategori: 'Pemerintah',
      ringkas: '',
      manfaatText: '',
      syaratText: '',
    });
  };

  const handleSaveSch = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateScholarshipForm(schForm);
    if (Object.keys(errors).length > 0) {
      setSchErrors(errors);
      onError('Mohon lengkapi kolom Program Beasiswa yang ditandai merah.');
      return;
    }
    setSchErrors({});
    setSavingSch(true);
    try {
      const manfaat = schForm.manfaatText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const syaratUtama = schForm.syaratText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const wasEditing = Boolean(editingSchId);
      await saveAdminScholarship(
        {
          nama: schForm.nama,
          penyelenggara: schForm.penyelenggara,
          kategori: schForm.kategori,
          ringkas: schForm.ringkas,
          manfaat,
          syaratUtama,
        },
        editingSchId,
      );
      resetSchForm();
      await onSuccess(
        wasEditing
          ? 'Program beasiswa berhasil diperbarui.'
          : 'Program beasiswa baru berhasil ditambahkan.',
      );
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Gagal menyimpan data beasiswa.',
      );
    } finally {
      setSavingSch(false);
    }
  };

  return (
    <section
      ref={schSectionRef}
      className="bg-white border border-slate-300/80 shadow-xs rounded-xl p-6 space-y-5"
    >
      <AdminSectionHeader
        title="Admin — Program Beasiswa & Bantuan Studi"
        description="Tampil otomatis pada halaman Beasiswa & Pembiayaan Studi (termasuk kategori Pemerintah, Pemprov DKI, Yayasan, dan Swasta)."
        badgeText={`${scholarships.length} program`}
      />

      {canEdit && (
        <form
          onSubmit={handleSaveSch}
          noValidate
          className="space-y-3 p-4 sm:p-5 rounded-xl bg-slate-100/80 border border-slate-200"
        >
          {editingSchId && (
            <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-[#0e224d]">
              Sedang mengubah program beasiswa: <strong>{schForm.nama}</strong>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5">
              <label
                htmlFor="bea-nama"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nama Program Beasiswa
              </label>
              <input
                id="bea-nama"
                type="text"
                value={schForm.nama}
                onChange={(e) =>
                  setSchForm((p) => ({ ...p, nama: e.target.value }))
                }
                placeholder="Beasiswa KIP-Kuliah"
                className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                  schErrors.nama ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {schErrors.nama && (
                <p className="text-[11px] text-red-600 mt-1">{schErrors.nama}</p>
              )}
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="bea-penyelenggara"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Penyelenggara
              </label>
              <input
                id="bea-penyelenggara"
                type="text"
                value={schForm.penyelenggara}
                onChange={(e) =>
                  setSchForm((p) => ({ ...p, penyelenggara: e.target.value }))
                }
                placeholder="Kemendikbudristek RI / Yayasan / Perusahaan Swasta"
                className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                  schErrors.penyelenggara ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {schErrors.penyelenggara && (
                <p className="text-[11px] text-red-600 mt-1">
                  {schErrors.penyelenggara}
                </p>
              )}
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="bea-kategori"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Kategori
              </label>
              <select
                id="bea-kategori"
                value={schForm.kategori}
                onChange={(e) =>
                  setSchForm((p) => ({
                    ...p,
                    kategori: e.target.value as ScholarshipItem['kategori'],
                  }))
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                {SCHOLARSHIP_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-12">
              <label
                htmlFor="bea-ringkas"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Deskripsi Singkat (min. 10 karakter)
              </label>
              <textarea
                id="bea-ringkas"
                rows={2}
                value={schForm.ringkas}
                onChange={(e) =>
                  setSchForm((p) => ({ ...p, ringkas: e.target.value }))
                }
                placeholder="Penjelasan cakupan beasiswa..."
                className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                  schErrors.ringkas ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {schErrors.ringkas && (
                <p className="text-[11px] text-red-600 mt-1">{schErrors.ringkas}</p>
              )}
            </div>

            <div className="md:col-span-6">
              <label
                htmlFor="bea-manfaat"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Manfaat (1 poin per baris)
              </label>
              <textarea
                id="bea-manfaat"
                rows={3}
                value={schForm.manfaatText}
                onChange={(e) =>
                  setSchForm((p) => ({ ...p, manfaatText: e.target.value }))
                }
                placeholder="Pembebasan biaya kuliah penuh..."
                className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                  schErrors.manfaatText ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {schErrors.manfaatText && (
                <p className="text-[11px] text-red-600 mt-1">
                  {schErrors.manfaatText}
                </p>
              )}
            </div>

            <div className="md:col-span-6">
              <label
                htmlFor="bea-syarat"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Syarat Utama (1 poin per baris)
              </label>
              <textarea
                id="bea-syarat"
                rows={3}
                value={schForm.syaratText}
                onChange={(e) =>
                  setSchForm((p) => ({ ...p, syaratText: e.target.value }))
                }
                placeholder="Terdaftar pada portal seleksi..."
                className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                  schErrors.syaratText ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {schErrors.syaratText && (
                <p className="text-[11px] text-red-600 mt-1">
                  {schErrors.syaratText}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={savingSch}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {savingSch
                  ? 'Menyimpan...'
                  : editingSchId
                    ? 'Perbarui Beasiswa'
                    : 'Tambah Beasiswa'}
              </span>
            </button>
            {editingSchId && (
              <button
                type="button"
                onClick={resetSchForm}
                className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg bg-white cursor-pointer"
              >
                Batal Ubah
              </button>
            )}
          </div>
        </form>
      )}

      <div className="divide-y divide-slate-200 pt-1">
        {scholarships.map((sch) => (
          <div
            key={sch.id}
            className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs text-slate-500">
                <span className="font-semibold text-[#1e56d9]">
                  {sch.kategori}
                </span>{' '}
                · {sch.penyelenggara}
              </p>
              <p className="text-sm font-semibold text-slate-900">
                {sch.nama}
              </p>
              <p className="text-xs text-slate-600 line-clamp-2">
                {sch.ringkas}
              </p>
            </div>
            {canEdit && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingSchId(sch.id);
                    setSchErrors({});
                    setSchForm({
                      nama: sch.nama,
                      penyelenggara: sch.penyelenggara,
                      kategori: sch.kategori,
                      ringkas: sch.ringkas,
                      manfaatText: sch.manfaat.join('\n'),
                      syaratText: sch.syaratUtama.join('\n'),
                    });
                    schSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }}
                  aria-label={`Ubah '${sch.nama}'`}
                  className="p-1.5 rounded border border-slate-200 text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskDelete({
                      title: 'Hapus data beasiswa ini?',
                      description: `Program "${sch.nama}" akan dihapus permanen dari database.`,
                      onConfirm: async () => {
                        await deleteAdminScholarship(sch.id);
                        if (editingSchId === sch.id) {
                          resetSchForm();
                        }
                        await onSuccess('Data beasiswa berhasil dihapus.');
                      },
                    })
                  }
                  aria-label={`Hapus '${sch.nama}'`}
                  className="p-1.5 rounded border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
