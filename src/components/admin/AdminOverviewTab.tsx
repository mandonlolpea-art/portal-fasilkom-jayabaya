// # File tab Ringkasan Admin: menampilkan statistik ringkas, artikel terbaru, pengumuman aktif, dan log audit dengan masa kedaluwarsa 30 hari
import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Images,
  LayoutTemplate,
  Newspaper,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  AdminActivityLogRecord,
  AdminStats,
  AnnouncementItem,
  Article,
} from '../../types/faculty';
import { formatTanggalIndonesia } from '../../utils/articleStore';

type OverviewJumpTab =
  | 'hero'
  | 'artikel'
  | 'galeri'
  | 'pengumuman-kalender'
  | 'dosen-alumni'
  | 'beasiswa';

function formatLogExpiryLabel(log: AdminActivityLogRecord, retentionDays: number): string {
  const expiryMs = log.expiresAt
    ? new Date(log.expiresAt).getTime()
    : new Date(log.createdAt).getTime() + retentionDays * 86_400_000;
  if (!Number.isFinite(expiryMs)) {
    return `${retentionDays} hari`;
  }
  const diffDays = Math.min(
    retentionDays,
    Math.ceil((expiryMs - Date.now()) / 86_400_000),
  );
  if (diffDays <= 0) {
    return 'Segera dibersihkan';
  }
  if (diffDays === 1) {
    return '1 hari lagi';
  }
  return `${diffDays} hari lagi`;
}

