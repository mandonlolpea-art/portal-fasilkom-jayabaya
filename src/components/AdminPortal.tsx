// # File utama Portal Admin CMS: halaman login khusus tanpa navbar publik dan dashboard manajemen konten modern
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Images,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  auth,
  logOut,
  onAuthStateChanged,
  setMasterSessionToken,
  type User,
} from '../lib/firebase';
import type { AdminDashboardData } from '../types/faculty';
import { computeAdminStats, type AppView } from '../utils/articleStore';
import {
  fetchAdminCaptcha,
  fetchAdminDashboard,
  fetchMasterAuthStatus,
  loginMasterAccount,
  pruneAdminLogs,
  setupMasterAccount,
  type AdminCaptchaResponse,
  type MasterAuthStatusResponse,
} from '../utils/portalApi';
import { AdminArticlesTab } from './admin/AdminArticlesTab';
import { AdminCalendarTab } from './admin/AdminCalendarTab';
import { AdminCatalogTab } from './admin/AdminCatalogTab';
import { AdminGalleryTab } from './admin/AdminGalleryTab';
import { AdminHeroTab } from './admin/AdminHeroTab';
import { AdminOperationsTab } from './admin/AdminOperationsTab';
import { AdminOverviewTab } from './admin/AdminOverviewTab';
import { AdminPeopleTab } from './admin/AdminPeopleTab';
import { AdminResearchTab } from './admin/AdminResearchTab';
import {
  AdminSettingsTab,
  AdminUsersTab,
} from './admin/AdminSettingsAndUsersTab';
import { ConfirmDeleteModal, type DeleteModalState } from './admin/AdminShared';

interface AdminPortalProps {
  onNavigate: (view: AppView) => void;
  onPortalDataChanged: () => Promise<void> | void;
}

type AdminSection =
  | 'dashboard'
  | 'hero'
  | 'artikel'
  | 'galeri'
  | 'penelitian'
  | 'pengumuman-kalender'
  | 'proker-rapat'
  | 'dosen-alumni'
  | 'beasiswa'
  | 'pengaturan'
  | 'pengelola';

interface NavTabItem {
  id: AdminSection;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
}

interface NavTabGroup {
  title: string;
  items: NavTabItem[];
}

function CaptchaCanvas({ code }: { code: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let active = true;
    const draw = () => {
      if (!active) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = 220;
      const height = 48;
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Latar belakang biru tua khas Fakultas Ilmu Komputer
      ctx.fillStyle = '#0e224d';
      ctx.fillRect(0, 0, width, height);

      // Garis diagonal tipis warna emas akademik di belakang huruf
      ctx.save();
      ctx.strokeStyle = 'rgba(212, 160, 23, 0.16)';
      ctx.lineWidth = 5;
      for (let x = -height; x < width + height; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, height);
        ctx.lineTo(x + height, 0);
        ctx.stroke();
      }
      ctx.restore();

      // Garis lengkung panduan halus agar karakter tetap terbaca jelas
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.22)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(10, height * 0.68);
      ctx.bezierCurveTo(
        width * 0.35,
        8,
        width * 0.65,
        height - 6,
        width - 10,
        height * 0.32,
      );
      ctx.stroke();

      // Gambar 6 karakter acak dengan kontras tinggi di tengah kotak
      const chars = code.split('');
      const step = 28;
      const startX = width / 2 - ((chars.length - 1) * step) / 2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      chars.forEach((ch, i) => {
        const x = startX + i * step;
        const y = height / 2 + (i % 2 === 0 ? -1 : 1) * 1.5;
        const angle = ((i % 3) - 1) * 0.045;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.font = '700 21px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
        ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#fcd34d';
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      });
    };

    draw();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(draw);
    }
    return () => {
      active = false;
    };
  }, [code]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={`Kode verifikasi: ${code.split('').join(' ')}`}
      className="w-full h-12 rounded-lg border border-[#0e224d] bg-[#0e224d] select-none block"
    />
  );
}

