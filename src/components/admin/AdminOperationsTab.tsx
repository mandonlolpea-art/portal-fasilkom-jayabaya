// # File tab Proker & Agenda Rapat Admin: kelola program kerja fakultas dan jadwal rapat koordinasi
import { useRef, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type {
  FacultySettingsPayload,
  MeetingAgenda,
  MeetingStatus,
  OrmawaItem,
  WorkProgram,
  WorkProgramStatus,
} from '../../types/faculty';
import {
  validateMeetingAgendaForm,
  validateWorkProgramForm,
} from '../../utils/adminFormValidation';
import type { FieldErrors } from '../../utils/articleStore';
import {
  deleteAdminMeeting,
  deleteAdminWorkProgram,
  saveAdminMeeting,
  saveAdminSettings,
  saveAdminWorkProgram,
} from '../../utils/portalApi';
import { DEFAULT_ORMAWA_ITEMS, sanitizeSlugText } from '../../utils/serverValidation';
import { ResilientImage } from '../ResilientImage';
import {
  AdminImageField,
  AdminSectionHeader,
  type DeleteModalState,
} from './AdminShared';

const PROKER_STATUSES: WorkProgramStatus[] = [
  'Berjalan',
  'Direncanakan',
  'Terlaksana',
];
const MEETING_STATUSES: MeetingStatus[] = ['Direncanakan', 'Terlaksana'];

type OpsSubView = 'semua' | 'proker' | 'rapat' | 'ormawa';

export function AdminOperationsTab({
  workPrograms,
  meetingAgendas,
  settings,
  canEdit,
  onSuccess,
  onError,
  onAskDelete,
}: {
  workPrograms: WorkProgram[];
  meetingAgendas: MeetingAgenda[];
  settings: FacultySettingsPayload;
  canEdit: boolean;
  onSuccess: (msg: string) => Promise<void> | void;
  onError: (msg: string) => void;
  onAskDelete: (req: DeleteModalState) => void;
}) {
  const [subView, setSubView] = useState<OpsSubView>('semua');
  const prokerSectionRef = useRef<HTMLElement | null>(null);
  const meetingSectionRef = useRef<HTMLElement | null>(null);
  const ormawaSectionRef = useRef<HTMLElement | null>(null);

  // State Program Kerja
  const [editingProkerId, setEditingProkerId] = useState<string | undefined>(
    undefined,
  );
  const [prokerForm, setProkerForm] = useState<Omit<WorkProgram, 'id'>>({
    judul: '',
    bidang: 'Akademik',
    tanggal: '',
    status: 'Direncanakan',
    foto: '',
    ringkasan: '',
    penanggungJawab: '',
    targetPeserta: '',
  });
  const [prokerErrors, setProkerErrors] = useState<
    FieldErrors<
      'judul' | 'bidang' | 'tanggal' | 'penanggungJawab' | 'targetPeserta' | 'ringkasan' | 'foto'
    >
  >({});
  const [savingProker, setSavingProker] = useState(false);

  // State Agenda Rapat
  const [editingMeetingId, setEditingMeetingId] = useState<string | undefined>(
    undefined,
  );
  const [meetingForm, setMeetingForm] = useState<Omit<MeetingAgenda, 'id'>>({
    hari: '15',
    bulan: 'Des',
    tahun: '2026',
    judul: '',
    waktu: '09.00 WIB',
    tempat: 'Ruang Rapat Dekanat Lt. 2',
    pemimpin: '',
    ringkas: '',
    status: 'Direncanakan',
  });
  const [meetingErrors, setMeetingErrors] = useState<
    FieldErrors<'hari' | 'bulan' | 'tahun' | 'judul' | 'waktu' | 'tempat' | 'pemimpin' | 'ringkas'>
  >({});
  const [savingMeeting, setSavingMeeting] = useState(false);

  // State Organisasi Mahasiswa (tersimpan di faculty_settings.ormawa)
  const ormawaList: OrmawaItem[] = Array.isArray(settings.ormawa)
    ? settings.ormawa
    : DEFAULT_ORMAWA_ITEMS;
  const [editingOrmawaId, setEditingOrmawaId] = useState<string | undefined>(undefined);
  const [ormawaForm, setOrmawaForm] = useState<Omit<OrmawaItem, 'id'>>({
    singkatan: '',
    nama: '',
    peran: 'Organisasi',
    deskripsi: '',
    logo: '',
    tautan: '',
  });
  const [savingOrmawa, setSavingOrmawa] = useState(false);

  const resetOrmawaForm = () => {
    setEditingOrmawaId(undefined);
    setOrmawaForm({
      singkatan: '',
      nama: '',
      peran: 'Organisasi',
      deskripsi: '',
      logo: '',
      tautan: '',
    });
  };

  const handleSaveOrmawa = async (e: FormEvent) => {
    e.preventDefault();
    const nama = ormawaForm.nama.trim();
    const singkatan = ormawaForm.singkatan.trim() || nama.slice(0, 6).toUpperCase();
    const peran = ormawaForm.peran.trim() || 'Organisasi';
    const deskripsi = ormawaForm.deskripsi.trim();
    const logo = ormawaForm.logo?.trim() || '';
    const tautan = ormawaForm.tautan?.trim() || '';

    if (nama.length < 2) {
      onError('Nama organisasi mahasiswa minimal 2 karakter.');
      return;
    }
    if (deskripsi.length < 6) {
      onError('Deskripsi singkat organisasi minimal 6 karakter.');
      return;
    }
    if (tautan && !/^https?:\/\//i.test(tautan)) {
      onError('Tautan resmi harus diawali https:// atau http://.');
      return;
    }

    setSavingOrmawa(true);
    try {
      const nextId =
        editingOrmawaId ||
        sanitizeSlugText(singkatan || nama) ||
        `ormawa-${Date.now()}`;
      const newItem: OrmawaItem = {
        id: nextId,
        singkatan,
        nama,
        peran,
        deskripsi,
        ...(logo ? { logo } : {}),
        ...(tautan ? { tautan } : {}),
      };
      const nextList = editingOrmawaId
        ? ormawaList.map((item) => (item.id === editingOrmawaId ? newItem : item))
        : [...ormawaList, newItem];

      await saveAdminSettings({
        ...settings,
        ormawa: nextList,
      });
      resetOrmawaForm();
      await onSuccess(
        editingOrmawaId
          ? 'Data organisasi mahasiswa berhasil diperbarui.'
          : 'Organisasi mahasiswa baru berhasil ditambahkan.',
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal menyimpan data Ormawa.');
    } finally {
      setSavingOrmawa(false);
    }
  };

  const resetProkerForm = () => {
    setEditingProkerId(undefined);
    setProkerErrors({});
    setProkerForm({
      judul: '',
      bidang: 'Akademik',
      tanggal: '',
      status: 'Direncanakan',
      foto: '',
      ringkasan: '',
      penanggungJawab: '',
      targetPeserta: '',
    });
  };

  const resetMeetingForm = () => {
    setEditingMeetingId(undefined);
    setMeetingErrors({});
    setMeetingForm({
      hari: '15',
      bulan: 'Des',
      tahun: '2026',
      judul: '',
      waktu: '09.00 WIB',
      tempat: 'Ruang Rapat Dekanat Lt. 2',
      pemimpin: '',
      ringkas: '',
      status: 'Direncanakan',
    });
  };

  const handleSaveProker = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateWorkProgramForm(prokerForm);
    if (Object.keys(errors).length > 0) {
      setProkerErrors(errors);
      onError('Mohon lengkapi kolom Program Kerja yang bertanda merah.');
      return;
    }
    setProkerErrors({});
    setSavingProker(true);
    try {
      const wasEditing = Boolean(editingProkerId);
      await saveAdminWorkProgram(prokerForm, editingProkerId);
      resetProkerForm();
      await onSuccess(
        wasEditing
          ? 'Program kerja berhasil diperbarui.'
          : 'Program kerja baru berhasil ditambahkan.',
      );
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Gagal menyimpan program kerja.',
      );
    } finally {
      setSavingProker(false);
    }
  };

  const handleSaveMeeting = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateMeetingAgendaForm(meetingForm);
    if (Object.keys(errors).length > 0) {
      setMeetingErrors(errors);
      onError('Mohon lengkapi kolom Agenda Rapat yang bertanda merah.');
      return;
    }
    setMeetingErrors({});
    setSavingMeeting(true);
    try {
      const wasEditing = Boolean(editingMeetingId);
      await saveAdminMeeting(meetingForm, editingMeetingId);
      resetMeetingForm();
      await onSuccess(
        wasEditing
          ? 'Agenda rapat berhasil diperbarui.'
          : 'Agenda rapat baru berhasil ditambahkan.',
      );
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Gagal menyimpan agenda rapat.',
      );
    } finally {
      setSavingMeeting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 px-2">
          Tampilkan Bagian:
        </span>
        {(
          [
            { id: 'semua', label: 'Semua Bagian (3)' },
            { id: 'proker', label: `Program Kerja (${workPrograms.length})` },
            { id: 'rapat', label: `Agenda Rapat (${meetingAgendas.length})` },
            { id: 'ormawa', label: `Ormawa (${ormawaList.length})` },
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

      {/* 1. Admin — Program Kerja Fakultas */}
      {(subView === 'semua' || subView === 'proker') && (
        <section
          ref={prokerSectionRef}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <AdminSectionHeader
            title="Admin — Program Kerja Fakultas"
            description="Kelola agenda unggulan, pelatihan, pengabdian, dan kegiatan semester berjalan."
            badgeText={`${workPrograms.length} program`}
          />

          {canEdit && (
            <form
              onSubmit={handleSaveProker}
              noValidate
              className="space-y-4 pb-5 border-b border-slate-200"
            >
              {editingProkerId && (
                <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-[#0e224d]">
                  Sedang mengubah program kerja: <strong>{prokerForm.judul}</strong>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5">
                  <label
                    htmlFor="proker-judul"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Judul Program Kerja
                  </label>
                  <input
                    id="proker-judul"
                    type="text"
                    value={prokerForm.judul}
                    onChange={(e) =>
                      setProkerForm((p) => ({ ...p, judul: e.target.value }))
                    }
                    placeholder="Contoh: Jayabaya Tech Day 2027"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      prokerErrors.judul ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {prokerErrors.judul && (
                    <p className="text-[11px] text-red-600 mt-1">{prokerErrors.judul}</p>
                  )}
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="proker-bidang"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Bidang
                  </label>
                  <input
                    id="proker-bidang"
                    type="text"
                    value={prokerForm.bidang}
                    onChange={(e) =>
                      setProkerForm((p) => ({ ...p, bidang: e.target.value }))
                    }
                    placeholder="Akademik / Kemahasiswaan"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      prokerErrors.bidang ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {prokerErrors.bidang && (
                    <p className="text-[11px] text-red-600 mt-1">{prokerErrors.bidang}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="proker-tanggal"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tanggal Pelaksanaan
                  </label>
                  <input
                    id="proker-tanggal"
                    type="text"
                    value={prokerForm.tanggal}
                    onChange={(e) =>
                      setProkerForm((p) => ({ ...p, tanggal: e.target.value }))
                    }
                    placeholder="5 Desember 2026"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      prokerErrors.tanggal ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {prokerErrors.tanggal && (
                    <p className="text-[11px] text-red-600 mt-1">{prokerErrors.tanggal}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="proker-status"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="proker-status"
                    value={prokerForm.status}
                    onChange={(e) =>
                      setProkerForm((p) => ({
                        ...p,
                        status: e.target.value as WorkProgramStatus,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    {PROKER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-6">
                  <label
                    htmlFor="proker-pj"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Penanggung Jawab
                  </label>
                  <input
                    id="proker-pj"
                    type="text"
                    value={prokerForm.penanggungJawab}
                    onChange={(e) =>
                      setProkerForm((p) => ({
                        ...p,
                        penanggungJawab: e.target.value,
                      }))
                    }
                    placeholder="Ketua Prodi S1 Sistem Informasi"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      prokerErrors.penanggungJawab ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {prokerErrors.penanggungJawab && (
                    <p className="text-[11px] text-red-600 mt-1">
                      {prokerErrors.penanggungJawab}
                    </p>
                  )}
                </div>

                <div className="md:col-span-6">
                  <label
                    htmlFor="proker-peserta"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Target Peserta
                  </label>
                  <input
                    id="proker-peserta"
                    type="text"
                    value={prokerForm.targetPeserta}
                    onChange={(e) =>
                      setProkerForm((p) => ({
                        ...p,
                        targetPeserta: e.target.value,
                      }))
                    }
                    placeholder="Mahasiswa FIK & Mitra Industri"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      prokerErrors.targetPeserta ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {prokerErrors.targetPeserta && (
                    <p className="text-[11px] text-red-600 mt-1">
                      {prokerErrors.targetPeserta}
                    </p>
                  )}
                </div>

                <div className="md:col-span-12">
                  <label
                    htmlFor="proker-ringkasan"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Ringkasan Program Kerja (min. 10 karakter)
                  </label>
                  <textarea
                    id="proker-ringkasan"
                    rows={2}
                    value={prokerForm.ringkasan}
                    onChange={(e) =>
                      setProkerForm((p) => ({ ...p, ringkasan: e.target.value }))
                    }
                    placeholder="Uraian singkat tujuan dan pelaksanaan kegiatan..."
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      prokerErrors.ringkasan ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {prokerErrors.ringkasan && (
                    <p className="text-[11px] text-red-600 mt-1">
                      {prokerErrors.ringkasan}
                    </p>
                  )}
                </div>
              </div>

              <AdminImageField
                id="proker-foto-url"
                label="Foto Dokumentasi Program Kerja (Opsional)"
                value={prokerForm.foto}
                error={prokerErrors.foto}
                onChange={(url) => setProkerForm((p) => ({ ...p, foto: url }))}
                onError={onError}
              />

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingProker}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {savingProker
                      ? 'Menyimpan...'
                      : editingProkerId
                        ? 'Perbarui Program Kerja'
                        : 'Tambah Program Kerja'}
                  </span>
                </button>
                {editingProkerId && (
                  <button
                    type="button"
                    onClick={resetProkerForm}
                    className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg cursor-pointer"
                  >
                    Batal Ubah
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-200">
            {workPrograms.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Belum ada program kerja tersimpan.
              </p>
            ) : (
              workPrograms.map((pk) => (
                <div
                  key={pk.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                      <ResilientImage
                        src={pk.foto}
                        alt={pk.judul}
                        className="w-full h-full object-cover"
                        fallbackTitle="Tanpa foto"
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-[#1e56d9]">
                          {pk.bidang}
                        </span>{' '}
                        ·{' '}
                        <span className="font-mono tabular-nums">{pk.tanggal}</span>{' '}
                        ·{' '}
                        <span className="font-semibold text-slate-700">
                          {pk.status}
                        </span>
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        {pk.judul}
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-1">
                        {pk.ringkasan}
                      </p>
                    </div>
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProkerId(pk.id);
                          setProkerErrors({});
                          setProkerForm({
                            judul: pk.judul,
                            bidang: pk.bidang,
                            tanggal: pk.tanggal,
                            status: pk.status,
                            foto: pk.foto,
                            ringkasan: pk.ringkasan,
                            penanggungJawab: pk.penanggungJawab,
                            targetPeserta: pk.targetPeserta,
                          });
                          prokerSectionRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          });
                        }}
                        aria-label={`Ubah '${pk.judul}'`}
                        className="p-1.5 rounded border border-slate-200 text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAskDelete({
                            title: 'Hapus program kerja ini?',
                            description: `Program kerja "${pk.judul}" akan dihapus permanen dari database.`,
                            onConfirm: async () => {
                              await deleteAdminWorkProgram(pk.id);
                              if (editingProkerId === pk.id) {
                                resetProkerForm();
                              }
                              await onSuccess('Program kerja berhasil dihapus.');
                            },
                          })
                        }
                        aria-label={`Hapus '${pk.judul}'`}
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
      )}

      {/* 2. Admin — Agenda Rapat Fakultas */}
      {(subView === 'semua' || subView === 'rapat') && (
        <section
          ref={meetingSectionRef}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <AdminSectionHeader
            title="Admin — Agenda Rapat Fakultas"
            description="Jadwal rapat pimpinan, evaluasi mutu, dan koordinasi program studi."
            badgeText={`${meetingAgendas.length} agenda`}
          />

          {canEdit && (
            <form
              onSubmit={handleSaveMeeting}
              noValidate
              className="space-y-3 pb-5 border-b border-slate-200"
            >
              {editingMeetingId && (
                <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-[#0e224d]">
                  Sedang mengubah agenda rapat: <strong>{meetingForm.judul}</strong>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-2">
                  <label
                    htmlFor="rapat-hari"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tanggal (Hari)
                  </label>
                  <input
                    id="rapat-hari"
                    type="text"
                    value={meetingForm.hari}
                    onChange={(e) =>
                      setMeetingForm((p) => ({ ...p, hari: e.target.value }))
                    }
                    placeholder="10"
                    className={`w-full px-3 py-2 text-xs font-mono rounded-lg border ${
                      meetingErrors.hari ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {meetingErrors.hari && (
                    <p className="text-[11px] text-red-600 mt-1">{meetingErrors.hari}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="rapat-bulan"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Bulan
                  </label>
                  <input
                    id="rapat-bulan"
                    type="text"
                    value={meetingForm.bulan}
                    onChange={(e) =>
                      setMeetingForm((p) => ({ ...p, bulan: e.target.value }))
                    }
                    placeholder="Nov"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      meetingErrors.bulan ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {meetingErrors.bulan && (
                    <p className="text-[11px] text-red-600 mt-1">{meetingErrors.bulan}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="rapat-tahun"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tahun
                  </label>
                  <input
                    id="rapat-tahun"
                    type="text"
                    value={meetingForm.tahun}
                    onChange={(e) =>
                      setMeetingForm((p) => ({ ...p, tahun: e.target.value }))
                    }
                    placeholder="2026"
                    className={`w-full px-3 py-2 text-xs font-mono rounded-lg border ${
                      meetingErrors.tahun ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {meetingErrors.tahun && (
                    <p className="text-[11px] text-red-600 mt-1">{meetingErrors.tahun}</p>
                  )}
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="rapat-judul"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Judul Agenda Rapat
                  </label>
                  <input
                    id="rapat-judul"
                    type="text"
                    value={meetingForm.judul}
                    onChange={(e) =>
                      setMeetingForm((p) => ({ ...p, judul: e.target.value }))
                    }
                    placeholder="Rapat Koordinasi Dekanat"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      meetingErrors.judul ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {meetingErrors.judul && (
                    <p className="text-[11px] text-red-600 mt-1">{meetingErrors.judul}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="rapat-status"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="rapat-status"
                    value={meetingForm.status}
                    onChange={(e) =>
                      setMeetingForm((p) => ({
                        ...p,
                        status: e.target.value as MeetingStatus,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    {MEETING_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="rapat-waktu"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Waktu
                  </label>
                  <input
                    id="rapat-waktu"
                    type="text"
                    value={meetingForm.waktu}
                    onChange={(e) =>
                      setMeetingForm((p) => ({ ...p, waktu: e.target.value }))
                    }
                    placeholder="09.00 WIB"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      meetingErrors.waktu ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {meetingErrors.waktu && (
                    <p className="text-[11px] text-red-600 mt-1">{meetingErrors.waktu}</p>
                  )}
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="rapat-tempat"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tempat
                  </label>
                  <input
                    id="rapat-tempat"
                    type="text"
                    value={meetingForm.tempat}
                    onChange={(e) =>
                      setMeetingForm((p) => ({ ...p, tempat: e.target.value }))
                    }
                    placeholder="Ruang Rapat Dekanat Lt. 2"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      meetingErrors.tempat ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {meetingErrors.tempat && (
                    <p className="text-[11px] text-red-600 mt-1">{meetingErrors.tempat}</p>
                  )}
                </div>

                <div className="md:col-span-5">
                  <label
                    htmlFor="rapat-pemimpin"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Pemimpin Rapat
                  </label>
                  <input
                    id="rapat-pemimpin"
                    type="text"
                    value={meetingForm.pemimpin}
                    onChange={(e) =>
                      setMeetingForm((p) => ({ ...p, pemimpin: e.target.value }))
                    }
                    placeholder="Nama pimpinan rapat"
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      meetingErrors.pemimpin ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {meetingErrors.pemimpin && (
                    <p className="text-[11px] text-red-600 mt-1">{meetingErrors.pemimpin}</p>
                  )}
                </div>

                <div className="md:col-span-12">
                  <label
                    htmlFor="rapat-ringkas"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Pokok Pembahasan (min. 8 karakter)
                  </label>
                  <textarea
                    id="rapat-ringkas"
                    rows={2}
                    value={meetingForm.ringkas}
                    onChange={(e) =>
                      setMeetingForm((p) => ({ ...p, ringkas: e.target.value }))
                    }
                    placeholder="Ringkasan agenda dan keputusan rapat..."
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      meetingErrors.ringkas ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {meetingErrors.ringkas && (
                    <p className="text-[11px] text-red-600 mt-1">{meetingErrors.ringkas}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingMeeting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {savingMeeting
                      ? 'Menyimpan...'
                      : editingMeetingId
                        ? 'Perbarui Agenda Rapat'
                        : 'Tambah Agenda Rapat'}
                  </span>
                </button>
                {editingMeetingId && (
                  <button
                    type="button"
                    onClick={resetMeetingForm}
                    className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg cursor-pointer"
                  >
                    Batal Ubah
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-200">
            {meetingAgendas.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Belum ada agenda rapat tersimpan.
              </p>
            ) : (
              meetingAgendas.map((ag) => (
                <div
                  key={ag.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs text-slate-500">
                      <span className="font-mono tabular-nums font-semibold text-[#1e56d9]">
                        {ag.hari} {ag.bulan} {ag.tahun}
                      </span>{' '}
                      · {ag.waktu} · {ag.tempat} ·{' '}
                      <span className="font-semibold text-slate-700">
                        {ag.status}
                      </span>
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {ag.judul}
                    </p>
                    <p className="text-xs text-slate-600">
                      Pimpinan: {ag.pemimpin} — {ag.ringkas}
                    </p>
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMeetingId(ag.id);
                          setMeetingErrors({});
                          setMeetingForm({
                            hari: ag.hari,
                            bulan: ag.bulan,
                            tahun: ag.tahun,
                            judul: ag.judul,
                            waktu: ag.waktu,
                            tempat: ag.tempat,
                            pemimpin: ag.pemimpin,
                            ringkas: ag.ringkas,
                            status: ag.status,
                          });
                          meetingSectionRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          });
                        }}
                        aria-label={`Ubah '${ag.judul}'`}
                        className="p-1.5 rounded border border-slate-200 text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAskDelete({
                            title: 'Hapus agenda rapat ini?',
                            description: `Agenda "${ag.judul}" (${ag.hari} ${ag.bulan} ${ag.tahun}) akan dihapus permanen.`,
                            onConfirm: async () => {
                              await deleteAdminMeeting(ag.id);
                              if (editingMeetingId === ag.id) {
                                resetMeetingForm();
                              }
                              await onSuccess('Agenda rapat berhasil dihapus.');
                            },
                          })
                        }
                        aria-label={`Hapus '${ag.judul}'`}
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
      )}

      {/* 3. Admin — Organisasi Mahasiswa (Ormawa) */}
      {(subView === 'semua' || subView === 'ormawa') && (
        <section
          ref={ormawaSectionRef}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <AdminSectionHeader
            title="Admin — Organisasi Mahasiswa (Ormawa)"
            description="Kelola daftar SEMA, BPM, HMSI, atau organisasi lainnya yang tampil di halaman /ormawa."
            badgeText={`${ormawaList.length} organisasi`}
          />

          {canEdit && (
            <form
              onSubmit={handleSaveOrmawa}
              className="space-y-4 pb-5 border-b border-slate-200"
            >
              {editingOrmawaId && (
                <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-[#0e224d]">
                  Sedang mengubah organisasi: <strong>{ormawaForm.nama}</strong>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-2">
                  <label
                    htmlFor="ormawa-singkatan"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Singkatan
                  </label>
                  <input
                    id="ormawa-singkatan"
                    type="text"
                    maxLength={16}
                    value={ormawaForm.singkatan}
                    onChange={(e) =>
                      setOrmawaForm((p) => ({ ...p, singkatan: e.target.value.toUpperCase() }))
                    }
                    placeholder="SEMA"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="ormawa-nama"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Nama Organisasi
                  </label>
                  <input
                    id="ormawa-nama"
                    type="text"
                    required
                    value={ormawaForm.nama}
                    onChange={(e) =>
                      setOrmawaForm((p) => ({ ...p, nama: e.target.value }))
                    }
                    placeholder="Senat Mahasiswa"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="ormawa-peran"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Peran / Jenis
                  </label>
                  <input
                    id="ormawa-peran"
                    type="text"
                    value={ormawaForm.peran}
                    onChange={(e) =>
                      setOrmawaForm((p) => ({ ...p, peran: e.target.value }))
                    }
                    placeholder="Legislatif"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="ormawa-tautan"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tautan Resmi (Opsional)
                  </label>
                  <input
                    id="ormawa-tautan"
                    type="url"
                    value={ormawaForm.tautan ?? ''}
                    onChange={(e) =>
                      setOrmawaForm((p) => ({ ...p, tautan: e.target.value }))
                    }
                    placeholder="https://instagram.com/..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>

                <div className="md:col-span-12">
                  <label
                    htmlFor="ormawa-deskripsi"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Deskripsi Singkat (1 kalimat, maks. 180 karakter)
                  </label>
                  <input
                    id="ormawa-deskripsi"
                    type="text"
                    required
                    maxLength={180}
                    value={ormawaForm.deskripsi}
                    onChange={(e) =>
                      setOrmawaForm((p) => ({ ...p, deskripsi: e.target.value }))
                    }
                    placeholder="Penyalur aspirasi dan koordinasi kemahasiswaan FIK."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <AdminImageField
                id="ormawa-logo-url"
                label="Logo Organisasi (Opsional — kosongkan untuk memakai Logo Universitas Jayabaya)"
                value={ormawaForm.logo ?? ''}
                onChange={(url) => setOrmawaForm((p) => ({ ...p, logo: url }))}
                onError={onError}
              />

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingOrmawa}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {savingOrmawa
                      ? 'Menyimpan...'
                      : editingOrmawaId
                        ? 'Perbarui Ormawa'
                        : 'Tambah Ormawa'}
                  </span>
                </button>
                {editingOrmawaId && (
                  <button
                    type="button"
                    onClick={resetOrmawaForm}
                    className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg cursor-pointer"
                  >
                    Batal Ubah
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-200">
            {ormawaList.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Belum ada organisasi mahasiswa tersimpan.
              </p>
            ) : (
              ormawaList.map((org) => (
                <div
                  key={org.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 p-1.5 flex items-center justify-center shrink-0">
                      {org.logo ? (
                        <ResilientImage
                          src={org.logo}
                          alt={org.nama}
                          className="w-full h-full object-contain"
                          fallbackTitle={org.singkatan}
                        />
                      ) : (
                        <img
                          src="/images/logo-unjaya.png"
                          alt={org.nama}
                          className="w-full h-full object-contain"
                        />
                      )}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs text-slate-500">
                        <span className="font-mono font-bold text-[#1e56d9]">
                          {org.singkatan}
                        </span>{' '}
                        · {org.peran}
                        {org.tautan ? ' · Ada tautan resmi' : ''}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {org.nama}
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-1">
                        {org.deskripsi}
                      </p>
                    </div>
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingOrmawaId(org.id);
                          setOrmawaForm({
                            singkatan: org.singkatan,
                            nama: org.nama,
                            peran: org.peran,
                            deskripsi: org.deskripsi,
                            logo: org.logo ?? '',
                            tautan: org.tautan ?? '',
                          });
                          ormawaSectionRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          });
                        }}
                        aria-label={`Ubah '${org.nama}'`}
                        className="p-1.5 rounded border border-slate-200 text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAskDelete({
                            title: 'Hapus organisasi ini?',
                            description: `Organisasi "${org.nama}" akan dihapus dari halaman /ormawa.`,
                            onConfirm: async () => {
                              await saveAdminSettings({
                                ...settings,
                                ormawa: ormawaList.filter((item) => item.id !== org.id),
                              });
                              if (editingOrmawaId === org.id) resetOrmawaForm();
                              await onSuccess('Organisasi mahasiswa berhasil dihapus.');
                            },
                          })
                        }
                        aria-label={`Hapus '${org.nama}'`}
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
      )}
    </div>
  );
}