export function AdminOverviewTab({
  stats,
  articles,
  announcements,
  activityLogs,
  totalDynamicItems,
  logRetentionDays = 30,
  canEdit,
  onOpenArticles,
  onOpenAnnouncements,
  onOpenTab,
  onPruneLogs,
}: {
  stats: AdminStats;
  articles: Article[];
  announcements: AnnouncementItem[];
  activityLogs: AdminActivityLogRecord[];
  totalDynamicItems: number;
  logRetentionDays?: number;
  canEdit: boolean;
  onOpenArticles: () => void;
  onOpenAnnouncements: () => void;
  onOpenTab?: (tab: OverviewJumpTab) => void;
  onPruneLogs: () => Promise<void>;
}) {
  const [pruning, setPruning] = useState(false);

  const handlePrune = async () => {
    setPruning(true);
    try {
      await onPruneLogs();
    } finally {
      setPruning(false);
    }
  };

  const shortcuts: { tab: OverviewJumpTab; label: string; desc: string; icon: typeof LayoutTemplate }[] = [
    { tab: 'hero', label: 'Hero Beranda', desc: 'Slide & banner utama', icon: LayoutTemplate },
    { tab: 'artikel', label: 'Artikel & Berita', desc: 'Warta & PKM', icon: Newspaper },
    { tab: 'galeri', label: 'Galeri Foto', desc: 'Album multi-foto', icon: Images },
    { tab: 'dosen-alumni', label: 'Dosen & Alumni', desc: 'Pengurus & kisah', icon: Users },
    { tab: 'beasiswa', label: 'Beasiswa', desc: 'Termasuk Swasta', icon: Award },
  ];

  return (
    <div className="space-y-6">
      {/* Banner Ringkasan Eksekutif — seluruh angka bersumber dari data nyata */}
      <div className="relative overflow-hidden rounded-2xl bg-mesh-sapphire text-white border border-white/12 p-6 sm:p-7 shadow-[0_14px_34px_-18px_rgba(7,20,52,0.55)]">
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f5c451]/55 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f5c451]">
              Panel Kontrol Fakultas Ilmu Komputer
            </p>
            <h2 className="font-display text-2xl sm:text-[1.7rem] font-extrabold text-white tracking-tight">
              Ringkasan Konten &amp; Aktivitas Portal
            </h2>
            <p className="text-xs sm:text-sm text-slate-200/88 leading-relaxed">
              Pantau{' '}
              <span className="font-mono font-semibold text-white tabular-nums">
                {stats.artikelTerbit}
              </span>{' '}
              artikel terbit,{' '}
              <span className="font-mono font-semibold text-white tabular-nums">
                {stats.totalPengumuman}
              </span>{' '}
              pengumuman aktif,{' '}
              <span className="font-mono font-semibold text-white tabular-nums">
                {stats.totalDosen}
              </span>{' '}
              dosen, dan{' '}
              <span className="font-mono font-semibold text-white tabular-nums">
                {stats.totalAlumni}
              </span>{' '}
              kisah alumni dari satu tempat.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenArticles}
            className="btn-lift inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#ffc43d] to-[#ff9814] hover:brightness-105 text-[#0a1f4d] text-xs font-bold shadow-xs whitespace-nowrap shrink-0 cursor-pointer self-start md:self-center"
          >
            <span>Kelola Artikel &amp; Berita</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 4 Kartu Statistik Bertonal — hierarki warna halus agar tidak datar putih */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={onOpenArticles}
          className="text-left bg-[#0d2660] text-white border border-[#1d3e8a] rounded-xl p-5 hover:bg-[#12327b] shadow-[0_8px_20px_-14px_rgba(7,20,52,0.5)] transition-colors cursor-pointer group"
        >
          <p className="text-xs font-semibold text-blue-100/85">Total Artikel &amp; Berita</p>
          <p className="font-mono text-3xl font-extrabold text-white tabular-nums mt-2.5">
            {stats.totalArtikel}
          </p>
          <p className="text-xs font-medium text-[#f5c451] mt-2 flex items-center justify-between gap-2">
            <span>{stats.artikelTerbit} terbit · {stats.artikelDraf} draf</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </p>
        </button>

        <div className="bg-[#edf3fc] border border-[#c6d7f2] shadow-[0_6px_18px_-14px_rgba(11,31,80,0.2)] rounded-xl p-5">
          <p className="text-xs font-semibold text-[#1c3d7a]">
            Total Data Konten
          </p>
          <p className="font-mono text-3xl font-extrabold text-[#0b2a72] tabular-nums mt-2.5">
            {totalDynamicItems}
          </p>
          <p className="text-xs text-[#3b578c] mt-2">
            Tersimpan di basis data PostgreSQL
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAnnouncements}
          className="text-left bg-[#fcf5e8] border border-[#ebd7b0] shadow-[0_6px_18px_-14px_rgba(120,66,0,0.16)] hover:border-[#d4ab62] rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <p className="text-xs font-semibold text-[#7a4b09]">
            Pengumuman Aktif
          </p>
          <p className="font-mono text-3xl font-extrabold text-[#965904] tabular-nums mt-2.5">
            {stats.totalPengumuman}
          </p>
          <p className="text-xs text-[#7c5c2e] mt-2 flex items-center justify-between gap-2">
            <span>{stats.totalDosen} dosen · {stats.totalAlumni} alumni</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </p>
        </button>

        <div className="bg-[#ebf6f1] border border-[#bfe0d1] shadow-[0_6px_18px_-14px_rgba(6,95,70,0.16)] rounded-xl p-5">
          <p className="text-xs font-semibold text-[#115e49]">
            Log Audit ({logRetentionDays} Hari)
          </p>
          <p className="font-mono text-3xl font-extrabold text-[#0b5e46] tabular-nums mt-2.5">
            {activityLogs.length}
          </p>
          <p className="text-xs text-[#2b6b57] mt-2">
            Otomatis bersih tiap {logRetentionDays} hari
          </p>
        </div>
      </div>

      {/* Pintasan Cepat Modul Utama */}
      {onOpenTab && (
        <div className="bg-white/95 border border-slate-300/80 shadow-[0_8px_22px_-18px_rgba(11,31,80,0.22)] rounded-xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0b1f50]">
              Pintasan Kelola Cepat
            </p>
            <span className="text-[11px] text-slate-500">
              Pilih modul untuk langsung mengubah konten
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {shortcuts.map((sc) => {
              const Icon = sc.icon;
              return (
                <button
                  key={sc.tab}
                  type="button"
                  onClick={() => onOpenTab(sc.tab)}
                  className="group text-left flex items-center gap-3 p-3.5 rounded-xl bg-[#f3f6fb] hover:bg-[#0b1f50] border border-slate-200/90 hover:border-[#0b1f50] transition-colors cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-lg bg-white border border-slate-200 group-hover:bg-[#1a3a82] group-hover:border-[#2c51a3] flex items-center justify-center text-[#0b1f50] group-hover:text-[#f5c451] shrink-0 transition-colors">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block text-xs font-bold text-[#0b1f50] group-hover:text-white truncate transition-colors">
                      {sc.label}
                    </span>
                    <span className="block text-[11px] text-slate-500 group-hover:text-blue-100/80 truncate mt-0.5 transition-colors">
                      {sc.desc}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Ringkasan Artikel & Pengumuman Aktif */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-300/80 shadow-[0_10px_24px_-18px_rgba(11,31,80,0.22)] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#0b1e49] to-[#122f6e] border-b border-white/10">
            <h2 className="font-display text-sm sm:text-base font-bold text-white">
              Artikel &amp; Berita Terbaru
            </h2>
            <button
              type="button"
              onClick={onOpenArticles}
              className="text-xs font-semibold text-[#f5c451] hover:text-white transition-colors cursor-pointer"
            >
              Kelola semua &rarr;
            </button>
          </div>
          <div className="p-5">
            {articles.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                Belum ada artikel yang tersimpan.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200/80">
                {articles.slice(0, 5).map((a) => (
                  <li
                    key={a.id}
                    className="py-3 px-2 -mx-2 first:pt-0 last:pb-0 rounded-lg hover:bg-[#f4f7fc] transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {a.judul}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {a.kategori} ·{' '}
                        <span className="font-mono tabular-nums">
                          {formatTanggalIndonesia(a.tanggal)}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold shrink-0 ${
                        a.status === 'terbit' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {a.status === 'terbit' ? 'Terbit' : 'Draf'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-300/80 shadow-[0_10px_24px_-18px_rgba(11,31,80,0.22)] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#0b1e49] to-[#122f6e] border-b border-white/10">
            <h2 className="font-display text-sm sm:text-base font-bold text-white">
              Pengumuman Kampus Aktif
            </h2>
            <button
              type="button"
              onClick={onOpenAnnouncements}
              className="text-xs font-semibold text-[#f5c451] hover:text-white transition-colors cursor-pointer"
            >
              Kelola &rarr;
            </button>
          </div>
          <div className="p-5">
            {announcements.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                Belum ada pengumuman aktif.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200/80">
                {announcements.slice(0, 5).map((ann) => (
                  <li key={ann.id} className="py-3 px-2 -mx-2 first:pt-0 last:pb-0 rounded-lg hover:bg-[#f4f7fc] transition-colors space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-[#17429f]">
                        {ann.label}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {ann.tanggal}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {ann.judul}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-1">
                      {ann.ringkas}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Riwayat Perubahan Database dengan Masa Kedaluwarsa Otomatis */}
      <div className="bg-white border border-slate-300/80 shadow-[0_10px_24px_-18px_rgba(11,31,80,0.22)] rounded-xl overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#0b1e49] to-[#122f6e] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm sm:text-base font-bold text-white">
              Riwayat Aktivitas Admin (Audit Log)
            </h2>
            <p className="text-xs text-blue-100/80 mt-0.5">
              Catatan lama otomatis kedaluwarsa dan dihapus setelah {logRetentionDays} hari agar log tidak menumpuk.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs font-semibold text-[#f5c451] bg-white/10 border border-white/15 px-2.5 py-1 rounded-md tabular-nums">
              {activityLogs.length} entri aktif
            </span>
            {canEdit && (
              <button
                type="button"
                disabled={pruning}
                onClick={() => void handlePrune()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-white/10 border border-white/20 hover:bg-white/20 disabled:opacity-60 rounded-lg cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-[#f5c451]" aria-hidden="true" />
                <span>
                  {pruning ? 'Membersihkan...' : 'Bersihkan Log Kedaluwarsa'}
                </span>
              </button>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#f1f5fb] border-b border-slate-200 text-xs font-bold text-[#0b1f50]">
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">Operator</th>
                <th className="py-3 px-4">Aksi</th>
                <th className="py-3 px-4">Modul</th>
                <th className="py-3 px-4">Sasaran</th>
                <th className="py-3 px-4 text-right">Kedaluwarsa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {activityLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-slate-500">
                    Belum ada catatan aktivitas admin yang aktif.
                  </td>
                </tr>
              ) : (
                activityLogs.map((log, idx) => (
                  <tr
                    key={log.id}
                    className={`transition-colors hover:bg-[#edf3fc] ${
                      idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('id-ID', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                        timeZone: 'Asia/Jakarta',
                      })}{' '}
                      WIB
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {log.actorEmail}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs font-semibold text-[#0b1f50] whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {log.module}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-800 max-w-md truncate">
                      {log.targetLabel}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-500 whitespace-nowrap">
                      {formatLogExpiryLabel(log, logRetentionDays)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