export function AdminPortal({
  onNavigate,
  onPortalDataChanged,
}: AdminPortalProps) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [masterUser, setMasterUser] = useState<{
    email: string;
    displayName: string;
  } | null>(null);
  const masterUserRef = useRef(masterUser);
  masterUserRef.current = masterUser;

  const [masterStatus, setMasterStatus] =
    useState<MasterAuthStatusResponse | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [masterEmail, setMasterEmail] = useState('');
  const [masterPassword, setMasterPassword] = useState('');
  const [masterConfirmPassword, setMasterConfirmPassword] = useState('');
  const [showMasterPassword, setShowMasterPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [hpTrap, setHpTrap] = useState('');

  const [captcha, setCaptcha] = useState<AdminCaptchaResponse | null>(null);
  const [captchaError, setCaptchaError] = useState(false);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaSecondsLeft, setCaptchaSecondsLeft] = useState<number>(180);
  const [masterBusy, setMasterBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [accessDeniedMessage, setAccessDeniedMessage] = useState<string | null>(
    null,
  );
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminSection>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteModalState | null>(
    null,
  );
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Ambil tantangan kode CAPTCHA baru dari server (otomatis menyetel timer 3 menit)
  const loadCaptcha = useCallback(async () => {
    setCaptchaError(false);
    try {
      const next = await fetchAdminCaptcha();
      setCaptcha(next);
      setCaptchaAnswer('');
      const sisaDetik = next.expiresAt
        ? Math.max(1, Math.ceil((next.expiresAt - Date.now()) / 1000))
        : (next.ttlSeconds ?? 180);
      setCaptchaSecondsLeft(sisaDetik);
    } catch {
      setCaptcha(null);
      setCaptchaError(true);
      setCaptchaSecondsLeft(0);
    }
  }, []);

  const loadMasterStatus = useCallback(async () => {
    setStatusError(null);
    try {
      const status = await fetchMasterAuthStatus();
      setMasterStatus(status);
      if (!status.configured && status.defaultEmail) {
        setMasterEmail((prev) => prev || status.defaultEmail || '');
      }
    } catch {
      setMasterStatus(null);
      setStatusError('Tidak dapat terhubung ke layanan autentikasi server.');
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoadingDashboard(true);
    setAccessDeniedMessage(null);
    setFetchError(null);
    try {
      const data = await fetchAdminDashboard();
      setDashboard(data);
    } catch (err) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? (err as { status?: number }).status
          : undefined;
      const message =
        err instanceof Error ? err.message : 'Gagal memuat data Portal Admin.';
      if (status === 401) {
        setDashboard(null);
        setMasterSessionToken(null);
        setMasterUser(null);
        setAuthError(message);
        void loadCaptcha();
      } else if (status === 403) {
        setDashboard(null);
        setAccessDeniedMessage(message);
      } else {
        setFetchError(message);
      }
    } finally {
      setLoadingDashboard(false);
    }
  }, [loadCaptcha]);

  useEffect(() => {
    void loadMasterStatus();
    void loadCaptcha();
  }, [loadMasterStatus, loadCaptcha]);

  // Hitung mundur masa berlaku CAPTCHA tiap detik; bila habis otomatis muat ulang kode baru
  useEffect(() => {
    if (masterUser || firebaseUser || masterStatus?.mode === 'needs-setup' || !captcha) {
      return;
    }
    const timer = window.setInterval(() => {
      const sisa = captcha.expiresAt
        ? Math.max(0, Math.ceil((captcha.expiresAt - Date.now()) / 1000))
        : 0;
      setCaptchaSecondsLeft(sisa);
      if (sisa <= 0) {
        void loadCaptcha();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [masterUser, firebaseUser, masterStatus?.mode, captcha, loadCaptcha]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      setAuthError(null);
      if (user) {
        setMasterSessionToken(null);
        setMasterUser(null);
        void loadDashboard();
      } else if (!masterUserRef.current) {
        setDashboard(null);
        setAccessDeniedMessage(null);
        setFetchError(null);
      }
    });
    return () => unsubscribe();
  }, [loadDashboard]);

  const handleMasterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setMasterBusy(true);
    try {
      let statusAktif = masterStatus;
      if (!statusAktif) {
        statusAktif = await fetchMasterAuthStatus();
        setMasterStatus(statusAktif);
        setStatusError(null);
      }
      if (statusAktif.mode !== 'needs-setup' && !captcha?.captchaToken) {
        setAuthError(
          'Kode verifikasi belum siap. Silakan ketik kode baru yang baru saja dimuat.',
        );
        await loadCaptcha();
        return;
      }

      const session =
        statusAktif.mode === 'needs-setup'
          ? await setupMasterAccount({
              email: masterEmail,
              password: masterPassword,
              confirmPassword: masterConfirmPassword,
              hpTrap,
            })
          : await loginMasterAccount({
              email: masterEmail,
              password: masterPassword,
              captchaToken: captcha?.captchaToken || '',
              captchaAnswer,
              hpTrap,
            });
      setMasterSessionToken(session.token);
      setMasterUser(session.user);
      setMasterPassword('');
      setMasterConfirmPassword('');
      setCaptchaAnswer('');
      setHpTrap('');
      await loadMasterStatus();
      await loadDashboard();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Gagal masuk ke dashboard admin.',
      );
      if (masterStatus?.mode !== 'needs-setup') {
        void loadCaptcha();
      }
    } finally {
      setMasterBusy(false);
    }
  };

  const handleLogout = async () => {
    setToastMessage(null);
    setActionError(null);
    setMobileNavOpen(false);
    setActiveTab('dashboard');
    setDashboard(null);
    setMasterUser(null);
    setAccessDeniedMessage(null);
    await logOut();
    await loadMasterStatus();
    await loadCaptcha();
  };

  const handleMutationSuccess = async (message: string) => {
    setActionError(null);
    await loadDashboard();
    await onPortalDataChanged();
    setToastMessage(message);
  };

  const handleTabRefresh = async () => {
    await loadDashboard();
    await onPortalDataChanged();
  };

  const handleTabToast = (message: string, tone: 'success' | 'error' = 'success') => {
    if (tone === 'error') {
      setToastMessage(null);
      setActionError(message);
    } else {
      setActionError(null);
      setToastMessage(message);
    }
  };

  const handleAskDelete = (req: DeleteModalState) => {
    setActionError(null);
    setDeleteTarget({
      ...req,
      onConfirm: async () => {
        setDeleteBusy(true);
        try {
          await req.onConfirm();
          setDeleteTarget(null);
        } catch (err) {
          setActionError(
            err instanceof Error ? err.message : 'Gagal menghapus data.',
          );
          setDeleteTarget(null);
        } finally {
          setDeleteBusy(false);
        }
      },
    });
  };

  const handlePruneLogs = async () => {
    setActionError(null);
    try {
      const res = await pruneAdminLogs();
      const message =
        res.deletedCount > 0
          ? `${res.deletedCount} log aktivitas kedaluwarsa (> ${res.retentionDays} hari) berhasil dibersihkan.`
          : `Semua log aktivitas masih dalam masa simpan ${res.retentionDays} hari.`;
      await handleMutationSuccess(message);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Gagal membersihkan log aktivitas kedaluwarsa.',
      );
    }
  };

  const stats = useMemo(
    () =>
      dashboard
        ? computeAdminStats(
            dashboard.articles,
            dashboard.announcements,
            dashboard.lecturers,
            dashboard.alumniStories,
          )
        : {
            totalArtikel: 0,
            artikelTerbit: 0,
            artikelDraf: 0,
            totalPengumuman: 0,
            totalDosen: 0,
            totalAlumni: 0,
          },
    [dashboard],
  );

  const activeIdentityEmail = firebaseUser?.email ?? masterUser?.email ?? '';

  // 1. Pemeriksaan Sesi Awal
  if (!authReady && !masterUser) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#0e224d] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600">
            Memeriksa sesi autentikasi...
          </p>
        </div>
      </div>
    );
  }

  // 2. Halaman Login Administrator Mandiri (tanpa navbar publik agar fokus & modern)
  if (!firebaseUser && !masterUser) {
    const isSetupMode = masterStatus?.mode === 'needs-setup';
    const menitSisa = String(Math.floor(captchaSecondsLeft / 60)).padStart(2, '0');
    const detikSisa = String(captchaSecondsLeft % 60).padStart(2, '0');

    return (
      <div className="relative min-h-screen flex flex-col justify-between px-4 sm:px-6 py-6 sm:py-10 overflow-hidden bg-[#07142e]">
        {/* Latar belakang foto Gedung Universitas Jayabaya */}
        <img
          src="/images/gedung-akademik-jayabaya.jpg"
          alt="Gedung Akademik Universitas Jayabaya"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#06122c]/85 via-[#0a1d47]/76 to-[#051026]/90 backdrop-blur-[2px] pointer-events-none"
          aria-hidden="true"
        />

        {/* Baris atas minimalis: kembali ke beranda publik */}
        <header className="relative z-10 w-full max-w-[960px] mx-auto flex items-center justify-between gap-4 pb-4">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Situs Publik</span>
          </button>
          <span className="hidden sm:inline-block text-[11px] font-medium text-white/75 tracking-wide">
            Portal CMS · Fakultas Ilmu Komputer Universitas Jayabaya
          </span>
        </header>

        {/* Kartu Login Utama */}
        <div className="relative z-10 w-full max-w-[960px] mx-auto my-auto bg-white border border-white/25 rounded-2xl shadow-[0_28px_70px_-15px_rgba(3,9,26,0.72)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Panel Identitas Kiri */}
          <aside className="relative lg:col-span-5 bg-[#091836] text-white px-6 py-5 sm:p-8 lg:p-10 flex flex-col justify-between overflow-hidden">
            <img
              src="/images/gedung-kampus-pulomas.png"
              alt="Gedung Utama Kampus Pulomas Universitas Jayabaya"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div
              className="absolute inset-0 bg-gradient-to-br from-[#07142e]/88 via-[#0b1f48]/82 to-[#0e2a5e]/80"
              aria-hidden="true"
            />

            <svg
              className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="fik-login-grid"
                  width="32"
                  height="32"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 32 0 L 0 0 0 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.8"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#fik-login-grid)" />
            </svg>

            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3.5">
                <img
                  src="/images/logo-unjaya.png"
                  alt="Logo Universitas Jayabaya"
                  className="w-10 h-10 lg:w-11 lg:h-11 object-contain shrink-0"
                />
                <div className="leading-tight">
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-[#f3c64f]">
                    Universitas Jayabaya
                  </p>
                  <p className="text-sm font-semibold text-white/95">
                    Fakultas Ilmu Komputer
                  </p>
                </div>
              </div>

              <div className="hidden lg:block space-y-3 pt-4">
                <span
                  className="block w-12 h-1 rounded-full bg-gradient-to-r from-[#f3c64f] to-[#ffb72b]/40"
                  aria-hidden="true"
                />
                <h2 className="font-display text-[28px] font-bold leading-[1.2] text-white text-balance">
                  Portal Manajemen Konten &amp; Data Akademik
                </h2>
                <p className="text-sm text-slate-300/95 leading-relaxed">
                  Kelola berita fakultas, kalender akademik, direktori dosen,
                  alumni, dan informasi Program Studi S1 Sistem Informasi dalam
                  satu panel terpadu.
                </p>
              </div>
            </div>

            <div className="hidden lg:flex relative z-10 mt-10 pt-5 border-t border-white/15 items-center justify-between text-[11px] tracking-wide text-slate-300/85">
              <span>Kampus Pulomas · Jakarta Timur</span>
              <span className="font-medium text-[#f3c64f]/95">S1 Sistem Informasi</span>
            </div>
          </aside>

          {/* Panel Formulir Kanan */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-11 flex flex-col justify-center bg-white">
            <div className="max-w-md w-full mx-auto space-y-6">
              <div className="pb-4 border-b border-slate-200 flex items-start justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-[26px] font-bold text-[#0e224d] tracking-tight">
                    Login Administrator
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    CMS Fakultas Ilmu Komputer Universitas Jayabaya
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-[#0e224d]/5 border border-[#0e224d]/10 flex items-center justify-center shrink-0">
                  <KeyRound
                    className="w-5 h-5 text-[#0e224d]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {statusError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3"
                >
                  <span>{statusError}</span>
                  <button
                    type="button"
                    onClick={() => void loadMasterStatus()}
                    className="px-2.5 py-1 rounded bg-amber-900 text-white font-semibold shrink-0 cursor-pointer hover:bg-amber-950"
                  >
                    Muat Ulang
                  </button>
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                >
                  {authError}
                </div>
              )}

              <form onSubmit={handleMasterSubmit} className="space-y-4">
                {isSetupMode && (
                  <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                    <strong>Aktivasi Kata Sandi Pertama Kali:</strong> Tetapkan
                    email dan kata sandi admin (min. 8 karakter) untuk
                    mengaktifkan login dashboard.
                  </div>
                )}

                {/* Kolom jebakan anti-bot tersembunyi — tidak terlihat dan tidak dapat difokuskan pengguna */}
                <div
                  aria-hidden="true"
                  className="fixed -left-[9999px] top-0 w-px h-px overflow-hidden opacity-0 pointer-events-none"
                >
                  <label htmlFor="hp-company-site">Situs Web Instansi</label>
                  <input
                    id="hp-company-site"
                    name="hp_trap"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={hpTrap}
                    onChange={(e) => setHpTrap(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="master-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Alamat Email
                  </label>
                  <input
                    id="master-email"
                    type="email"
                    required
                    value={masterEmail}
                    onChange={(e) => setMasterEmail(e.target.value)}
                    placeholder=""
                    autoComplete="username"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0e224d] focus:border-[#0e224d]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="master-password"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <input
                      id="master-password"
                      type={showMasterPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      maxLength={128}
                      value={masterPassword}
                      onChange={(e) => setMasterPassword(e.target.value)}
                      onKeyUp={(e) =>
                        setCapsLockOn(e.getModifierState('CapsLock'))
                      }
                      onKeyDown={(e) =>
                        setCapsLockOn(e.getModifierState('CapsLock'))
                      }
                      placeholder="Masukkan kata sandi"
                      autoComplete={
                        isSetupMode ? 'new-password' : 'current-password'
                      }
                      className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0e224d] focus:border-[#0e224d]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowMasterPassword((v) => !v)}
                      aria-label={
                        showMasterPassword
                          ? 'Sembunyikan kata sandi'
                          : 'Lihat kata sandi'
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {showMasterPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {capsLockOn && (
                    <p className="text-[11px] font-medium text-amber-700 mt-1">
                      Caps Lock sedang aktif — periksa huruf besar/kecil kata sandi.
                    </p>
                  )}
                </div>

                {isSetupMode ? (
                  <div>
                    <label
                      htmlFor="master-confirm-password"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Konfirmasi Kata Sandi
                    </label>
                    <input
                      id="master-confirm-password"
                      type={showMasterPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      maxLength={128}
                      value={masterConfirmPassword}
                      onChange={(e) => setMasterConfirmPassword(e.target.value)}
                      placeholder="Ulangi kata sandi"
                      autoComplete="new-password"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0e224d] focus:border-[#0e224d]"
                    />
                  </div>
                ) : (
                  <div className="pt-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="login-captcha"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Kode Verifikasi Keamanan
                      </label>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap ${
                            captchaSecondsLeft <= 30
                              ? 'text-amber-700'
                              : 'text-slate-500'
                          }`}
                        >
                          Berlaku {menitSisa}:{detikSisa}
                        </span>
                        <button
                          type="button"
                          onClick={() => void loadCaptcha()}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0e224d] hover:underline whitespace-nowrap cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Ganti kode</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <div className="sm:col-span-6">
                        {captcha ? (
                          <CaptchaCanvas code={captcha.code} />
                        ) : captchaError ? (
                          <button
                            type="button"
                            onClick={() => void loadCaptcha()}
                            className="w-full h-12 rounded-lg border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                          >
                            Muat ulang kode
                          </button>
                        ) : (
                          <div className="w-full h-12 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center text-xs text-slate-500">
                            Memuat kode...
                          </div>
                        )}
                      </div>

                      <div className="sm:col-span-6">
                        <input
                          id="login-captcha"
                          type="text"
                          required
                          maxLength={6}
                          value={captchaAnswer}
                          onChange={(e) =>
                            setCaptchaAnswer(
                              e.target.value.replace(/\s+/g, '').toUpperCase(),
                            )
                          }
                          placeholder="Ketik 6 karakter"
                          autoComplete="off"
                          className="w-full h-12 px-3.5 text-sm font-mono font-semibold tracking-[0.22em] uppercase placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:normal-case rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0e224d] focus:border-[#0e224d]"
                        />
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500">
                      Kode berlaku 3 menit dan otomatis berganti saat waktu habis.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={masterBusy}
                  className="w-full py-3 px-4 mt-1 text-sm font-semibold text-white bg-[#0e224d] hover:bg-[#091736] border-b-2 border-[#d4a017] rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-[#f3c64f]" aria-hidden="true" />
                  <span>
                    {masterBusy
                      ? 'Memverifikasi...'
                      : isSetupMode
                        ? 'Aktifkan & Masuk ke Dashboard'
                        : 'Masuk ke Dashboard'}
                  </span>
                </button>
              </form>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'home' })}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0e224d] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kembali ke Beranda</span>
                </button>
                <span className="text-[11px] text-slate-400">
                  Sesi Admin FIK Unjaya
                </span>
              </div>
            </div>
          </div>
        </div>

        <footer className="relative z-10 w-full max-w-[960px] mx-auto pt-4 text-center text-[11px] text-white/60">
          Fakultas Ilmu Komputer Universitas Jayabaya · Portal Administrasi Internal
        </footer>
      </div>
    );
  }

  // 3. Memuat data dashboard setelah autentikasi berhasil
  if (loadingDashboard && !dashboard) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#0e224d] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-900">
            Memverifikasi hak akses akun...
          </p>
          <p className="font-mono text-xs text-slate-500">
            {activeIdentityEmail}
          </p>
        </div>
      </div>
    );
  }

  // 4. Akun tidak memiliki izin admin (403)
  if (accessDeniedMessage) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-7 sm:p-8 shadow-sm space-y-5 text-center">
          <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-xl font-bold text-slate-900">
              Akses Ditolak (Bukan Email Admin)
            </h1>
            <p className="font-mono text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-md inline-block">
              {activeIdentityEmail}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed pt-2">
              {accessDeniedMessage}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg cursor-pointer"
            >
              Keluar &amp; Ganti Akun
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'home' })}
              className="py-2.5 px-4 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 5. Gangguan koneksi atau pengambilan data server
  if (fetchError || !dashboard) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-7 space-y-4 text-center">
          <AlertTriangle
            className="w-8 h-8 text-amber-600 mx-auto"
            aria-hidden="true"
          />
          <h1 className="font-display text-lg font-bold text-slate-900">
            Gagal Memuat Konsol Admin
          </h1>
          <p className="text-xs text-slate-600">
            {fetchError || 'Terjadi gangguan koneksi ke basis data fakultas.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0e224d] rounded-lg cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Coba Lagi</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const canEdit = dashboard.currentUser.role === 'admin';
  const extraCalendarCount = (
    dashboard.academicCalendar.extraSections ?? []
  ).reduce((sum, section) => sum + section.rows.length, 0);
  const totalDynamicItems =
    dashboard.announcements.length +
    dashboard.academicCalendar.praSemester.length +
    dashboard.academicCalendar.kegiatanAkademik.length +
    dashboard.academicCalendar.batasPelaporan.length +
    dashboard.academicCalendar.hariLibur.length +
    extraCalendarCount +
    dashboard.workPrograms.length +
    dashboard.meetingAgendas.length +
    dashboard.lecturers.length +
    dashboard.alumniStories.length +
    dashboard.scholarships.length +
    (dashboard.galleryItems?.length ?? 0) +
    (dashboard.researchItems?.length ?? 0);

  const navGroups: NavTabGroup[] = [
    {
      title: 'Menu Utama',
      items: [
        { id: 'dashboard', label: 'Ringkasan & Log', icon: LayoutDashboard },
        { id: 'hero', label: 'Hero Beranda', icon: ImageIcon },
      ],
    },
    {
      title: 'Konten Halaman',
      items: [
        {
          id: 'artikel',
          label: 'Artikel & Berita',
          icon: FileText,
          badge: stats.totalArtikel,
        },
        {
          id: 'galeri',
          label: 'Galeri Kampus',
          icon: Images,
          badge: dashboard.galleryItems?.length ?? 0,
        },
        {
          id: 'penelitian',
          label: 'Penelitian & Publikasi',
          icon: BookOpen,
          badge: dashboard.researchItems?.length ?? 0,
        },
        {
          id: 'pengumuman-kalender',
          label: 'Pengumuman & Kalender',
          icon: CalendarDays,
        },
        { id: 'proker-rapat', label: 'Proker, Rapat & Ormawa', icon: ClipboardList },
        { id: 'dosen-alumni', label: 'Dosen & Alumni', icon: Users },
        { id: 'beasiswa', label: 'Beasiswa', icon: Award },
      ],
    },
    {
      title: 'Pengaturan & Akses',
      items: [
        { id: 'pengaturan', label: 'Profil & Statistik', icon: Settings },
        { id: 'pengelola', label: 'Pengelola Admin', icon: ShieldCheck },
      ],
    },
  ];

  const allNavTabs = navGroups.flatMap((group) => group.items);
  const activeTabInfo =
    allNavTabs.find((t) => t.id === activeTab) ?? allNavTabs[0];

  const selectTab = (tabId: AdminSection) => {
    setToastMessage(null);
    setActionError(null);
    setActiveTab(tabId);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen admin-canvas flex flex-col lg:flex-row">
      {/* Bilah Atas Mobile (khusus layar kecil) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#081533] text-white border-b border-white/10 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/images/logo-unjaya.png"
            alt="Logo Universitas Jayabaya"
            className="w-8 h-8 object-contain shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#f3c64f] truncate">
              Portal Admin CMS
            </p>
            <p className="text-xs font-bold text-white truncate">
              {activeTabInfo.label}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Website</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label={mobileNavOpen ? 'Tutup menu admin' : 'Buka menu admin'}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Laci Menu Mobile */}
      {mobileNavOpen && (
        <div className="lg:hidden bg-[#081533] text-slate-200 border-b border-white/10 px-4 py-4 space-y-3 shadow-xl">
          {navGroups.map((group, groupIndex) => (
            <div
              key={group.title}
              className={
                groupIndex > 0 ? 'pt-3 border-t border-white/10 space-y-1' : 'space-y-1'
              }
            >
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                {group.title}
              </p>
              {group.items.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => selectTab(tab.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#16367a] text-white ring-1 ring-[#f5c451]/30'
                        : 'text-slate-300 hover:bg-white/6 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#f5c451]' : 'text-slate-400'}`} aria-hidden="true" />
                      <span>{tab.label}</span>
                    </span>
                    {typeof tab.badge === 'number' && (
                      <span
                        className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded ${
                          active
                            ? 'bg-white/15 text-white'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
          <div className="pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-500/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Keluar Sesi</span>
            </button>
          </div>
        </div>
      )}

      {/* Sidebar Desktop Arsitektural */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#081533] text-slate-200 border-r border-white/10 shrink-0 lg:sticky lg:top-0 lg:h-screen shadow-[4px_0_24px_-12px_rgba(4,12,34,0.45)]">
        <div className="px-5 py-5 flex items-center gap-3 border-b border-white/10 bg-gradient-to-b from-white/[0.03] to-transparent">
          <div className="w-9 h-9 rounded-lg bg-white p-1 flex items-center justify-center shrink-0 shadow-xs">
            <img
              src="/images/logo-unjaya.png"
              alt="Logo Universitas Jayabaya"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f5c451]">
              FIK Jayabaya
            </p>
            <p className="font-display text-sm font-bold text-white truncate">
              Portal Admin CMS
            </p>
          </div>
        </div>

        <nav
          aria-label="Navigasi Portal Admin"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-4"
        >
          {navGroups.map((group, groupIndex) => (
            <div
              key={group.title}
              className={
                groupIndex > 0 ? 'pt-3.5 border-t border-white/8 space-y-1' : 'space-y-1'
              }
            >
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400/90">
                {group.title}
              </p>
              {group.items.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => selectTab(tab.id)}
                    className={`group w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-[13px] transition-all cursor-pointer ${
                      active
                        ? 'bg-[#153478] text-white font-semibold ring-1 ring-[#f5c451]/35 shadow-[0_6px_16px_-10px_rgba(4,12,34,0.8)]'
                        : 'text-slate-300/90 hover:bg-white/6 hover:text-white font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          active ? 'text-[#f5c451]' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{tab.label}</span>
                    </span>
                    {typeof tab.badge === 'number' && (
                      <span
                        className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-md ${
                          active
                            ? 'bg-[#f5c451]/18 text-[#f5c451] font-semibold'
                            : 'bg-white/8 text-slate-300'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3.5 border-t border-white/10 bg-[#061129] space-y-1.5">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-[#f5c451] shrink-0" aria-hidden="true" />
            <span>Lihat Website Publik</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>

      {/* Area Konten Utama Admin */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Bilah Konteks Atas */}
        <div className="bg-white/92 backdrop-blur-sm border-b border-slate-200/90 shadow-[0_1px_3px_rgba(11,31,80,0.04)] px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              Portal Admin FIK <span aria-hidden="true">/</span>{' '}
              <span className="font-semibold text-[#0e2a66]">
                {activeTabInfo.label}
              </span>
            </p>
            <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#0b1f50] tracking-tight mt-0.5">
              {activeTabInfo.label}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'home' })}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0b1f50] hover:bg-[#14337e] text-xs font-semibold text-white transition-colors cursor-pointer shadow-xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#f5c451]" aria-hidden="true" />
              <span>Buka Website</span>
            </button>

            <div className="flex items-center gap-2.5 px-3 py-1.5 bg-[#f2f5fa] border border-slate-200/90 rounded-lg">
              {firebaseUser?.photoURL ? (
                <img
                  src={firebaseUser.photoURL}
                  alt={dashboard.currentUser.displayName}
                  className="w-7 h-7 rounded-full object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[#0b1f4d] text-white text-xs font-bold flex items-center justify-center">
                  {dashboard.currentUser.displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="leading-tight">
                <p className="text-xs font-semibold text-slate-900">
                  {dashboard.currentUser.displayName}{' '}
                  <span className="text-slate-400" aria-hidden="true">·</span>{' '}
                  <span className="text-[#1d4ed8]">
                    {dashboard.isMasterAccount
                      ? 'Master'
                      : canEdit
                        ? 'Admin'
                        : 'Viewer'}
                  </span>
                </p>
                <p className="font-mono text-[11px] text-slate-500">
                  {dashboard.currentUser.email}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl w-full">
          {!canEdit && (
            <div
              role="note"
              className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium"
            >
              Akun Anda masuk dalam mode <strong>Viewer (Baca Saja)</strong>. Anda
              dapat melihat data dan log audit, namun perubahan hanya dapat
              dilakukan oleh akun dengan peran Admin Penuh.
            </div>
          )}

          {(toastMessage || actionError) && (
            <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-full sm:max-w-md z-40 space-y-2.5 pointer-events-none">
              {toastMessage && (
                <div
                  role="status"
                  className="pointer-events-auto p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs sm:text-sm shadow-lg flex items-start justify-between gap-3"
                >
                  <span className="flex items-start gap-2 font-medium leading-snug">
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{toastMessage}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setToastMessage(null)}
                    aria-label="Tutup notifikasi"
                    className="text-emerald-700 hover:text-emerald-950 shrink-0 p-0.5 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {actionError && (
                <div
                  role="alert"
                  className="pointer-events-auto p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs sm:text-sm shadow-lg flex items-start justify-between gap-3"
                >
                  <span className="flex items-start gap-2 font-medium leading-snug">
                    <AlertTriangle
                      className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{actionError}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActionError(null)}
                    aria-label="Tutup pesan kesalahan"
                    className="text-red-700 hover:text-red-950 shrink-0 p-0.5 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <AdminOverviewTab
              stats={stats}
              articles={dashboard.articles}
              announcements={dashboard.announcements}
              activityLogs={dashboard.activityLogs}
              totalDynamicItems={totalDynamicItems}
              logRetentionDays={dashboard.logRetentionDays}
              canEdit={canEdit}
              onOpenArticles={() => selectTab('artikel')}
              onOpenAnnouncements={() => selectTab('pengumuman-kalender')}
              onOpenTab={(tab) => selectTab(tab)}
              onPruneLogs={handlePruneLogs}
            />
          )}

          {activeTab === 'hero' && (
            <AdminHeroTab
              settings={dashboard.settings}
              articles={dashboard.articles}
              canEdit={canEdit}
              onSuccess={handleMutationSuccess}
              onError={setActionError}
              onAskDelete={handleAskDelete}
            />
          )}

          {activeTab === 'artikel' && (
            <AdminArticlesTab
              articles={dashboard.articles}
              canEdit={canEdit}
              onNavigate={onNavigate}
              onSuccess={handleMutationSuccess}
              onError={setActionError}
              onAskDelete={handleAskDelete}
            />
          )}

          {activeTab === 'galeri' && (
            <AdminGalleryTab
              galleryItems={dashboard.galleryItems ?? []}
              canManage={canEdit}
              onRefresh={handleTabRefresh}
              onToast={handleTabToast}
            />
          )}

          {activeTab === 'penelitian' && (
            <AdminResearchTab
              researchItems={dashboard.researchItems ?? []}
              canManage={canEdit}
              onRefresh={handleTabRefresh}
              onToast={handleTabToast}
            />
          )}

          {activeTab === 'pengumuman-kalender' && (
            <AdminCalendarTab
              announcements={dashboard.announcements}
              academicCalendar={dashboard.academicCalendar}
              articles={dashboard.articles}
              settings={dashboard.settings}
              canEdit={canEdit}
              onSuccess={handleMutationSuccess}
              onError={setActionError}
              onAskDelete={handleAskDelete}
            />
          )}

          {activeTab === 'proker-rapat' && (
            <AdminOperationsTab
              workPrograms={dashboard.workPrograms}
              meetingAgendas={dashboard.meetingAgendas}
              settings={dashboard.settings}
              canEdit={canEdit}
              onSuccess={handleMutationSuccess}
              onError={setActionError}
              onAskDelete={handleAskDelete}
            />
          )}

          {activeTab === 'dosen-alumni' && (
            <AdminPeopleTab
              lecturers={dashboard.lecturers}
              alumniStories={dashboard.alumniStories}
              settings={dashboard.settings}
              canEdit={canEdit}
              onSuccess={handleMutationSuccess}
              onError={setActionError}
              onAskDelete={handleAskDelete}
            />
          )}

          {activeTab === 'beasiswa' && (
            <AdminCatalogTab
              scholarships={dashboard.scholarships}
              canEdit={canEdit}
              onSuccess={handleMutationSuccess}
              onError={setActionError}
              onAskDelete={handleAskDelete}
            />
          )}

          {activeTab === 'pengaturan' && (
            <AdminSettingsTab
              settings={dashboard.settings}
              canEdit={canEdit}
              onSuccess={handleMutationSuccess}
              onError={setActionError}
            />
          )}

          {activeTab === 'pengelola' && (
            <AdminUsersTab
              admins={dashboard.admins}
              currentUser={dashboard.currentUser}
              isMasterAccount={Boolean(dashboard.isMasterAccount)}
              onSuccess={handleMutationSuccess}
              onError={setActionError}
              onAskDelete={handleAskDelete}
            />
          )}
        </div>
      </div>

      <ConfirmDeleteModal
        target={deleteTarget}
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
