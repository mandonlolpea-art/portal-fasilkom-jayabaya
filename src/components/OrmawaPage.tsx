// # Halaman Organisasi Mahasiswa (/ormawa): ringkas, modern, dan tersinkron penuh dengan Dashboard Admin
import { ArrowLeft, ArrowRight, ArrowUpRight, Users } from 'lucide-react';
import type { OrmawaItem } from '../types/faculty';
import type { AppView } from '../utils/articleStore';
import type { SiteLang } from '../utils/i18n';
import { DEFAULT_ORMAWA_ITEMS } from '../utils/serverValidation';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface OrmawaPageProps {
  ormawaItems?: OrmawaItem[];
  lang?: SiteLang;
  onNavigate: (view: AppView) => void;
}

const SAFE_EXTERNAL_URL_RE = /^https?:\/\//i;

function getSafeExternalUrl(raw?: string): string {
  const trimmed = raw?.trim() ?? '';
  if (!trimmed || !SAFE_EXTERNAL_URL_RE.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

const ROLE_TRANSLATIONS: Record<string, string> = {
  legislatif: 'Legislative',
  pengawasan: 'Oversight',
  himpunan: 'Association',
  organisasi: 'Organization',
  komunitas: 'Community',
};

const DESC_TRANSLATIONS: Record<string, string> = {
  'sema-fik': 'Student aspirations and faculty-level coordination.',
  'bpm-fik': 'Oversight, legislation, and student program review.',
  'hmsi-fik': 'Academic collaboration, technology, and career growth.',
};

const NAME_TRANSLATIONS: Record<string, string> = {
  'sema-fik': 'Student Senate',
  'bpm-fik': 'Student Representative Body',
  'hmsi-fik': 'Information Systems Association',
};

export function OrmawaPage({
  ormawaItems,
  lang = 'id',
  onNavigate,
}: OrmawaPageProps) {
  const isEn = lang === 'en';
  const items = Array.isArray(ormawaItems) ? ormawaItems : DEFAULT_ORMAWA_ITEMS;

  return (
    <div className="editorial-grid-bg min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Banner Header Biru Bersih dengan Tekstur Titik & Siku Emas */}
      <section className="relative bg-[#081b47] text-white overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/ldkm-2026-fik.jpg"
          objectPositionClass="object-center"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[112px] sm:pt-[122px] lg:pt-[148px] pb-11 sm:pb-14 animate-fade-up">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#ffd166]">
                {isEn ? 'Student Life · FIK Jayabaya' : 'Kemahasiswaan · FIK Jayabaya'}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-white tracking-[-0.025em] leading-[1.12] [text-wrap:balance]">
                {isEn ? 'Student Organizations' : 'Organisasi Mahasiswa'}
              </h1>
              <p className="text-sm sm:text-[15px] text-blue-100/85 leading-relaxed max-w-xl">
                {isEn
                  ? 'Aspiration, collaboration, and student leadership across FIK.'
                  : 'Ruang aspirasi, kolaborasi, dan kepemimpinan mahasiswa FIK.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="px-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 backdrop-blur-sm text-left">
                <p className="font-mono text-lg font-bold text-[#ffd166] leading-none tabular-nums">
                  {String(items.length).padStart(2, '0')}
                </p>
                <p className="text-[11px] text-blue-100/80 mt-1">
                  {isEn ? 'Active Bodies' : 'Lembaga Aktif'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'home' })}
                className="btn-lift inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{isEn ? 'Back Home' : 'Beranda'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Kartu Ringkas & Tersinkron CMS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
            <Users className="w-7 h-7 text-slate-400 mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#0b1f50]">
              {isEn ? 'No student organizations listed yet.' : 'Belum ada data organisasi mahasiswa.'}
            </p>
          </div>
        ) : (
          <ScrollReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((org, idx) => {
                const safeHref = getSafeExternalUrl(org.tautan);
                const roleLabel = isEn
                  ? ROLE_TRANSLATIONS[org.peran.trim().toLowerCase()] ?? org.peran
                  : org.peran;
                const displayName = isEn ? NAME_TRANSLATIONS[org.id] ?? org.nama : org.nama;
                const displayDesc = isEn
                  ? DESC_TRANSLATIONS[org.id] ?? org.deskripsi
                  : org.deskripsi;
                const indexText = String(idx + 1).padStart(2, '0');

                return (
                  <article
                    key={org.id}
                    className="group relative bg-white rounded-2xl border border-slate-200/90 hover-lift-card top-rule-sweep overflow-hidden p-6 sm:p-7 flex flex-col justify-between shadow-[0_10px_28px_-22px_rgba(11,31,84,0.22)]"
                  >
                    <div>
                      {/* Baris atas: Emblem / Logo + Nomor & Peran (tanpa pill) */}
                      <div className="flex items-start justify-between gap-4 mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-[#f4f7fc] border border-slate-200/80 flex items-center justify-center p-2.5 shrink-0 overflow-hidden">
                          {org.logo ? (
                            <ResilientImage
                              src={org.logo}
                              alt={`Logo ${org.nama}`}
                              className="w-full h-full object-contain"
                              fallbackTitle={org.singkatan}
                            />
                          ) : (
                            <img
                              src="/images/logo-unjaya.png"
                              alt={`Logo ${org.nama}`}
                              className="w-full h-full object-contain"
                            />
                          )}
                        </div>
                        <div className="text-right leading-tight">
                          <p className="font-mono text-xs font-bold text-[#1e56d9] tabular-nums">
                            {indexText}
                          </p>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 mt-1">
                            {roleLabel}
                          </p>
                        </div>
                      </div>

                      {/* Akronim + Judul + 1 kalimat ringkas */}
                      <p className="font-display text-2xl font-extrabold text-[#0b1f50] tracking-tight">
                        {org.singkatan}
                      </p>
                      <h2 className="text-sm font-semibold text-[#1e56d9] mt-0.5 leading-snug">
                        {displayName}
                      </h2>
                      <p className="text-[13.5px] text-slate-600 leading-relaxed mt-3 line-clamp-2">
                        {displayDesc}
                      </p>
                    </div>

                    {/* Footer kartu: Tautan nyata jika diisi Admin, atau label status tenang */}
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      {safeHref ? (
                        <>
                          <span className="text-[11px] font-medium text-slate-400">
                            {isEn ? 'Official Channel' : 'Kanal Resmi'}
                          </span>
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0b1f50] hover:text-[#1e56d9] transition-colors"
                          >
                            <span>{isEn ? 'Visit' : 'Kunjungi'}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        </>
                      ) : (
                        <>
                          <span className="text-[11px] font-medium text-slate-500">
                            {isEn ? 'Active · FIK Unjaya' : 'Aktif · FIK Unjaya'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onNavigate({ name: 'proker' })}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e56d9] hover:text-[#0b1f50] transition-colors cursor-pointer"
                          >
                            <span>{isEn ? 'Programs' : 'Proker'}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </ScrollReveal>
        )}

        {/* Baris Tautan Ringkas Bawah */}
        <div className="mt-8 bg-white border border-slate-200/90 rounded-2xl px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm font-semibold text-[#0b1f50]">
            {isEn
              ? 'Want to collaborate on campus activities?'
              : 'Ingin berkolaborasi dalam kegiatan kampus?'}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'proker' })}
              className="inline-flex items-center gap-1.5 text-[#1e56d9] hover:text-[#0b1f50] transition-colors cursor-pointer"
            >
              <span>{isEn ? 'Work Programs' : 'Program Kerja'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'kontak' })}
              className="inline-flex items-center gap-1.5 text-[#0b1f50] hover:text-[#1e56d9] transition-colors cursor-pointer"
            >
              <span>{isEn ? 'Faculty Contact' : 'Kontak Fakultas'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
