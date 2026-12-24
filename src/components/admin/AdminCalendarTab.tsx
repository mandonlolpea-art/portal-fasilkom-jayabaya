// # File tab Pengumuman & Kalender Akademik Admin: pengumuman strip (termasuk tautan ke artikel), periode akademik, dan jadwal kalender dengan kelompok bebas
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type {
  AcademicCalendarData,
  AcademicCalendarRow,
  AnnouncementItem,
  AnnouncementTargetView,
  Article,
  FacultySettingsPayload,
} from '../../types/faculty';
import {
  validateAnnouncementForm,
  validateCalendarEventForm,
  validateCalendarMetaForm,
} from '../../utils/adminFormValidation';
import type { FieldErrors } from '../../utils/articleStore';
import {
  deleteAdminAnnouncement,
  deleteAdminCalendarEvent,
  saveAdminAnnouncement,
  saveAdminCalendarEvent,
  saveAdminSettings,
} from '../../utils/portalApi';
import { AdminSectionHeader, type DeleteModalState } from './AdminShared';

const DEFAULT_CALENDAR_SECTIONS = [
  'A. Pra Semester',
  'B. Kegiatan Akademik',
  'D. Batas Akhir Pelaporan Akademik',
  'E. Hari Libur dan Cuti Bersama',
];

type CalendarSubView = 'semua' | 'pengumuman' | 'periode' | 'jadwal';

