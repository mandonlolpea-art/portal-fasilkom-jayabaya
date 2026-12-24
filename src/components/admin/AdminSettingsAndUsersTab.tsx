// # File tab Pengaturan Profil & Pengelola Akun Admin (termasuk pembuatan sandi & reset sandi akun admin/viewer oleh Master)
import { Fragment, useEffect, useState, type FormEvent } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { setMasterSessionToken } from '../../lib/firebase';
import type {
  AdminUserRecord,
  FacultyHighlightStatInput,
  FacultySettingsPayload,
  UserRole,
} from '../../types/faculty';
import {
  validateAdminInviteForm,
  validateFacultySettingsForm,
  validatePasswordResetForm,
} from '../../utils/adminFormValidation';
import type { FieldErrors } from '../../utils/articleStore';
import {
  addAuthorizedAdmin,
  deleteAuthorizedAdmin,
  fetchAdminMasterInfo,
  saveAdminSettings,
  updateAdminMasterCredential,
  updateAuthorizedAdminPassword,
  updateAuthorizedAdminRole,
  type AdminMasterInfoResponse,
} from '../../utils/portalApi';
import { AdminSectionHeader, type DeleteModalState } from './AdminShared';

export function AdminSettingsTab({
  settings,
  canEdit,
  onSuccess,
  onError,
}: {
  settings: FacultySettingsPayload;
  canEdit: boolean;
  onSuccess: (msg: string) => Promise<void> | void;
  onError: (msg: string) => void;
}) {
  const [highlights, setHighlights] = useState<FacultyHighlightStatInput[]>(
    settings.highlights,
  );
  const [profile, setProfile] = useState(settings.profile);
  const [visi, setVisi] = useState(settings.visi);
  const [misiText, setMisiText] = useState(settings.misi.join('\n'));
  const [goalsText, setGoalsText] = useState(settings.goals.join('\n'));
  const [contactInfo, setContactInfo] = useState(settings.contactInfo);
  const [formErrors, setFormErrors] = useState<
    FieldErrors<
      | 'highlights'
      | 'namaResmi'
      | 'universitas'
      | 'akreditasiInstitusi'
      | 'visi'
      | 'misiText'
      | 'goalsText'
      | 'email'
      | 'telepon'
      | 'alamat'
    >
  >({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setHighlights(settings.highlights);
    setProfile(settings.profile);
    setVisi(settings.visi);
    setMisiText(settings.misi.join('\n'));
    setGoalsText(settings.goals.join('\n'));
    setContactInfo(settings.contactInfo);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateFacultySettingsForm({
      highlights,
      namaResmi: profile.namaResmi,
      universitas: profile.universitas,
      akreditasiInstitusi: profile.akreditasiInstitusi,
      visi,
      misiText,
      goalsText,
      email: contactInfo.email,
      telepon: contactInfo.telepon,
      alamat: contactInfo.alamat,
    });
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      onError('Mohon periksa kolom pengaturan fakultas yang bertanda merah.');
      return;
    }
    setFormErrors({});
    setSaving(true);
    try {
      await saveAdminSettings({
        highlights,
        profile,
        visi: visi.trim(),
        misi: misiText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        goals: goalsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        academicCalendarMeta: settings.academicCalendarMeta,
        contactInfo,
        heroConfig: settings.heroConfig,
        ikatanAlumni: settings.ikatanAlumni,
      });
      await onSuccess('Pengaturan profil, statistik, dan kontak berhasil disimpan.');
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Gagal menyimpan pengaturan fakultas.',
      );
    } finally {
      setSaving(false);
    }
  };

  const addHighlightRow = () => {
    if (highlights.length >= 6) return;
    setHighlights((prev) => [
      ...prev,
      {
        angka: '0',
        label: 'Indikator Baru',
        keterangan: 'Deskripsi singkat pencapaian fakultas.',
        target: 'sistem-informasi',
      },
    ]);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* 1. Admin — Sorotan Angka Hero */}
      <section className="bg-white border border-slate-300/80 shadow-[0_10px_24px_-18px_rgba(11,31,80,0.22)] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 -mx-6 -mt-6 px-6 py-4 bg-gradient-to-r from-[#0b1e49] to-[#122f6e] border-b border-white/10 rounded-t-xl">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
              Bagian 1 — Sorotan Angka Beranda
            </h2>
            <p className="text-xs text-blue-100/82 mt-0.5 leading-relaxed">
              Mengubah angka jumlah program studi, dosen, atau SKS pada kartu statistik di Hero Beranda.
            </p>
          </div>
          {canEdit && highlights.length < 6 && (
            <button
              type="button"
              onClick={addHighlightRow}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#091533] bg-[#f5b82e] hover:bg-[#ffc642] rounded-lg cursor-pointer shrink-0 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tambah Kartu</span>
            </button>
          )}
        </div>

        {formErrors.highlights && (
          <p className="text-xs text-red-600">{formErrors.highlights}</p>
        )}

        <div className="space-y-3">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50/70"
            >
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Angka
                </label>
                <input
                  type="text"
                  value={item.angka}
                  disabled={!canEdit}
                  onChange={(e) =>
                    setHighlights((prev) =>
                      prev.map((h, i) =>
                        i === idx ? { ...h, angka: e.target.value } : h,
                      ),
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-slate-300 bg-white"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Label
                </label>
                <input
                  type="text"
                  value={item.label}
                  disabled={!canEdit}
                  onChange={(e) =>
                    setHighlights((prev) =>
                      prev.map((h, i) =>
                        i === idx ? { ...h, label: e.target.value } : h,
                      ),
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Keterangan
                </label>
                <input
                  type="text"
                  value={item.keterangan}
                  disabled={!canEdit}
                  onChange={(e) =>
                    setHighlights((prev) =>
                      prev.map((h, i) =>
                        i === idx ? { ...h, keterangan: e.target.value } : h,
                      ),
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Tautan Target
                </label>
                <select
                  value={item.target}
                  disabled={!canEdit}
                  onChange={(e) =>
                    setHighlights((prev) =>
                      prev.map((h, i) =>
                        i === idx
                          ? {
                              ...h,
                              target: e.target.value as
                                | 'sistem-informasi'
                                | 'dosen',
                            }
                          : h,
                      ),
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                >
                  <option value="sistem-informasi">Prodi SI</option>
                  <option value="dosen">Direktori Dosen</option>
                </select>
              </div>
              <div className="md:col-span-1 flex items-end justify-end">
                {canEdit && highlights.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Hapus indikator ${item.label}`}
                    onClick={() =>
                      setHighlights((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-1.5 rounded border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Admin — Identitas Fakultas & Visi/Misi/Tujuan */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <AdminSectionHeader
          title="Bagian 2 — Identitas Resmi, Visi, Misi & Tujuan Fakultas"
          description="Menyesuaikan informasi profil fakultas, akreditasi institusi, visi, misi, dan tujuan strategis."
          badgeText="Bagian 2 dari 3"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="set-nama-resmi"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nama Resmi Fakultas
            </label>
            <input
              id="set-nama-resmi"
              type="text"
              value={profile.namaResmi}
              disabled={!canEdit}
              onChange={(e) =>
                setProfile((p) => ({ ...p, namaResmi: e.target.value }))
              }
              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                formErrors.namaResmi ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {formErrors.namaResmi && (
              <p className="text-[11px] text-red-600 mt-1">{formErrors.namaResmi}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="set-singkatan"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Singkatan
            </label>
            <input
              id="set-singkatan"
              type="text"
              value={profile.singkatan}
              disabled={!canEdit}
              onChange={(e) =>
                setProfile((p) => ({ ...p, singkatan: e.target.value }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="set-universitas"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nama Universitas
            </label>
            <input
              id="set-universitas"
              type="text"
              value={profile.universitas}
              disabled={!canEdit}
              onChange={(e) =>
                setProfile((p) => ({ ...p, universitas: e.target.value }))
              }
              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                formErrors.universitas ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {formErrors.universitas && (
              <p className="text-[11px] text-red-600 mt-1">
                {formErrors.universitas}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="set-akreditasi"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Akreditasi Institusi
            </label>
            <input
              id="set-akreditasi"
              type="text"
              value={profile.akreditasiInstitusi}
              disabled={!canEdit}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  akreditasiInstitusi: e.target.value,
                }))
              }
              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                formErrors.akreditasiInstitusi ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {formErrors.akreditasiInstitusi && (
              <p className="text-[11px] text-red-600 mt-1">
                {formErrors.akreditasiInstitusi}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="set-sk"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nomor SK Akreditasi
            </label>
            <input
              id="set-sk"
              type="text"
              value={profile.skInstitusi}
              disabled={!canEdit}
              onChange={(e) =>
                setProfile((p) => ({ ...p, skInstitusi: e.target.value }))
              }
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300"
            />
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="set-kampus"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Lokasi Kampus
            </label>
            <input
              id="set-kampus"
              type="text"
              value={profile.kampus}
              disabled={!canEdit}
              onChange={(e) =>
                setProfile((p) => ({ ...p, kampus: e.target.value }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="set-visi"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Visi Fakultas
            </label>
            <textarea
              id="set-visi"
              rows={2}
              value={visi}
              disabled={!canEdit}
              onChange={(e) => setVisi(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                formErrors.visi ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {formErrors.visi && (
              <p className="text-[11px] text-red-600 mt-1">{formErrors.visi}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="set-misi"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Misi Fakultas (1 butir per baris)
            </label>
            <textarea
              id="set-misi"
              rows={4}
              value={misiText}
              disabled={!canEdit}
              onChange={(e) => setMisiText(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                formErrors.misiText ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {formErrors.misiText && (
              <p className="text-[11px] text-red-600 mt-1">{formErrors.misiText}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="set-goals"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Tujuan Strategis (1 butir per baris)
            </label>
            <textarea
              id="set-goals"
              rows={4}
              value={goalsText}
              disabled={!canEdit}
              onChange={(e) => setGoalsText(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                formErrors.goalsText ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {formErrors.goalsText && (
              <p className="text-[11px] text-red-600 mt-1">{formErrors.goalsText}</p>
            )}
          </div>
        </div>
      </section>

      {/* 3. Admin — Informasi Kontak Resmi */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <AdminSectionHeader
          title="Bagian 3 — Informasi Kontak Sekretariat (Halaman Kontak & Footer)"
          description="Email resmi, nomor telepon, jam layanan, dan alamat kampus yang tampil pada situs publik."
          badgeText="Bagian 3 dari 3"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="set-email"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Email Resmi
            </label>
            <input
              id="set-email"
              type="email"
              value={contactInfo.email}
              disabled={!canEdit}
              onChange={(e) =>
                setContactInfo((p) => ({ ...p, email: e.target.value }))
              }
              className={`w-full px-3 py-2 text-xs font-mono rounded-lg border ${
                formErrors.email ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {formErrors.email && (
              <p className="text-[11px] text-red-600 mt-1">{formErrors.email}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="set-telepon"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nomor Telepon
            </label>
            <input
              id="set-telepon"
              type="text"
              value={contactInfo.telepon}
              disabled={!canEdit}
              onChange={(e) =>
                setContactInfo((p) => ({ ...p, telepon: e.target.value }))
              }
              className={`w-full px-3 py-2 text-xs font-mono rounded-lg border ${
                formErrors.telepon ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {formErrors.telepon && (
              <p className="text-[11px] text-red-600 mt-1">{formErrors.telepon}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="set-jam"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Jam Layanan
            </label>
            <input
              id="set-jam"
              type="text"
              value={contactInfo.jamLayanan}
              disabled={!canEdit}
              onChange={(e) =>
                setContactInfo((p) => ({ ...p, jamLayanan: e.target.value }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label
              htmlFor="set-alamat"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Alamat Kampus
            </label>
            <input
              id="set-alamat"
              type="text"
              value={contactInfo.alamat}
              disabled={!canEdit}
              onChange={(e) =>
                setContactInfo((p) => ({ ...p, alamat: e.target.value }))
              }
              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                formErrors.alamat ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {formErrors.alamat && (
              <p className="text-[11px] text-red-600 mt-1">{formErrors.alamat}</p>
            )}
          </div>
        </div>

        {canEdit && (
          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}
            </button>
          </div>
        )}
      </section>
    </form>
  );
}

export function AdminUsersTab({
  admins,
  currentUser,
  isMasterAccount = false,
  onSuccess,
  onError,
  onAskDelete,
}: {
  admins: AdminUserRecord[];
  currentUser: AdminUserRecord;
  isMasterAccount?: boolean;
  onSuccess: (msg: string) => Promise<void> | void;
  onError: (msg: string) => void;
  onAskDelete: (req: DeleteModalState) => void;
}) {
  const canManage = currentUser.role === 'admin';
  // Hanya Akun Master utama yang boleh mengubah kredensial Master serta membuat/mengatur/menghapus akun admin lain
  const canManageAccounts = canManage && isMasterAccount;
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<UserRole>('admin');
  const [invitePassword, setInvitePassword] = useState('');
  const [showInvitePw, setShowInvitePw] = useState(false);
  const [inviteErrors, setInviteErrors] = useState<
    FieldErrors<'email' | 'displayName' | 'password'>
  >({});
  const [saving, setSaving] = useState(false);

  const [resetTargetId, setResetTargetId] = useState<number | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');
  const [showResetPw, setShowResetPw] = useState(false);
  const [resetErrors, setResetErrors] = useState<
    FieldErrors<'password' | 'confirmPassword'>
  >({});
  const [savingReset, setSavingReset] = useState(false);

  const [masterInfo, setMasterInfo] = useState<AdminMasterInfoResponse | null>(null);
  const [masterEmail, setMasterEmail] = useState('');
  const [masterPassword, setMasterPassword] = useState('');
  const [masterConfirm, setMasterConfirm] = useState('');
  const [showMasterPw, setShowMasterPw] = useState(false);
  const [masterError, setMasterError] = useState<string | null>(null);
  const [savingMaster, setSavingMaster] = useState(false);

  useEffect(() => {
    if (!canManageAccounts) return;
    let active = true;
    void fetchAdminMasterInfo()
      .then((info) => {
        if (!active) return;
        setMasterInfo(info);
        setMasterEmail(info.email);
      })
      .catch(() => {
        // Abaikan bila bukan Akun Master atau tidak memiliki akses info kredensial
      });
    return () => {
      active = false;
    };
  }, [canManageAccounts]);

  const handleSaveMasterCredential = async (e: FormEvent) => {
    e.preventDefault();
    setMasterError(null);
    if (!masterEmail.trim() || !masterEmail.includes('@')) {
      setMasterError('Masukkan alamat email Akun Master yang valid.');
      onError('Masukkan alamat email Akun Master yang valid.');
      return;
    }
    if (masterPassword.length < 8) {
      setMasterError('Kata sandi baru minimal 8 karakter.');
      onError('Kata sandi baru minimal 8 karakter.');
      return;
    }
    if (masterPassword !== masterConfirm) {
      setMasterError('Konfirmasi kata sandi tidak cocok.');
      onError('Konfirmasi kata sandi Akun Master tidak cocok.');
      return;
    }
    setSavingMaster(true);
    try {
      const updated = await updateAdminMasterCredential({
        email: masterEmail,
        password: masterPassword,
        confirmPassword: masterConfirm,
      });
      if (updated.token) {
        setMasterSessionToken(updated.token);
      }
      setMasterPassword('');
      setMasterConfirm('');
      setMasterInfo((prev) =>
        prev
          ? { ...prev, configured: true, source: 'db', email: updated.email }
          : prev,
      );
      await onSuccess(
        `Kredensial Akun Master (${updated.email}) berhasil diperbarui & dienkripsi.`,
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal memperbarui kredensial Akun Master.';
      setMasterError(msg);
      onError(msg);
    } finally {
      setSavingMaster(false);
    }
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateAdminInviteForm({
      email,
      displayName,
      password: invitePassword,
    });
    if (Object.keys(errors).length > 0) {
      setInviteErrors(errors);
      onError('Periksa kembali alamat email, nama, atau kata sandi akun baru.');
      return;
    }
    setInviteErrors({});
    setSaving(true);
    try {
      await addAuthorizedAdmin({
        email,
        displayName,
        role,
        password: invitePassword || undefined,
      });
      setEmail('');
      setDisplayName('');
      setInvitePassword('');
      setRole('admin');
      await onSuccess(
        invitePassword
          ? 'Akun pengelola baru beserta kata sandinya berhasil dibuat.'
          : 'Email pengelola berhasil ditambahkan ke daftar izin admin.',
      );
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Gagal menambahkan akun pengelola.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRoleToggle = async (target: AdminUserRecord) => {
    const nextRole: UserRole = target.role === 'admin' ? 'viewer' : 'admin';
    try {
      await updateAuthorizedAdminRole(target.id, nextRole);
      await onSuccess(
        `Peran ${target.email} diubah menjadi ${
          nextRole === 'admin' ? 'Admin Penuh' : 'Viewer'
        }.`,
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal mengubah peran admin.');
    }
  };

  const handleSaveUserPassword = async (e: FormEvent, target: AdminUserRecord) => {
    e.preventDefault();
    const errors = validatePasswordResetForm({
      password: resetPassword,
      confirmPassword: resetConfirm,
    });
    if (Object.keys(errors).length > 0) {
      setResetErrors(errors);
      onError('Periksa kembali kata sandi baru dan konfirmasinya.');
      return;
    }
    setResetErrors({});
    setSavingReset(true);
    try {
      await updateAuthorizedAdminPassword(target.id, resetPassword, resetConfirm);
      setResetTargetId(null);
      setResetPassword('');
      setResetConfirm('');
      await onSuccess(
        `Kata sandi login untuk ${target.email} berhasil diperbarui.`,
      );
    } catch (err) {
      onError(
        err instanceof Error
          ? err.message
          : 'Gagal mengatur kata sandi akun admin.',
      );
    } finally {
      setSavingReset(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Bagian 1: Kredensial Akun Master */}
      <section className="bg-white border border-slate-300/80 shadow-[0_10px_24px_-18px_rgba(11,31,80,0.22)] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 -mx-6 -mt-6 px-6 py-4 bg-gradient-to-r from-[#0b1e49] to-[#122f6e] border-b border-white/10 rounded-t-xl">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
              Bagian 1 — Kredensial Akun Master Utama
            </h2>
            <p className="text-xs text-blue-100/82 mt-0.5 leading-relaxed">
              Kata sandi Akun Master disimpan dalam bentuk hash terenkripsi di server untuk akses penuh Portal Admin.
            </p>
          </div>
          <KeyRound
            className="w-5 h-5 text-[#f5c451] shrink-0"
            aria-hidden="true"
          />
        </div>

        {!canManageAccounts ? (
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
            Pengaturan email dan kata sandi Akun Master utama hanya dapat dibuka dan diubah oleh Akun Master.
          </div>
        ) : masterInfo && !masterInfo.canManagePassword ? (
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
            Akun Master aktif:{' '}
            <strong className="font-mono">{masterInfo.email}</strong> (dikelola
            melalui konfigurasi environment server).
          </div>
        ) : (
          <form
            onSubmit={handleSaveMasterCredential}
            noValidate
            className="space-y-3 p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200"
          >
              {masterError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                >
                  {masterError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <label
                    htmlFor="admin-master-email"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Email Akun Master
                  </label>
                  <input
                    id="admin-master-email"
                    type="email"
                    required
                    value={masterEmail}
                    onChange={(e) => setMasterEmail(e.target.value)}
                    placeholder=""
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div className="md:col-span-4">
                  <label
                    htmlFor="admin-master-pw"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Kata Sandi Baru (min. 8 karakter)
                  </label>
                  <div className="relative">
                    <input
                      id="admin-master-pw"
                      type={showMasterPw ? 'text' : 'password'}
                      required
                      minLength={8}
                      maxLength={128}
                      value={masterPassword}
                      onChange={(e) => setMasterPassword(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      autoComplete="new-password"
                      className="w-full pl-3 pr-9 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowMasterPw((v) => !v)}
                      aria-label={showMasterPw ? 'Sembunyikan sandi' : 'Lihat sandi'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {showMasterPw ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="md:col-span-4">
                  <label
                    htmlFor="admin-master-confirm"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Konfirmasi Kata Sandi Baru
                  </label>
                  <input
                    id="admin-master-confirm"
                    type={showMasterPw ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={128}
                    value={masterConfirm}
                    onChange={(e) => setMasterConfirm(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    autoComplete="new-password"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs text-slate-500">
                  Status saat ini:{' '}
                  <strong className="text-slate-800">
                    {masterInfo?.configured
                      ? `Aktif (${masterInfo.email})`
                      : 'Belum diaktivasi'}
                  </strong>
                </span>
                <button
                  type="submit"
                  disabled={savingMaster}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {savingMaster
                      ? 'Menyimpan...'
                      : masterInfo?.configured
                        ? 'Perbarui Kredensial Master'
                        : 'Aktifkan Akun Master'}
                  </span>
                </button>
              </div>
            </form>
        )}
      </section>

      {/* Bagian 2: Buat & Kelola Akun Pengelola Tambahan */}
      <section className="bg-white border border-slate-300/80 shadow-[0_10px_24px_-18px_rgba(11,31,80,0.22)] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 -mx-6 -mt-6 px-6 py-4 bg-gradient-to-r from-[#0b1e49] to-[#122f6e] border-b border-white/10 rounded-t-xl">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
              Bagian 2 — Buat &amp; Kelola Akun Pengelola Tambahan
            </h2>
            <p className="text-xs text-blue-100/82 mt-0.5 leading-relaxed">
              Akun Master dapat membuat akun admin atau viewer baru lengkap dengan kata sandinya, serta mengatur ulang sandi kapan saja.
            </p>
          </div>
          <ShieldCheck
            className="w-5 h-5 text-[#f5c451] shrink-0"
            aria-hidden="true"
          />
        </div>

        {canManageAccounts ? (
          <form
            onSubmit={handleAdd}
            noValidate
            className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200"
          >
            <div className="md:col-span-4">
              <label
                htmlFor="invite-email"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Alamat Email Pengelola
              </label>
              <input
                id="invite-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@jayabaya.ac.id"
                className={`w-full px-3 py-2 text-xs font-mono rounded-lg border bg-white ${
                  inviteErrors.email ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {inviteErrors.email && (
                <p className="text-[11px] text-red-600 mt-1">{inviteErrors.email}</p>
              )}
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="invite-name"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nama Pengelola
              </label>
              <input
                id="invite-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Nama lengkap pengelola"
                className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                  inviteErrors.displayName ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {inviteErrors.displayName && (
                <p className="text-[11px] text-red-600 mt-1">
                  {inviteErrors.displayName}
                </p>
              )}
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="invite-password"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Kata Sandi Akun (min. 8 karakter)
              </label>
              <div className="relative">
                <input
                  id="invite-password"
                  type={showInvitePw ? 'text' : 'password'}
                  value={invitePassword}
                  onChange={(e) => setInvitePassword(e.target.value)}
                  placeholder="Isi kata sandi login..."
                  autoComplete="new-password"
                  className={`w-full pl-3 pr-9 py-2 text-xs rounded-lg border bg-white ${
                    inviteErrors.password ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowInvitePw((v) => !v)}
                  aria-label={
                    showInvitePw ? 'Sembunyikan sandi' : 'Lihat sandi'
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showInvitePw ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              {inviteErrors.password && (
                <p className="text-[11px] text-red-600 mt-1">
                  {inviteErrors.password}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="invite-role"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Peran Akses
              </label>
              <select
                id="invite-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="admin">Admin Penuh</option>
                <option value="viewer">Viewer (Baca Saja)</option>
              </select>
            </div>

            <div className="md:col-span-12 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {saving ? 'Menambahkan...' : 'Buat Akun Pengelola'}
                </span>
              </button>
            </div>
          </form>
        ) : (
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
            Penambahan, pengaturan ulang kata sandi, perubahan peran, dan penghapusan akun pengelola hanya dapat dilakukan oleh Akun Master utama.
          </div>
        )}

        <div className="overflow-x-auto pt-1">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-3">Pengguna</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Peran</th>
                <th className="py-2.5 px-3">Status Sandi</th>
                {canManageAccounts && <th className="py-2.5 px-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {admins.map((adm) => {
                const isSelf = adm.id === currentUser.id;
                const isResetting = resetTargetId === adm.id;
                return (
                  <Fragment key={adm.id}>
                    <tr className="hover:bg-slate-50/70">
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        {adm.displayName}
                        {isSelf ? ' (Anda)' : ''}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-700">
                        {adm.email}
                      </td>
                      <td className="py-3 px-3 text-xs font-semibold text-[#1e56d9]">
                        {adm.role === 'admin' ? 'Admin Penuh' : 'Viewer'}
                      </td>
                      <td className="py-3 px-3 text-xs">
                        {adm.hasPassword ? (
                          <span className="inline-flex px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                            Sandi Aktif
                          </span>
                        ) : adm.isPendingClaim ? (
                          <span className="inline-flex px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-semibold">
                            Belum Ada Sandi
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                            Terverifikasi
                          </span>
                        )}
                      </td>
                      {canManageAccounts && (
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (isResetting) {
                                    setResetTargetId(null);
                                  } else {
                                    setResetTargetId(adm.id);
                                    setResetPassword('');
                                    setResetConfirm('');
                                    setResetErrors({});
                                  }
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border border-slate-200 rounded-md text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                              >
                                <KeyRound className="w-3 h-3" aria-hidden="true" />
                                <span>{isResetting ? 'Tutup' : 'Atur Sandi'}</span>
                              </button>
                            )}
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() => void handleRoleToggle(adm)}
                                className="px-2.5 py-1 text-xs font-semibold border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                {adm.role === 'admin'
                                  ? 'Jadikan Viewer'
                                  : 'Jadikan Admin'}
                              </button>
                            )}
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() =>
                                  onAskDelete({
                                    title: 'Cabut akses admin ini?',
                                    description: `Akun "${adm.email}" tidak lagi memiliki akses masuk ke Portal Admin.`,
                                    onConfirm: async () => {
                                      await deleteAuthorizedAdmin(adm.id);
                                      await onSuccess(
                                        `Akses ${adm.email} telah dicabut.`,
                                      );
                                    },
                                  })
                                }
                                aria-label={`Hapus akses '${adm.email}'`}
                                className="p-1.5 rounded border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>

                    {canManageAccounts && isResetting && (
                      <tr className="bg-slate-50/90">
                        <td colSpan={5} className="px-4 py-4">
                          <form
                            onSubmit={(e) => void handleSaveUserPassword(e, adm)}
                            noValidate
                            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                          >
                            <div className="md:col-span-4">
                              <label
                                htmlFor={`reset-pw-${adm.id}`}
                                className="block text-[11px] font-semibold text-slate-700 mb-1"
                              >
                                Kata Sandi Baru untuk {adm.email}
                              </label>
                              <div className="relative">
                                <input
                                  id={`reset-pw-${adm.id}`}
                                  type={showResetPw ? 'text' : 'password'}
                                  value={resetPassword}
                                  onChange={(e) => setResetPassword(e.target.value)}
                                  placeholder="Minimal 8 karakter"
                                  autoComplete="new-password"
                                  className={`w-full pl-3 pr-9 py-2 text-xs rounded-lg border bg-white ${
                                    resetErrors.password
                                      ? 'border-red-500'
                                      : 'border-slate-300'
                                  }`}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowResetPw((v) => !v)}
                                  aria-label="Lihat atau sembunyikan sandi"
                                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-500 cursor-pointer"
                                >
                                  {showResetPw ? (
                                    <EyeOff className="w-3.5 h-3.5" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                              {resetErrors.password && (
                                <p className="text-[11px] text-red-600 mt-1">
                                  {resetErrors.password}
                                </p>
                              )}
                            </div>

                            <div className="md:col-span-4">
                              <label
                                htmlFor={`reset-confirm-${adm.id}`}
                                className="block text-[11px] font-semibold text-slate-700 mb-1"
                              >
                                Ulangi Kata Sandi Baru
                              </label>
                              <input
                                id={`reset-confirm-${adm.id}`}
                                type={showResetPw ? 'text' : 'password'}
                                value={resetConfirm}
                                onChange={(e) => setResetConfirm(e.target.value)}
                                placeholder="Ketik ulang kata sandi"
                                autoComplete="new-password"
                                className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                                  resetErrors.confirmPassword
                                    ? 'border-red-500'
                                    : 'border-slate-300'
                                }`}
                              />
                              {resetErrors.confirmPassword && (
                                <p className="text-[11px] text-red-600 mt-1">
                                  {resetErrors.confirmPassword}
                                </p>
                              )}
                            </div>

                            <div className="md:col-span-4 flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={savingReset}
                                className="px-4 py-2 text-xs font-semibold text-white bg-[#0e224d] hover:bg-[#173673] disabled:opacity-60 rounded-lg cursor-pointer"
                              >
                                {savingReset ? 'Menyimpan...' : 'Simpan Sandi Baru'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setResetTargetId(null)}
                                className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg bg-white cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          </form>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
