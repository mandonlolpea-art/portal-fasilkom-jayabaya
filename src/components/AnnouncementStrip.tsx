// # File komponen Pita Info Fakultas: marquee horizontal mulus yang jeda otomatis saat kursor diarahkan (hover/focus)
import { useMemo } from 'react';
import type { AnnouncementItem } from '../types/faculty';
import type { AppView } from '../utils/articleStore';
import { useAutoTranslator } from '../utils/autoTranslate';
import { getTranslation, type SiteLang } from '../utils/i18n';
import { ArrowUpRight, Megaphone } from 'lucide-react';

interface AnnouncementStripProps {
  items: AnnouncementItem[];
  onNavigate: (view: AppView) => void;
  lang?: SiteLang;
}

export function AnnouncementStrip({
  items,
  onNavigate,
  lang = 'id',
}: AnnouncementStripProps) {
  const t = getTranslation(lang);

  const textsToTranslate = useMemo(
    () => items.flatMap((it) => [it.label, it.judul, it.ringkas]),
    [items],
  );
  const tr = useAutoTranslator(lang, textsToTranslate);

  if (items.length === 0) {
    return null;
  }

  const handleAction = (item: AnnouncementItem) => {
    if (item.targetSlug) {
      onNavigate({ name: 'article-detail', slug: item.targetSlug });
      return;
    }
    if (item.targetView && item.targetView !== 'article-detail') {
      onNavigate({ name: item.targetView });
    }
  };

  const trackItems = [...items, ...items];

  return (
    <div
      aria-label={
        lang === 'en'
          ? 'Faculty of Computer Science Announcements'
          : 'Info Fakultas Ilmu Komputer'
      }
      className="marquee-wrapper relative bg-[var(--color-primary-dark)] text-white border-t-[3px] border-[var(--color-accent)] border-b border-white/15 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto flex items-center">
        {/* Label Tetap di Kiri */}
        <div className="relative z-10 bg-[var(--color-primary-dark)] pl-4 sm:pl-6 lg:pl-8 pr-4 py-3 flex items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-accent)] text-[var(--color-ink)] text-[11px] font-extrabold uppercase tracking-wider shrink-0 shadow-[0_2px_10px_rgba(255,148,8,0.35)]">
            <Megaphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.nav.infoBadge}</span>
          </span>
        </div>

        {/* Teks Berjalan Horizontal dengan fade lembut di kedua sisi (berhenti saat hover/focus) */}
        <div className="flex-1 overflow-hidden py-3 marquee-fade-mask">
          <div className="marquee-track items-center gap-10 pr-10">
            {trackItems.map((item, idx) => {
              const hasTarget = Boolean(item.targetView || item.targetSlug);
              return (
                <div
                  key={`${item.id}-${idx}`}
                  className="inline-flex items-center gap-3 shrink-0 text-xs sm:text-sm"
                >
                  <span className="text-[var(--color-accent)] text-[10px]" aria-hidden="true">
                    &#9670;
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#FFE2B5] font-semibold">
                    {tr(item.label)}
                  </span>
                  <span className="text-white/35" aria-hidden="true">
                    ·
                  </span>
                  {hasTarget ? (
                    <button
                      type="button"
                      onClick={() => handleAction(item)}
                      className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[var(--color-accent)] transition-colors cursor-pointer"
                    >
                      <span>{tr(item.judul)}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#FFE2B5]" aria-hidden="true" />
                    </button>
                  ) : (
                    <span className="font-semibold text-white">{tr(item.judul)}</span>
                  )}
                  <span className="hidden md:inline text-[var(--color-soft)]/85">
                    — {tr(item.ringkas)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