export function AdminCalendarTab({
  announcements,
  academicCalendar,
  articles,
  settings,
  canEdit,
  onSuccess,
  onError,
  onAskDelete,
}: {
  announcements: AnnouncementItem[];
  academicCalendar: AcademicCalendarData;
  articles: Article[];
  settings: FacultySettingsPayload;
  canEdit: boolean;
  onSuccess: (msg: string) => Promise<void> | void;
  onError: (msg: string) => void;
  onAskDelete: (req: DeleteModalState) => void;
}) {
  const [subView, setSubView] = useState<CalendarSubView>('semua');
  const annSectionRef = useRef<HTMLElement | null>(null);
  const calSectionRef = useRef<HTMLElement | null>(null);

  const sortedArticles = useMemo(
    () => [...articles].sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    [articles],
  );

  // Form Pengumuman
  const [editingAnnId, setEditingAnnId] = useState<string | undefined>(undefined);
  const [annForm, setAnnForm] = useState<Omit<AnnouncementItem, 'id'>>({
    label: 'Info Akademik',
    judul: '',
    tanggal: '',
    ringkas: '',
    targetView: 'kalender-akademik',
    targetSlug: '',
  });
  const [annErrors, setAnnErrors] = useState<
    FieldErrors<'label' | 'judul' | 'tanggal' | 'ringkas'>
  >({});
  const [savingAnn, setSavingAnn] = useState(false);

  // Form Jadwal Kalender
  const [editingCalId, setEditingCalId] = useState<string | undefined>(undefined);
  const [calForm, setCalForm] = useState<Omit<AcademicCalendarRow, 'id'>>({
    bagian: 'B. Kegiatan Akademik',
    kegiatan: '',
    periode: '',
  });
  const [calErrors, setCalErrors] = useState<
    FieldErrors<'bagian' | 'kegiatan' | 'periode'>
  >({});
  const [savingCal, setSavingCal] = useState(false);

  // Metadata Tahun Akademik & Semester Antara
  const [metaJudul, setMetaJudul] = useState(settings.academicCalendarMeta.judul);
  const [metaSubtitle, setMetaSubtitle] = useState(
    settings.academicCalendarMeta.subtitle,
  );
  const [metaIntro, setMetaIntro] = useState(settings.academicCalendarMeta.intro);
  const [metaPenetapan, setMetaPenetapan] = useState(
    settings.academicCalendarMeta.penetapan,
  );
  const [metaCatatan, setMetaCatatan] = useState(
    settings.academicCalendarMeta.catatanPenutup,
  );
  const [metaAntaraPeriode, setMetaAntaraPeriode] = useState(
    settings.academicCalendarMeta.semesterAntara.periode,
  );
  const [metaAntaraRincian, setMetaAntaraRincian] = useState(
    settings.academicCalendarMeta.semesterAntara.rincian.join('\n'),
  );
  const [metaErrors, setMetaErrors] = useState<
    FieldErrors<'judul' | 'subtitle' | 'intro'>
  >({});
  const [savingMeta, setSavingMeta] = useState(false);

  useEffect(() => {
    setMetaJudul(settings.academicCalendarMeta.judul);
    setMetaSubtitle(settings.academicCalendarMeta.subtitle);
    setMetaIntro(settings.academicCalendarMeta.intro);
    setMetaPenetapan(settings.academicCalendarMeta.penetapan);
    setMetaCatatan(settings.academicCalendarMeta.catatanPenutup);
    setMetaAntaraPeriode(settings.academicCalendarMeta.semesterAntara.periode);
    setMetaAntaraRincian(
      settings.academicCalendarMeta.semesterAntara.rincian.join('\n'),
    );
  }, [settings]);

  const extraSectionTitles = useMemo(
    () => (academicCalendar.extraSections ?? []).map((sec) => sec.title),
    [academicCalendar.extraSections],
  );

  const sectionSuggestions = useMemo(
    () => Array.from(new Set([...DEFAULT_CALENDAR_SECTIONS, ...extraSectionTitles])),
    [extraSectionTitles],
  );

  const allCalendarRows: AcademicCalendarRow[] = useMemo(
    () => [
      ...academicCalendar.praSemester,
      ...academicCalendar.kegiatanAkademik,
      ...academicCalendar.batasPelaporan,
      ...academicCalendar.hariLibur,
      ...(academicCalendar.extraSections ?? []).flatMap((sec) => sec.rows),
    ],
    [academicCalendar],
  );

  const describeAnnouncementTarget = (ann: AnnouncementItem): string => {
    if (ann.targetView === 'article-detail' || ann.targetSlug) {
      const matched = articles.find((a) => a.slug === ann.targetSlug);
      return matched
        ? `Artikel: ${matched.judul}`
        : `Artikel: ${ann.targetSlug ?? 'Detail'}`;
    }
    if (ann.targetView === 'articles') return 'Semua Artikel & Berita';
    if (ann.targetView === 'beasiswa') return 'Halaman Beasiswa';
    if (ann.targetView === 'proker') return 'Halaman Program Kerja';
    return 'Kalender Akademik';
  };

  const handleSaveAnn = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateAnnouncementForm(annForm);
    if (Object.keys(errors).length > 0) {
      setAnnErrors(errors);
      onError('Lengkapi seluruh kolom pengumuman yang ditandai merah.');
      return;
    }
    if (annForm.targetView === 'article-detail' && !annForm.targetSlug?.trim()) {
      onError('Pilih artikel tujuan untuk pengumuman yang diarahkan ke artikel tertentu.');
      return;
    }
    setAnnErrors({});
    setSavingAnn(true);
    try {
      const wasEditing = Boolean(editingAnnId);
      await saveAdminAnnouncement(
        {
          label: annForm.label,
          judul: annForm.judul,
          tanggal: annForm.tanggal,
          ringkas: annForm.ringkas,
          targetView: annForm.targetView ?? 'kalender-akademik',
          targetSlug:
            annForm.targetView === 'article-detail'
              ? annForm.targetSlug
              : undefined,
        },
        editingAnnId,
      );
      setEditingAnnId(undefined);
      setAnnForm({
        label: 'Info Akademik',
        judul: '',
        tanggal: '',
        ringkas: '',
        targetView: 'kalender-akademik',
        targetSlug: '',
      });
      await onSuccess(
        wasEditing
          ? 'Pengumuman berhasil diperbarui.'
          : 'Pengumuman baru berhasil ditambahkan.',
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal menyimpan pengumuman.');
    } finally {
      setSavingAnn(false);
    }
  };

  const handleSaveCal = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateCalendarEventForm(calForm);
    if (Object.keys(errors).length > 0) {
      setCalErrors(errors);
      onError('Mohon isi kelompok kalender, nama kegiatan, dan periode dengan lengkap.');
      return;
    }
    setCalErrors({});
    setSavingCal(true);
    try {
      const wasEditing = Boolean(editingCalId);
      await saveAdminCalendarEvent(calForm, editingCalId);
      setEditingCalId(undefined);
      setCalForm({
        bagian: 'B. Kegiatan Akademik',
        kegiatan: '',
        periode: '',
      });
      await onSuccess(
        wasEditing
          ? 'Agenda kalender berhasil diperbarui.'
          : 'Agenda kalender berhasil ditambahkan.',
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal menyimpan agenda.');
    } finally {
      setSavingCal(false);
    }
  };

  const handleSaveMeta = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateCalendarMetaForm({
      judul: metaJudul,
      subtitle: metaSubtitle,
      intro: metaIntro,
    });
    if (Object.keys(errors).length > 0) {
      setMetaErrors(errors);
      onError('Judul, subjudul, dan pengantar kalender akademik wajib diisi.');
      return;
    }
    setMetaErrors({});
    setSavingMeta(true);
    try {
      const nextPayload: FacultySettingsPayload = {
        ...settings,
        academicCalendarMeta: {
          judul: metaJudul.trim(),
          subtitle: metaSubtitle.trim(),
          intro: metaIntro.trim(),
          penetapan: metaPenetapan.trim(),
          catatanPenutup: metaCatatan.trim(),
          semesterAntara: {
            periode: metaAntaraPeriode.trim(),
            rincian: metaAntaraRincian
              .split('\n')
              .map((r) => r.trim())
              .filter(Boolean),
          },
        },
      };
      await saveAdminSettings(nextPayload);
      await onSuccess('Tahun Akademik & metadata kalender berhasil diperbarui.');
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Gagal menyimpan metadata kalender.',
      );
    } finally {
      setSavingMeta(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Pemilih Bagian Modul di Halaman Ini */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 px-2">
          Fokus Bagian:
        </span>
        {(
          [
            { id: 'semua', label: 'Semua Bagian (3)' },
            { id: 'pengumuman', label: `1. Pengumuman (${announcements.length})` },
            { id: 'periode', label: '2. Tahun Ajaran' },
            { id: 'jadwal', label: `3. Jadwal Kalender (${allCalendarRows.length})` },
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

      {/* 1. Admin — Pengumuman Kampus */}
      {(subView === 'semua' || subView === 'pengumuman') && (
        <section
          ref={annSectionRef}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <AdminSectionHeader
            title="Bagian 1 — Pengumuman Kampus (Strip Beranda & Sorotan)"
            description="Tampil pada strip informasi berjalan di Beranda dan dapat diarahkan ke Kalender, Beasiswa, Proker, atau Artikel & Berita."
            badgeText={`${announcements.length} item`}
          />

          {canEdit && (
            <form
              onSubmit={handleSaveAnn}
              noValidate
              className="space-y-3 p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200"
            >
              {editingAnnId && (
                <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-[#0e224d]">
                  Sedang mengubah pengumuman: <strong>{annForm.judul}</strong>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <label
                    htmlFor="ann-label"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Label Pengumuman
                  </label>
                  <input
                    id="ann-label"
                    type="text"
                    placeholder="Info Akademik"
                    value={annForm.label}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, label: e.target.value }))
                    }
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      annErrors.label ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {annErrors.label && (
                    <p className="text-[11px] text-red-600 mt-1">{annErrors.label}</p>
                  )}
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="ann-tanggal"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tanggal / Periode
                  </label>
                  <input
                    id="ann-tanggal"
                    type="text"
                    placeholder="26 November 2026"
                    value={annForm.tanggal}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, tanggal: e.target.value }))
                    }
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      annErrors.tanggal ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {annErrors.tanggal && (
                    <p className="text-[11px] text-red-600 mt-1">{annErrors.tanggal}</p>
                  )}
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="ann-target"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tautan Tujuan
                  </label>
                  <select
                    id="ann-target"
                    value={annForm.targetView ?? 'kalender-akademik'}
                    onChange={(e) => {
                      const nextView = e.target.value as AnnouncementTargetView;
                      setAnnForm((p) => ({
                        ...p,
                        targetView: nextView,
                        targetSlug:
                          nextView === 'article-detail'
                            ? p.targetSlug || sortedArticles[0]?.slug || ''
                            : '',
                      }));
                    }}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="kalender-akademik">Tujuan: Kalender Akademik</option>
                    <option value="beasiswa">Tujuan: Beasiswa</option>
                    <option value="proker">Tujuan: Program Kerja</option>
                    <option value="articles">Tujuan: Semua Artikel &amp; Berita</option>
                    <option value="article-detail">Tujuan: Artikel / Berita Tertentu</option>
                  </select>
                </div>

                {annForm.targetView === 'article-detail' && (
                  <div className="md:col-span-12">
                    <label
                      htmlFor="ann-article-slug"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Pilih Artikel / Berita yang Dituju
                    </label>
                    <select
                      id="ann-article-slug"
                      value={annForm.targetSlug ?? ''}
                      onChange={(e) =>
                        setAnnForm((p) => ({ ...p, targetSlug: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="">-- Pilih Artikel / Berita --</option>
                      {sortedArticles.map((art) => (
                        <option key={art.id} value={art.slug}>
                          {art.judul} {art.status === 'draf' ? '(Draf)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="md:col-span-6">
                  <label
                    htmlFor="ann-judul"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Judul Pengumuman
                  </label>
                  <input
                    id="ann-judul"
                    type="text"
                    placeholder="Judul pengumuman (min. 5 karakter)"
                    value={annForm.judul}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, judul: e.target.value }))
                    }
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      annErrors.judul ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {annErrors.judul && (
                    <p className="text-[11px] text-red-600 mt-1">{annErrors.judul}</p>
                  )}
                </div>

                <div className="md:col-span-6">
                  <label
                    htmlFor="ann-ringkas"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Ringkasan Pengumuman
                  </label>
                  <input
                    id="ann-ringkas"
                    type="text"
                    placeholder="Ringkasan pengumuman (min. 8 karakter)"
                    value={annForm.ringkas}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, ringkas: e.target.value }))
                    }
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      annErrors.ringkas ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {annErrors.ringkas && (
                    <p className="text-[11px] text-red-600 mt-1">{annErrors.ringkas}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingAnn}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {savingAnn
                      ? 'Menyimpan...'
                      : editingAnnId
                        ? 'Perbarui Pengumuman'
                        : 'Tambah Pengumuman'}
                  </span>
                </button>
                {editingAnnId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAnnId(undefined);
                      setAnnErrors({});
                      setAnnForm({
                        label: 'Info Akademik',
                        judul: '',
                        tanggal: '',
                        ringkas: '',
                        targetView: 'kalender-akademik',
                        targetSlug: '',
                      });
                    }}
                    className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg bg-white cursor-pointer"
                  >
                    Batal Ubah
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-200 pt-1">
            {announcements.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Belum ada pengumuman kampus tersimpan.
              </p>
            ) : (
              announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-[#1e56d9]">
                        {ann.label}
                      </span>{' '}
                      · <span className="font-mono tabular-nums">{ann.tanggal}</span>
                      {' · '}
                      <span className="text-slate-600">
                        {describeAnnouncementTarget(ann)}
                      </span>
                    </p>
                    <p className="text-sm font-semibold text-slate-900">{ann.judul}</p>
                    <p className="text-xs text-slate-600">{ann.ringkas}</p>
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAnnId(ann.id);
                          setAnnErrors({});
                          setAnnForm({
                            label: ann.label,
                            judul: ann.judul,
                            tanggal: ann.tanggal,
                            ringkas: ann.ringkas,
                            targetSlug: ann.targetSlug ?? '',
                            targetView:
                              ann.targetView ??
                              (ann.targetSlug ? 'article-detail' : 'kalender-akademik'),
                          });
                          annSectionRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          });
                        }}
                        aria-label={`Ubah '${ann.judul}'`}
                        className="p-1.5 rounded border border-slate-200 text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAskDelete({
                            title: 'Hapus pengumuman ini?',
                            description: `Pengumuman "${ann.judul}" akan dihapus dari portal.`,
                            onConfirm: async () => {
                              await deleteAdminAnnouncement(ann.id);
                              if (editingAnnId === ann.id) {
                                setEditingAnnId(undefined);
                                setAnnErrors({});
                                setAnnForm({
                                  label: 'Info Akademik',
                                  judul: '',
                                  tanggal: '',
                                  ringkas: '',
                                  targetView: 'kalender-akademik',
                                  targetSlug: '',
                                });
                              }
                              await onSuccess('Pengumuman berhasil dihapus.');
                            },
                          })
                        }
                        aria-label={`Hapus '${ann.judul}'`}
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

      {/* 2. Admin — Periode & Tahun Akademik */}
      {(subView === 'semua' || subView === 'periode') && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <AdminSectionHeader
            title="Bagian 2 — Tahun Akademik & Semester Antara"
            description="Ubah tahun ajaran aktif, keterangan penetapan, serta rincian Semester Antara pada halaman Kalender Akademik."
            badgeText="Metadata Kalender"
          />

          <form
            onSubmit={handleSaveMeta}
            noValidate
            className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200"
          >
            <div>
              <label
                htmlFor="meta-judul"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Judul Kalender
              </label>
              <input
                id="meta-judul"
                type="text"
                value={metaJudul}
                disabled={!canEdit}
                onChange={(e) => setMetaJudul(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                  metaErrors.judul ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {metaErrors.judul && (
                <p className="text-[11px] text-red-600 mt-1">{metaErrors.judul}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="meta-subtitle"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Subjudul / Lembaga
              </label>
              <input
                id="meta-subtitle"
                type="text"
                value={metaSubtitle}
                disabled={!canEdit}
                onChange={(e) => setMetaSubtitle(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                  metaErrors.subtitle ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {metaErrors.subtitle && (
                <p className="text-[11px] text-red-600 mt-1">{metaErrors.subtitle}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="meta-intro"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Pengantar Kalender
              </label>
              <input
                id="meta-intro"
                type="text"
                value={metaIntro}
                disabled={!canEdit}
                onChange={(e) => setMetaIntro(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                  metaErrors.intro ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {metaErrors.intro && (
                <p className="text-[11px] text-red-600 mt-1">{metaErrors.intro}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="meta-penetapan"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Tanggal Penetapan
              </label>
              <input
                id="meta-penetapan"
                type="text"
                value={metaPenetapan}
                disabled={!canEdit}
                onChange={(e) => setMetaPenetapan(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="meta-antara-periode"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Periode Semester Antara
              </label>
              <input
                id="meta-antara-periode"
                type="text"
                value={metaAntaraPeriode}
                disabled={!canEdit}
                onChange={(e) => setMetaAntaraPeriode(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="meta-catatan"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Catatan Penutup
              </label>
              <input
                id="meta-catatan"
                type="text"
                value={metaCatatan}
                disabled={!canEdit}
                onChange={(e) => setMetaCatatan(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div className="md:col-span-2">
              <label
                htmlFor="meta-antara-rincian"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Rincian Semester Antara (1 poin per baris)
              </label>
              <textarea
                id="meta-antara-rincian"
                rows={3}
                value={metaAntaraRincian}
                disabled={!canEdit}
                onChange={(e) => setMetaAntaraRincian(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              />
            </div>
            {canEdit && (
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={savingMeta}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {savingMeta ? 'Menyimpan...' : 'Simpan Periode Akademik'}
                </button>
              </div>
            )}
          </form>
        </section>
      )}

      {/* 3. Admin — Daftar Baris Jadwal Kalender Akademik */}
      {(subView === 'semua' || subView === 'jadwal') && (
        <section
          ref={calSectionRef}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <AdminSectionHeader
            title="Bagian 3 — Daftar Jadwal Kalender Akademik"
            description="Ketik nama kelompok kalender secara bebas (atau pilih saran kelompok yang ada), lalu isi nama kegiatan dan tanggalnya."
            badgeText={`${allCalendarRows.length} jadwal`}
          />

          {canEdit && (
            <form
              onSubmit={handleSaveCal}
              noValidate
              className="space-y-3 p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200"
            >
              {editingCalId && (
                <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-[#0e224d]">
                  Sedang mengubah jadwal: <strong>{calForm.kegiatan}</strong>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <label
                    htmlFor="cal-bagian"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Kelompok Kalender (Isi Bebas)
                  </label>
                  <input
                    id="cal-bagian"
                    type="text"
                    list="kelompok-kalender-suggestions"
                    placeholder="Contoh: B. Kegiatan Akademik atau C. Wisuda"
                    value={calForm.bagian}
                    onChange={(e) =>
                      setCalForm((p) => ({
                        ...p,
                        bagian: e.target.value,
                      }))
                    }
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      calErrors.bagian ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  <datalist id="kelompok-kalender-suggestions">
                    {sectionSuggestions.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                  {calErrors.bagian && (
                    <p className="text-[11px] text-red-600 mt-1">{calErrors.bagian}</p>
                  )}
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="cal-kegiatan"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Nama Kegiatan
                  </label>
                  <input
                    id="cal-kegiatan"
                    type="text"
                    placeholder="Contoh: Ujian Tengah Semester"
                    value={calForm.kegiatan}
                    onChange={(e) =>
                      setCalForm((p) => ({ ...p, kegiatan: e.target.value }))
                    }
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      calErrors.kegiatan ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {calErrors.kegiatan && (
                    <p className="text-[11px] text-red-600 mt-1">{calErrors.kegiatan}</p>
                  )}
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="cal-periode"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Periode / Tanggal
                  </label>
                  <input
                    id="cal-periode"
                    type="text"
                    placeholder="15 Februari – 9 April 2027"
                    value={calForm.periode}
                    onChange={(e) =>
                      setCalForm((p) => ({ ...p, periode: e.target.value }))
                    }
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white ${
                      calErrors.periode ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {calErrors.periode && (
                    <p className="text-[11px] text-red-600 mt-1">{calErrors.periode}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingCal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1e56d9] hover:bg-[#0e224d] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {savingCal
                      ? 'Menyimpan...'
                      : editingCalId
                        ? 'Perbarui Jadwal'
                        : 'Tambah Jadwal'}
                  </span>
                </button>
                {editingCalId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCalId(undefined);
                      setCalErrors({});
                      setCalForm({
                        bagian: 'B. Kegiatan Akademik',
                        kegiatan: '',
                        periode: '',
                      });
                    }}
                    className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg bg-white cursor-pointer"
                  >
                    Batal Ubah
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="overflow-x-auto pt-1">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-3">Kelompok</th>
                  <th className="py-2.5 px-3">Kegiatan</th>
                  <th className="py-2.5 px-3">Periode</th>
                  {canEdit && <th className="py-2.5 px-3 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {allCalendarRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                      {row.bagian}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900">
                      {row.kegiatan}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {row.periode}
                    </td>
                    {canEdit && (
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCalId(row.id);
                              setCalErrors({});
                              setCalForm({
                                bagian: row.bagian,
                                kegiatan: row.kegiatan,
                                periode: row.periode,
                              });
                              calSectionRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start',
                              });
                            }}
                            aria-label={`Ubah '${row.kegiatan}'`}
                            className="p-1.5 rounded border border-slate-200 text-[#1e56d9] hover:bg-blue-50 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onAskDelete({
                                title: 'Hapus agenda kalender ini?',
                                description: `Jadwal "${row.kegiatan}" (${row.periode}) akan dihapus.`,
                                onConfirm: async () => {
                                  await deleteAdminCalendarEvent(row.id);
                                  if (editingCalId === row.id) {
                                    setEditingCalId(undefined);
                                    setCalErrors({});
                                    setCalForm({
                                      bagian: 'B. Kegiatan Akademik',
                                      kegiatan: '',
                                      periode: '',
                                    });
                                  }
                                  await onSuccess('Agenda kalender berhasil dihapus.');
                                },
                              })
                            }
                            aria-label={`Hapus '${row.kegiatan}'`}
                            className="p-1.5 rounded border border-slate-200 text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
