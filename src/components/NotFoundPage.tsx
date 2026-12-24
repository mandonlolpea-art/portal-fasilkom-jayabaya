// # Halaman 404 minimalis dan polos tanpa elemen dekoratif berlebihan
import type { AppView } from '../utils/articleStore';
import type { SiteLang } from '../utils/i18n';

interface NotFoundPageProps {
  path: string;
  onNavigate: (view: AppView) => void;
  onOpenSearch: () => void;
  lang?: SiteLang;
}

export function NotFoundPage({
  onNavigate,
  lang = 'id',
}: NotFoundPageProps) {
  const isEn = lang === 'en';

  return (
    <div className="min-h-screen w-full bg-[#151820] text-[#d0d5dd] flex flex-col items-center justify-center px-6 py-24 select-none">
      <div className="flex items-center justify-center gap-5">
        <span className="text-lg sm:text-xl font-normal tracking-[0.12em] text-[#e4e7ec] tabular-nums">
          404
        </span>
        <span
          className="h-7 w-px bg-[#475467]"
          aria-hidden="true"
        />
        <span className="text-sm sm:text-base font-light tracking-[0.22em] uppercase text-[#98a2b3]">
          {isEn ? 'Not Found' : 'Halaman Tidak Ditemukan'}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onNavigate({ name: 'home' })}
        className="mt-8 text-xs tracking-[0.08em] text-[#98a2b3] hover:text-white underline underline-offset-4 transition-colors cursor-pointer"
      >
        {isEn ? 'Back to Home' : 'Kembali ke Beranda'}
      </button>
    </div>
  );
}
