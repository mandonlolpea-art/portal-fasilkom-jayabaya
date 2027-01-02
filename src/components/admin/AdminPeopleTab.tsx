// # File tab Dosen & Alumni Admin: formulir ringkas & jelas untuk Direktori Dosen (nama, jabatan, gelar, email, foto) dan Kisah Alumni
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  CONCENTRATION_AREAS,
  DEFAULT_IKATAN_ALUMNI,
} from '../../data/facultyData';
import type {
  AlumniStory,
  ConcentrationArea,
  FacultySettingsPayload,
  IkatanAlumniConfig,
  Lecturer,
} from '../../types/faculty';
import {
  validateAlumniForm,
  validateIkatanAlumniForm,
  validateLecturerForm,
} from '../../utils/adminFormValidation';
import type { FieldErrors } from '../../utils/articleStore';
import {
  deleteAdminAlumni,
  deleteAdminLecturer,
  saveAdminAlumni,
  saveAdminLecturer,
  saveAdminSettings,
} from '../../utils/portalApi';
import { ResilientImage } from '../ResilientImage';
import {
  AdminImageField,
  AdminSectionHeader,
  type DeleteModalState,
} from './AdminShared';

type PeopleSubView = 'semua' | 'dosen' | 'alumni' | 'ikatan';

