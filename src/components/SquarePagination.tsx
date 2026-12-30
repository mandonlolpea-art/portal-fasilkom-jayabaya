// # Komponen paginasi kotak seragam (« 1 2 3 ») untuk daftar artikel, berita, proker, rapat, penelitian, dan dosen
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import type { SiteLang } from '../utils/i18n';

interface SquarePaginationProps {
  currentPage: number;
  totalPages: number;
  onChange: (page: number) => void;
  ariaLabel: string;
  lang?: SiteLang;
  totalItems?: number;
  itemLabel?: string;
}

type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

function buildPageTokens(currentPage: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const tokens: PageToken[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    tokens.push('ellipsis-left');
  }
  for (let p = windowStart; p <= windowEnd; p += 1) {
    tokens.push(p);
  }
  if (windowEnd < totalPages - 1) {
    tokens.push('ellipsis-right');
  }
  tokens.push(totalPages);
  return tokens;
}

export function SquarePagination({
  currentPage,
  totalPages,
  onChange,
  ariaLabel,
  lang = 'id',
  totalItems,
  itemLabel,
}: SquarePaginationProps) {
  const safeTotal = Math.max(1, totalPages);
  const safeCurrent = Math.min(Math.max(1, currentPage), safeTotal);
  const tokens = buildPageTokens(safeCurrent, safeTotal);
  const canPrev = safeCurrent > 1;
  const canNext = safeCurrent < safeTotal;
  const isEn = lang === 'en';

  return (
    <div className="flex flex-col items-center gap-2.5 pt-6">
      <nav
        aria-label={ariaLabel}
        className="flex flex-wrap items-center justify-center gap-1.5"
      >
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onChange(Math.max(1, safeCurrent - 1))}
          aria-label={isEn ? 'Previous page' : 'Halaman sebelumnya'}
          className="w-9 h-9 rounded-lg border border-slate-300/90 bg-white text-slate-600 hover:border-[#0e296b] hover:text-[#0e296b] hover:-translate-y-0.5 disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-all duration-150 cursor-pointer shadow-[0_2px_6px_-4px_rgba(11,31,84,0.2)]"
        >
          <ChevronsLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        {tokens.map((token) => {
          if (typeof token !== 'number') {
            return (
              <span
                key={token}
                aria-hidden="true"
                className="w-8 h-9 flex items-center justify-center font-mono text-xs text-slate-400 select-none"
              >
                &hellip;
              </span>
            );
          }

          const isActive = token === safeCurrent;
          return (
            <button
              key={token}
              type="button"
              onClick={() => onChange(token)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={
                isEn ? `Go to page ${token}` : `Buka halaman ${token}`
              }
              className={`relative w-9 h-9 rounded-lg border text-xs font-bold font-mono tabular-nums flex items-center justify-center transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-[#0e296b] border-[#0e296b] text-white shadow-[0_8px_18px_-8px_rgba(14,41,107,0.65)]'
                  : 'bg-white border-slate-300/90 text-slate-700 hover:border-[#0e296b] hover:text-[#0e296b] hover:-translate-y-0.5 shadow-[0_2px_6px_-4px_rgba(11,31,84,0.18)]'
              }`}
            >
              {token}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-1 h-[2.5px] rounded-full accent-rule-blue-gold"
                />
              )}
            </button>
          );
        })}

        <button
          type="button"
          disabled={!canNext}
          onClick={() => onChange(Math.min(safeTotal, safeCurrent + 1))}
          aria-label={isEn ? 'Next page' : 'Halaman berikutnya'}
          className="w-9 h-9 rounded-lg border border-slate-300/90 bg-white text-slate-600 hover:border-[#0e296b] hover:text-[#0e296b] hover:-translate-y-0.5 disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-all duration-150 cursor-pointer shadow-[0_2px_6px_-4px_rgba(11,31,84,0.2)]"
        >
          <ChevronsRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </nav>

      {typeof totalItems === 'number' && totalItems > 0 && (
        <p className="font-mono text-[11px] text-slate-500 tabular-nums">
          {isEn
            ? `Page ${safeCurrent} of ${safeTotal} · ${totalItems}${itemLabel ? ` ${itemLabel}` : ''}`
            : `Halaman ${safeCurrent} dari ${safeTotal} · ${totalItems}${itemLabel ? ` ${itemLabel}` : ''}`}
        </p>
      )}
    </div>
  );
}