function getPersonInitials(name: string): string {
  const skipTitles = new Set(['prof', 'dr', 'ir', 'h', 'hj', 'drs', 'dra']);
  const words = name
    .split(',')[0]
    .replace(/\./g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0 && !skipTitles.has(w.toLowerCase()));
  if (words.length === 0) return 'DK';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function AdminPeopleTab({
  lecturers,
  alumniStories,
  settings,
  canEdit,
  onSuccess,
  onError,
  onAskDelete,
}: {
  lecturers: Lecturer[];
  alumniStories: AlumniStory[];
  settings: FacultySettingsPayload;
  canEdit: boolean;
  onSuccess: (msg: string) => Promise<void> | void;
  onError: (msg: string) => void;
  onAskDelete: (req: DeleteModalState) => void;
}) {
  const [subView, setSubView] = useState<PeopleSubView>('semua');
  const lecturerSectionRef = useRef<HTMLElement | null>(null);
  const alumniSectionRef = useRef<HTMLElement | null>(null);
  const ikatanSectionRef = useRef<HTMLElement | null>(null);

  // State Form Profil Ikatan Alumni (tersimpan di faculty_settings.ikatanAlumni)
  const initialIkatan = settings.ikatanAlumni ?? DEFAULT_IKATAN_ALUMNI;
  const [ikatanForm, setIkatanForm] = useState<IkatanAlumniConfig>(initialIkatan);
  const [ikatanMisiText, setIkatanMisiText] = useState(initialIkatan.misi.join('\n'));
  const [ikatanErrors, setIkatanErrors] = useState<
    FieldErrors<'nama' | 'singkatan' | 'tentang' | 'visi' | 'email' | 'tautanDaftar'>
  >({});
  const [savingIkatan, setSavingIkatan] = useState(false);

  useEffect(() => {
    const next = settings.ikatanAlumni ?? DEFAULT_IKATAN_ALUMNI;
    setIkatanForm(next);
    setIkatanMisiText(next.misi.join('\n'));
  }, [settings.ikatanAlumni]);

  // State Form Dosen (fokus: Nama & Gelar, Jabatan di Kampus, Gelar/Pendidikan, Email, Foto)
  const [editingLecturerId, setEditingLecturerId] = useState<string | undefined>(
    undefined,
  );
  const [lecturerForm, setLecturerForm] = useState({
    nama: '',
    jabatan: '',
    pendidikan: '',
    email: '',
    foto: '',
    nidn: '',
    konsentrasi: CONCENTRATION_AREAS[0] as ConcentrationArea,
    keahlian: [] as string[],
    risetFokus: '',
  });
  const [lecturerErrors, setLecturerErrors] = useState<
    FieldErrors<'nama' | 'jabatan' | 'pendidikan' | 'email' | 'foto'>
  >({});
  const [savingLecturer, setSavingLecturer] = useState(false);

  // State Form Alumni (ringkas sesuai kartu referensi)
  const [editingAlumniId, setEditingAlumniId] = useState<string | undefined>(
    undefined,
  );
  const [alumniForm, setAlumniForm] = useState({
    nama: '',
    peran: '',
    perusahaan: '',
    angkatan: '',
    kutipan: '',
    foto: '',
  });
  const [alumniErrors, setAlumniErrors] = useState<
    FieldErrors<'nama' | 'angkatan' | 'peran' | 'perusahaan' | 'kutipan' | 'foto'>
  >({});
  const [savingAlumni, setSavingAlumni] = useState(false);

  const resetLecturerForm = () => {
    setEditingLecturerId(undefined);
    setLecturerErrors({});
    setLecturerForm({
      nama: '',
      jabatan: '',
      pendidikan: '',
      email: '',
      foto: '',
      nidn: '',
      konsentrasi: CONCENTRATION_AREAS[0],
      keahlian: [],
      risetFokus: '',
    });
  };

  const resetAlumniForm = () => {
    setEditingAlumniId(undefined);
    setAlumniErrors({});
    setAlumniForm({
      nama: '',
      peran: '',
      perusahaan: '',
      angkatan: '',
      kutipan: '',
      foto: '',
    });
  };

  const handleSaveLecturer = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateLecturerForm(lecturerForm);
    if (Object.keys(errors).length > 0) {
      setLecturerErrors(errors);
      onError('Mohon lengkapi kolom Data Dosen yang ditandai merah.');
      return;
    }
    setLecturerErrors({});
    setSavingLecturer(true);
    try {
      const wasEditing = Boolean(editingLecturerId);
      await saveAdminLecturer(
        {
          nama: lecturerForm.nama,
          nidn: lecturerForm.nidn,
          jabatan: lecturerForm.jabatan,
          prodi: 'Sistem Informasi',
          konsentrasi: lecturerForm.konsentrasi,
          keahlian: lecturerForm.keahlian,
          pendidikan: lecturerForm.pendidikan,
          email: lecturerForm.email,
          foto: lecturerForm.foto,
          risetFokus: lecturerForm.risetFokus,
        },
        editingLecturerId,
      );
      resetLecturerForm();
      await onSuccess(
        wasEditing
          ? 'Data dosen berhasil diperbarui.'
          : 'Dosen baru berhasil ditambahkan.',
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal menyimpan data dosen.');
    } finally {
      setSavingLecturer(false);
    }
  };

  const handleSaveAlumni = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateAlumniForm(alumniForm);
    if (Object.keys(errors).length > 0) {
      setAlumniErrors(errors);
      onError('Mohon lengkapi kolom Kisah Alumni yang ditandai merah.');
      return;
    }
    setAlumniErrors({});
    setSavingAlumni(true);
    try {
      const wasEditing = Boolean(editingAlumniId);
      const parsedYear =
        alumniForm.angkatan.trim() !== '' ? Number(alumniForm.angkatan) : undefined;
      await saveAdminAlumni(
        {
          nama: alumniForm.nama,
          angkatan: parsedYear,
          prodi: 'Sistem Informasi',
          konsentrasi: '',
          peran: alumniForm.peran,
          perusahaan: alumniForm.perusahaan,
          capaian: '',
          kutipan: alumniForm.kutipan,
          foto: alumniForm.foto,
        },
        editingAlumniId,
      );
      resetAlumniForm();
      await onSuccess(
        wasEditing
          ? 'Data alumni berhasil diperbarui.'
          : 'Kisah alumni baru berhasil ditambahkan.',
      );
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Gagal menyimpan data alumni.',
      );
    } finally {
      setSavingAlumni(false);
    }
  };

  const handleSaveIkatan = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateIkatanAlumniForm({
      nama: ikatanForm.nama,
      singkatan: ikatanForm.singkatan,
      tentang: ikatanForm.tentang,
      visi: ikatanForm.visi,
      email: ikatanForm.email,
      tautanDaftar: ikatanForm.tautanDaftar,
    });
    if (Object.keys(errors).length > 0) {
      setIkatanErrors(errors);
      onError('Mohon periksa kembali kolom Profil Ikatan Alumni yang bertanda merah.');
      return;
    }
    setIkatanErrors({});
    setSavingIkatan(true);
    try {
      const cleanedMisi = ikatanMisiText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const cleanedProgram = ikatanForm.program.filter(
        (p) => p.judul.trim() && p.deskripsi.trim(),
      );
      const cleanedPartisipasi = ikatanForm.partisipasi.filter(
        (p) => p.judul.trim() && p.deskripsi.trim(),
      );
      const cleanedPengurus = ikatanForm.pengurus
        .filter((p) => p.nama.trim() && p.jabatan.trim())
        .map((p) => ({
          nama: p.nama.trim(),
          jabatan: p.jabatan.trim(),
          angkatan: p.angkatan.trim(),
          ...(p.foto?.trim() ? { foto: p.foto.trim() } : {}),
        }));

      const nextIkatan: IkatanAlumniConfig = {
        ...ikatanForm,
        nama: ikatanForm.nama.trim(),
        singkatan: ikatanForm.singkatan.trim(),
        periode: ikatanForm.periode.trim(),
        tentang: ikatanForm.tentang.trim(),
        visi: ikatanForm.visi.trim(),
        misi:
          cleanedMisi.length > 0 ? cleanedMisi : DEFAULT_IKATAN_ALUMNI.misi,
        program:
          cleanedProgram.length > 0
            ? cleanedProgram
            : DEFAULT_IKATAN_ALUMNI.program,
        partisipasi:
          cleanedPartisipasi.length > 0
            ? cleanedPartisipasi
            : DEFAULT_IKATAN_ALUMNI.partisipasi,
        pengurus:
          cleanedPengurus.length > 0
            ? cleanedPengurus
            : DEFAULT_IKATAN_ALUMNI.pengurus,
        email: ikatanForm.email.trim(),
        kontakLabel: ikatanForm.kontakLabel.trim(),
        tautanDaftar: ikatanForm.tautanDaftar.trim(),
      };

      await saveAdminSettings({
        ...settings,
        ikatanAlumni: nextIkatan,
      });
      await onSuccess('Profil Ikatan Alumni berhasil disimpan ke database.');
    } catch (err) {
      onError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan profil Ikatan Alumni.',
      );
    } finally {
      setSavingIkatan(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Pemilih Bagian Dosen / Alumni / Ikatan Alumni */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 px-2">
          Fokus Bagian:
        </span>
        {(
          [
            { id: 'semua', label: 'Semua Bagian (3)' },
            { id: 'dosen', label: `1. Direktori Dosen (${lecturers.length})` },
            { id: 'alumni', label: `2. Kisah Alumni (${alumniStories.length})` },
            { id: 'ikatan', label: '3. Ikatan Alumni' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubView(tab.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              subView === tab.id
                ? 'bg-[#0e224d] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. Admin — Direktori Dosen & Pimpinan Fakultas */}
      {(subView === 'semua' || subView === 'dosen') && (
        <section
          ref={lecturerSectionRef}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <AdminSectionHeader
            title="Bagian 1 — Direktori Dosen & Pimpinan Fakultas"
            description="Cukup isi nama dosen & gelar, jabatan di kampus, gelar pendidikan terakhir, serta email institusi."
            badgeText={`${lecturers.length} dosen`}
          />

          {canEdit && (
            <form
              onSubmit={handleSaveLecturer}
              noValidate
              className="space-y-4 p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200"
            >
              {editingLecturerId && (
                <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-[#0e224d]">
                  Sedang mengubah data dosen: <strong>{lecturerForm.nama}</strong>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="dosen-nama"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Nama Dosen &amp; Gelar
                  </label>
                  <input
                    id="dosen-nama"
                    type="text"
                    value={lecturerForm.nama}
                    onChange={(e) =>
                      setLecturerForm((p) => ({ ...p, nama: e.target.value }))
                    }
                    placeholder="Dr. Ahmad Fauzi, M.Kom."
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      lecturerErrors.nama ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {lecturerErrors.nama && (
                    <p className="text-[11px] text-red-600 mt-1">{lecturerErrors.nama}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="dosen-jabatan"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Jabatan di Kampus
                  </label>
                  <input
                    id="dosen-jabatan"
                    type="text"
                    value={lecturerForm.jabatan}
                    onChange={(e) =>
                      setLecturerForm((p) => ({ ...p, jabatan: e.target.value }))
                    }
                    placeholder="Dekan Fakultas / Kaprodi / Dosen Tetap"
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      lecturerErrors.jabatan ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {lecturerErrors.jabatan && (
                    <p className="text-[11px] text-red-600 mt-1">
                      {lecturerErrors.jabatan}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="dosen-pendidikan"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Gelar / Pendidikan Terakhir
                  </label>
                  <input
                    id="dosen-pendidikan"
                    type="text"
                    value={lecturerForm.pendidikan}
                    onChange={(e) =>
                      setLecturerForm((p) => ({
                        ...p,
                        pendidikan: e.target.value,
                      }))
                    }
                    placeholder="S3 Ilmu Komputer — Universitas Indonesia"
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      lecturerErrors.pendidikan ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {lecturerErrors.pendidikan && (
                    <p className="text-[11px] text-red-600 mt-1">
                      {lecturerErrors.pendidikan}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="dosen-email"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Email Institusi
                  </label>
                  <input
                    id="dosen-email"
                    type="email"
                    value={lecturerForm.email}
                    onChange={(e) =>
                      setLecturerForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="nama@jayabaya.ac.id"
                    className={`w-full px-3 py-2 text-xs font-mono rounded-lg border bg-white ${
                      lecturerErrors.email ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {lecturerErrors.email && (
                    <p className="text-[11px] text-red-600 mt-1">{lecturerErrors.email}</p>
                  )}
                </div>
              </div>

              <AdminImageField
                id="dosen-foto-url"
                label="Foto Profil Dosen (Opsional)"
                value={lecturerForm.foto}
                error={lecturerErrors.foto}
                onChange={(url) => setLecturerForm((p) => ({ ...p, foto: url }))}
                onError={onError}
              />

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingLecturer}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {savingLecturer
                      ? 'Menyimpan...'
                      : editingLecturerId
                        ? 'Perbarui Data Dosen'
                        : 'Tambah Dosen'}
                  </span>
                </button>
                {editingLecturerId && (
                  <button
                    type="button"
                    onClick={resetLecturerForm}
                    className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg bg-white cursor-pointer"
                  >
                    Batal Ubah
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-200 pt-1">
            {lecturers.map((dsn) => (
              <div
                key={dsn.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-12 h-12 rounded-full overflow-hidden border border-blue-200/80 bg-blue-50 text-[#0e296b] shrink-0 flex items-center justify-center"
                    title={
                      dsn.foto?.trim()
                        ? dsn.nama
                        : 'Belum ada foto khusus — klik Ubah untuk mengunggah foto'
                    }
                  >
                    {dsn.foto?.trim() ? (
                      <ResilientImage
                        src={dsn.foto.trim()}
                        alt={dsn.nama}
                        className="w-full h-full object-cover object-top"
                        fallbackTitle={getPersonInitials(dsn.nama)}
                      />
                    ) : (
                      <span className="text-xs font-extrabold tracking-wide select-none">
                        {getPersonInitials(dsn.nama)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-slate-900">
                      {dsn.nama}
                    </p>
                    <p className="text-xs text-slate-600">
                      {dsn.jabatan} · {dsn.pendidikan}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">{dsn.email}</p>
                  </div>
                </div>
                {canEdit && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLecturerId(dsn.id);
                        setLecturerErrors({});
                        setLecturerForm({
                          nama: dsn.nama,
                          jabatan: dsn.jabatan,
                          pendidikan: dsn.pendidikan,
                          email: dsn.email,
                          foto: dsn.foto,
                          nidn: dsn.nidn,
                          konsentrasi: dsn.konsentrasi,
                          keahlian: dsn.keahlian,
                          risetFokus: dsn.risetFokus,
                        });
                        lecturerSectionRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }}
                      aria-label={`Ubah '${dsn.nama}'`}
                      className="p-1.5 rounded border border-slate-200 text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskDelete({
                          title: 'Hapus data dosen ini?',
                          description: `Profil dosen "${dsn.nama}" akan dihapus permanen dari database.`,
                          onConfirm: async () => {
                            await deleteAdminLecturer(dsn.id);
                            if (editingLecturerId === dsn.id) {
                              resetLecturerForm();
                            }
                            await onSuccess('Data dosen berhasil dihapus.');
                          },
                        })
                      }
                      aria-label={`Hapus '${dsn.nama}'`}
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
      )}

      {/* 2. Admin — Kisah & Testimoni Alumni (Ringkas) */}
      {(subView === 'semua' || subView === 'alumni') && (
        <section
          ref={alumniSectionRef}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <AdminSectionHeader
            title="Bagian 2 — Kisah & Testimoni Alumni"
            description="Format kartu ringkas: foto profil, nama, jabatan/instansi, serta kutipan testimoni alumni."
            badgeText={`${alumniStories.length} alumni`}
          />

          {canEdit && (
            <form
              onSubmit={handleSaveAlumni}
              noValidate
              className="space-y-4 p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200"
            >
              {editingAlumniId && (
                <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-[#0e224d]">
                  Sedang mengubah testimoni alumni: <strong>{alumniForm.nama}</strong>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <label
                    htmlFor="alumni-nama"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Nama Alumni &amp; Gelar
                  </label>
                  <input
                    id="alumni-nama"
                    type="text"
                    value={alumniForm.nama}
                    onChange={(e) =>
                      setAlumniForm((p) => ({ ...p, nama: e.target.value }))
                    }
                    placeholder="Nadia Kusuma, S.Kom."
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      alumniErrors.nama ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {alumniErrors.nama && (
                    <p className="text-[11px] text-red-600 mt-1">{alumniErrors.nama}</p>
                  )}
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="alumni-peran"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Jabatan / Profesi
                  </label>
                  <input
                    id="alumni-peran"
                    type="text"
                    value={alumniForm.peran}
                    onChange={(e) =>
                      setAlumniForm((p) => ({ ...p, peran: e.target.value }))
                    }
                    placeholder="Lead Data Analyst"
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      alumniErrors.peran ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {alumniErrors.peran && (
                    <p className="text-[11px] text-red-600 mt-1">{alumniErrors.peran}</p>
                  )}
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="alumni-perusahaan"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Instansi / Perusahaan
                  </label>
                  <input
                    id="alumni-perusahaan"
                    type="text"
                    value={alumniForm.perusahaan}
                    onChange={(e) =>
                      setAlumniForm((p) => ({ ...p, perusahaan: e.target.value }))
                    }
                    placeholder="PT Mitra Logistik Cerdas"
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      alumniErrors.perusahaan ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {alumniErrors.perusahaan && (
                    <p className="text-[11px] text-red-600 mt-1">
                      {alumniErrors.perusahaan}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="alumni-angkatan"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Angkatan (Opsional)
                  </label>
                  <input
                    id="alumni-angkatan"
                    type="number"
                    min={1990}
                    max={2035}
                    placeholder="2022"
                    value={alumniForm.angkatan}
                    onChange={(e) =>
                      setAlumniForm((p) => ({ ...p, angkatan: e.target.value }))
                    }
                    className={`w-full px-3 py-2 text-xs font-mono rounded-lg border bg-white ${
                      alumniErrors.angkatan ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {alumniErrors.angkatan && (
                    <p className="text-[11px] text-red-600 mt-1">{alumniErrors.angkatan}</p>
                  )}
                </div>

                <div className="md:col-span-12">
                  <label
                    htmlFor="alumni-kutipan"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Testimoni Singkat Alumni (min. 8 karakter)
                  </label>
                  <textarea
                    id="alumni-kutipan"
                    rows={3}
                    value={alumniForm.kutipan}
                    onChange={(e) =>
                      setAlumniForm((p) => ({ ...p, kutipan: e.target.value }))
                    }
                    placeholder="Pengalaman selama kuliah di Fakultas Ilmu Komputer Universitas Jayabaya..."
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      alumniErrors.kutipan ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {alumniErrors.kutipan && (
                    <p className="text-[11px] text-red-600 mt-1">{alumniErrors.kutipan}</p>
                  )}
                </div>
              </div>

              <AdminImageField
                id="alumni-foto-url"
                label="Foto Profil Alumni (Opsional)"
                value={alumniForm.foto}
                error={alumniErrors.foto}
                onChange={(url) => setAlumniForm((p) => ({ ...p, foto: url }))}
                onError={onError}
              />

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingAlumni}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {savingAlumni
                      ? 'Menyimpan...'
                      : editingAlumniId
                        ? 'Perbarui Testimoni Alumni'
                        : 'Tambah Alumni'}
                  </span>
                </button>
                {editingAlumniId && (
                  <button
                    type="button"
                    onClick={resetAlumniForm}
                    className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg bg-white cursor-pointer"
                  >
                    Batal Ubah
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-200 pt-1">
            {alumniStories.map((al) => (
              <div
                key={al.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-12 h-12 rounded-full overflow-hidden border border-blue-200/80 bg-blue-50 text-[#0e296b] shrink-0 flex items-center justify-center"
                    title={
                      al.foto?.trim()
                        ? al.nama
                        : 'Belum ada foto khusus — klik Ubah untuk mengunggah foto'
                    }
                  >
                    {al.foto?.trim() ? (
                      <ResilientImage
                        src={al.foto.trim()}
                        alt={al.nama}
                        className="w-full h-full object-cover object-top"
                        fallbackTitle={getPersonInitials(al.nama)}
                      />
                    ) : (
                      <span className="text-xs font-extrabold tracking-wide select-none">
                        {getPersonInitials(al.nama)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-slate-900">
                      {al.nama}{' '}
                      {al.angkatan ? (
                        <span className="font-mono text-xs text-slate-500">
                          (Angkatan {al.angkatan})
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-slate-500">
                      {al.peran} · {al.perusahaan}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-1">
                      “{al.kutipan}”
                    </p>
                  </div>
                </div>
                {canEdit && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAlumniId(al.id);
                        setAlumniErrors({});
                        setAlumniForm({
                          nama: al.nama,
                          peran: al.peran,
                          perusahaan: al.perusahaan,
                          angkatan: al.angkatan ? String(al.angkatan) : '',
                          kutipan: al.kutipan,
                          foto: al.foto,
                        });
                        alumniSectionRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }}
                      aria-label={`Ubah '${al.nama}'`}
                      className="p-1.5 rounded border border-slate-200 text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskDelete({
                          title: 'Hapus kisah alumni ini?',
                          description: `Kisah alumni "${al.nama}" akan dihapus permanen dari database.`,
                          onConfirm: async () => {
                            await deleteAdminAlumni(al.id);
                            if (editingAlumniId === al.id) {
                              resetAlumniForm();
                            }
                            await onSuccess('Kisah alumni berhasil dihapus.');
                          },
                        })
                      }
                      aria-label={`Hapus '${al.nama}'`}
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
      )}

      {/* 3. Admin — Profil Ikatan Alumni (/alumni & /ikatan-alumni) */}
      {(subView === 'semua' || subView === 'ikatan') && (
        <section
          ref={ikatanSectionRef}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <AdminSectionHeader
            title="Bagian 3 — Profil Ikatan Alumni"
            description="Mengatur konten halaman /alumni dan /ikatan-alumni (Tentang, Visi & Misi, Program, Partisipasi, Pengurus, dan Kontak)."
            badgeText={ikatanForm.singkatan || 'IKA FIK'}
          />

          <form
            onSubmit={handleSaveIkatan}
            noValidate
            className="space-y-6 p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6">
                <label
                  htmlFor="ikatan-nama"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Nama Organisasi
                </label>
                <input
                  id="ikatan-nama"
                  type="text"
                  disabled={!canEdit}
                  value={ikatanForm.nama}
                  onChange={(e) =>
                    setIkatanForm((p) => ({ ...p, nama: e.target.value }))
                  }
                  className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                    ikatanErrors.nama ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                {ikatanErrors.nama && (
                  <p className="text-[11px] text-red-600 mt-1">{ikatanErrors.nama}</p>
                )}
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="ikatan-singkatan"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Singkatan
                </label>
                <input
                  id="ikatan-singkatan"
                  type="text"
                  disabled={!canEdit}
                  value={ikatanForm.singkatan}
                  onChange={(e) =>
                    setIkatanForm((p) => ({ ...p, singkatan: e.target.value }))
                  }
                  className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                    ikatanErrors.singkatan ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                {ikatanErrors.singkatan && (
                  <p className="text-[11px] text-red-600 mt-1">{ikatanErrors.singkatan}</p>
                )}
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="ikatan-periode"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Periode Kepengurusan
                </label>
                <input
                  id="ikatan-periode"
                  type="text"
                  disabled={!canEdit}
                  placeholder="2025 – 2029"
                  value={ikatanForm.periode}
                  onChange={(e) =>
                    setIkatanForm((p) => ({ ...p, periode: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div className="md:col-span-12">
                <label
                  htmlFor="ikatan-tentang"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Tentang Ikatan Alumni
                </label>
                <textarea
                  id="ikatan-tentang"
                  rows={3}
                  disabled={!canEdit}
                  value={ikatanForm.tentang}
                  onChange={(e) =>
                    setIkatanForm((p) => ({ ...p, tentang: e.target.value }))
                  }
                  className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                    ikatanErrors.tentang ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                {ikatanErrors.tentang && (
                  <p className="text-[11px] text-red-600 mt-1">{ikatanErrors.tentang}</p>
                )}
              </div>

              <div className="md:col-span-6">
                <label
                  htmlFor="ikatan-visi"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Visi
                </label>
                <textarea
                  id="ikatan-visi"
                  rows={3}
                  disabled={!canEdit}
                  value={ikatanForm.visi}
                  onChange={(e) =>
                    setIkatanForm((p) => ({ ...p, visi: e.target.value }))
                  }
                  className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                    ikatanErrors.visi ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                {ikatanErrors.visi && (
                  <p className="text-[11px] text-red-600 mt-1">{ikatanErrors.visi}</p>
                )}
              </div>

              <div className="md:col-span-6">
                <label
                  htmlFor="ikatan-misi"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Misi (1 butir per baris)
                </label>
                <textarea
                  id="ikatan-misi"
                  rows={3}
                  disabled={!canEdit}
                  value={ikatanMisiText}
                  onChange={(e) => setIkatanMisiText(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                />
              </div>
            </div>

            {/* Program Unggulan */}
            <div className="space-y-2.5 pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Program Unggulan ({ikatanForm.program.length})
                </h3>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      setIkatanForm((p) => ({
                        ...p,
                        program: [...p.program, { judul: '', deskripsi: '' }],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#1e56d9] bg-white border border-slate-300 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Tambah Program
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {ikatanForm.program.map((prog, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start bg-white p-3 rounded-lg border border-slate-200"
                  >
                    <input
                      type="text"
                      disabled={!canEdit}
                      placeholder="Judul program"
                      value={prog.judul}
                      onChange={(e) =>
                        setIkatanForm((p) => ({
                          ...p,
                          program: p.program.map((item, i) =>
                            i === idx ? { ...item, judul: e.target.value } : item,
                          ),
                        }))
                      }
                      className="md:col-span-4 px-2.5 py-1.5 text-xs rounded border border-slate-300"
                    />
                    <input
                      type="text"
                      disabled={!canEdit}
                      placeholder="Deskripsi singkat program"
                      value={prog.deskripsi}
                      onChange={(e) =>
                        setIkatanForm((p) => ({
                          ...p,
                          program: p.program.map((item, i) =>
                            i === idx
                              ? { ...item, deskripsi: e.target.value }
                              : item,
                          ),
                        }))
                      }
                      className="md:col-span-7 px-2.5 py-1.5 text-xs rounded border border-slate-300"
                    />
                    {canEdit && (
                      <button
                        type="button"
                        aria-label="Hapus program"
                        onClick={() =>
                          setIkatanForm((p) => ({
                            ...p,
                            program: p.program.filter((_, i) => i !== idx),
                          }))
                        }
                        className="md:col-span-1 p-1.5 text-red-700 hover:bg-red-50 rounded border border-slate-200 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Ruang Partisipasi Alumni */}
            <div className="space-y-2.5 pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Ruang Partisipasi Alumni ({ikatanForm.partisipasi.length})
                </h3>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      setIkatanForm((p) => ({
                        ...p,
                        partisipasi: [
                          ...p.partisipasi,
                          { judul: '', deskripsi: '' },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#1e56d9] bg-white border border-slate-300 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Tambah Partisipasi
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {ikatanForm.partisipasi.map((part, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start bg-white p-3 rounded-lg border border-slate-200"
                  >
                    <input
                      type="text"
                      disabled={!canEdit}
                      placeholder="Bentuk partisipasi"
                      value={part.judul}
                      onChange={(e) =>
                        setIkatanForm((p) => ({
                          ...p,
                          partisipasi: p.partisipasi.map((item, i) =>
                            i === idx ? { ...item, judul: e.target.value } : item,
                          ),
                        }))
                      }
                      className="md:col-span-4 px-2.5 py-1.5 text-xs rounded border border-slate-300"
                    />
                    <input
                      type="text"
                      disabled={!canEdit}
                      placeholder="Deskripsi kontribusi alumni"
                      value={part.deskripsi}
                      onChange={(e) =>
                        setIkatanForm((p) => ({
                          ...p,
                          partisipasi: p.partisipasi.map((item, i) =>
                            i === idx
                              ? { ...item, deskripsi: e.target.value }
                              : item,
                          ),
                        }))
                      }
                      className="md:col-span-7 px-2.5 py-1.5 text-xs rounded border border-slate-300"
                    />
                    {canEdit && (
                      <button
                        type="button"
                        aria-label="Hapus partisipasi"
                        onClick={() =>
                          setIkatanForm((p) => ({
                            ...p,
                            partisipasi: p.partisipasi.filter((_, i) => i !== idx),
                          }))
                        }
                        className="md:col-span-1 p-1.5 text-red-700 hover:bg-red-50 rounded border border-slate-200 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Struktur Pengurus */}
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Pengurus Ikatan Alumni ({ikatanForm.pengurus.length})
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Pilih langsung dari daftar Jejak Alumni untuk mengisi nama, angkatan, dan foto otomatis — atau unggah foto khusus pengurus.
                  </p>
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      setIkatanForm((p) => ({
                        ...p,
                        pengurus: [
                          ...p.pengurus,
                          { nama: '', jabatan: '', angkatan: '', foto: '' },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Tambah Pengurus
                  </button>
                )}
              </div>
              <div className="space-y-3">
                {ikatanForm.pengurus.map((member, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-50/90 p-3.5 rounded-xl border border-slate-200 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-200/80">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-slate-200 bg-white shrink-0">
                          <ResilientImage
                            src={member.foto?.trim() ? member.foto : '/images/avatar-kosong.png'}
                            alt={member.nama || `Pengurus ${idx + 1}`}
                            className="w-full h-full object-cover object-top"
                            fallbackTitle={member.nama || 'Pengurus'}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {member.nama || `Pengurus #${idx + 1}`}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {member.jabatan || 'Jabatan belum diisi'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {canEdit && alumniStories.length > 0 && (
                          <select
                            aria-label={`Ambil data pengurus ${idx + 1} dari Jejak Alumni`}
                            value=""
                            onChange={(e) => {
                              const picked = alumniStories.find((al) => al.id === e.target.value);
                              if (!picked) return;
                              setIkatanForm((p) => ({
                                ...p,
                                pengurus: p.pengurus.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        nama: picked.nama,
                                        angkatan: picked.angkatan ? String(picked.angkatan) : item.angkatan,
                                        foto: picked.foto?.trim() || item.foto || '',
                                      }
                                    : item,
                                ),
                              }));
                            }}
                            className="px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-blue-200 bg-white text-[#0e224d] cursor-pointer max-w-[230px]"
                          >
                            <option value="">Ambil dari Jejak Alumni...</option>
                            {alumniStories.map((al) => (
                              <option key={al.id} value={al.id}>
                                {al.nama}
                                {al.angkatan ? ` (${al.angkatan})` : ''}
                                {al.foto?.trim() ? ' · Berfoto' : ''}
                              </option>
                            ))}
                          </select>
                        )}
                        {canEdit && (
                          <button
                            type="button"
                            aria-label={`Hapus pengurus ${member.nama || idx + 1}`}
                            onClick={() =>
                              setIkatanForm((p) => ({
                                ...p,
                                pengurus: p.pengurus.filter((_, i) => i !== idx),
                              }))
                            }
                            className="p-1.5 text-red-700 bg-white hover:bg-red-50 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        disabled={!canEdit}
                        placeholder="Nama pengurus & gelar"
                        value={member.nama}
                        onChange={(e) =>
                          setIkatanForm((p) => ({
                            ...p,
                            pengurus: p.pengurus.map((item, i) =>
                              i === idx ? { ...item, nama: e.target.value } : item,
                            ),
                          }))
                        }
                        className="md:col-span-5 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                      />
                      <input
                        type="text"
                        disabled={!canEdit}
                        placeholder="Jabatan"
                        value={member.jabatan}
                        onChange={(e) =>
                          setIkatanForm((p) => ({
                            ...p,
                            pengurus: p.pengurus.map((item, i) =>
                              i === idx
                                ? { ...item, jabatan: e.target.value }
                                : item,
                            ),
                          }))
                        }
                        className="md:col-span-4 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                      />
                      <input
                        type="text"
                        disabled={!canEdit}
                        placeholder="Angkatan"
                        value={member.angkatan}
                        onChange={(e) =>
                          setIkatanForm((p) => ({
                            ...p,
                            pengurus: p.pengurus.map((item, i) =>
                              i === idx
                                ? { ...item, angkatan: e.target.value }
                                : item,
                            ),
                          }))
                        }
                        className="md:col-span-3 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 bg-white"
                      />
                    </div>

                    <AdminImageField
                      id={`ikatan-pengurus-foto-${idx}`}
                      label="Foto Profil Pengurus (opsional — kosong = avatar netral)"
                      value={member.foto ?? ''}
                      disabled={!canEdit}
                      onChange={(url) =>
                        setIkatanForm((p) => ({
                          ...p,
                          pengurus: p.pengurus.map((item, i) =>
                            i === idx ? { ...item, foto: url } : item,
                          ),
                        }))
                      }
                      onError={onError}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Kontak & Tautan Pendaftaran */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-slate-200">
              <div>
                <label
                  htmlFor="ikatan-email"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Email Sekretariat
                </label>
                <input
                  id="ikatan-email"
                  type="email"
                  disabled={!canEdit}
                  value={ikatanForm.email}
                  onChange={(e) =>
                    setIkatanForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="alumni.fik@jayabaya.ac.id"
                  className={`w-full px-3 py-2 text-xs font-mono rounded-lg border bg-white ${
                    ikatanErrors.email ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                {ikatanErrors.email && (
                  <p className="text-[11px] text-red-600 mt-1">{ikatanErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ikatan-kontak-label"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Alamat / Label Sekretariat
                </label>
                <input
                  id="ikatan-kontak-label"
                  type="text"
                  disabled={!canEdit}
                  value={ikatanForm.kontakLabel}
                  onChange={(e) =>
                    setIkatanForm((p) => ({ ...p, kontakLabel: e.target.value }))
                  }
                  placeholder="Gedung FIK, Kampus Pulomas"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="ikatan-tautan"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Tautan Pendaftaran (Opsional)
                </label>
                <input
                  id="ikatan-tautan"
                  type="url"
                  disabled={!canEdit}
                  value={ikatanForm.tautanDaftar}
                  onChange={(e) =>
                    setIkatanForm((p) => ({ ...p, tautanDaftar: e.target.value }))
                  }
                  placeholder="https://..."
                  className={`w-full px-3 py-2 text-xs font-mono rounded-lg border bg-white ${
                    ikatanErrors.tautanDaftar ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                {ikatanErrors.tautanDaftar && (
                  <p className="text-[11px] text-red-600 mt-1">
                    {ikatanErrors.tautanDaftar}
                  </p>
                )}
              </div>
            </div>

            {canEdit && (
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingIkatan}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {savingIkatan
                    ? 'Menyimpan...'
                    : 'Simpan Profil Ikatan Alumni'}
                </button>
              </div>
            )}
          </form>
        </section>
      )}
    </div>
  );
}
