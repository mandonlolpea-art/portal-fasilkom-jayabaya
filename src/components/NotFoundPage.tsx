// # Halaman 404 polos, rapi, & cerdas: menyarankan halaman terdekat saat pengguna salah ketik URL (mis. /admim -> /admin)
import { useMemo } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { suggestClosestRoutes, type AppView } from '../utils/articleStore';
import type { SiteLang } from '../utils/i18n';

interface NotFoundPageProps {
  path: string;
  onNavigate: (view: AppView) => void;
  onOpenSearch: () => void;
  lang?: SiteLang;
}

const QUICK_LINKS: { labelId: string; labelEn: string; view: AppView }[] = [
  { labelId: 'Beranda', labelEn: 'Home', view: { name: 'home' } },
  { labelId: 'Profil', labelEn: 'Profile', view: { name: 'profil' } },
  { labelId: 'Kalender', labelEn: 'Calendar', view: { name: 'kalender-akademik' } },
  { labelId: 'Artikel', labelEn: 'Articles', view: { name: 'articles' } },
  { labelId: 'Kontak', labelEn: 'Contact', view: { name: 'kontak' } },
];

export function NotFoundPage({
  path,
  onNavigate,
  onOpenSearch,
  lang = 'id',
}: NotFoundPageProps) {
  const isEn = lang === 'en';
  const safePath = path && path.startsWith('/') ? path.slice(0, 80) : `/${path}`.slice(0, 80);

  const suggestions = useMemo(() => suggestClosestRoutes(path, 3), [path]);

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 flex flex-col justify-between px-6 py-10 sm:py-14">
      <div className="max-w-xl w-full mx-auto flex items-center justify-between border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={() => onNavigate({ name: 'home' })}
          className="text-sm font-semibold tracking-tight text-[#0b2358] hover:text-[#1e56d9] transition-colors cursor-pointer"
        >
          {isEn ? 'Faculty of Computer Science' : 'Fakultas Ilmu Komputer'}
        </button>
        <span className="text-xs text-slate-500 whitespace-nowrap">
          Universitas Jayabaya
        </span>
      </div>

      <section className="max-w-xl w-full mx-auto py-16 sm:py-20">
        <div className="flex items-baseline gap-4 mb-5">
          <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-[#0b2358] tabular-nums">
            404
          </span>
          <span className="h-6 w-px bg-slate-300 self-center" aria-hidden="true" />
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isEn ? 'Page Not Found' : 'Halaman Tidak Ditemukan'}
          </h1>
        </div>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md">
          {isEn ? (
            <>
              The address <span className="font-mono text-slate-900">{safePath}</span> does not exist or may have been mistyped.
            </>
          ) : (
            <>
              Alamat <span className="font-mono text-slate-900">{safePath}</span> tidak tersedia atau mungkin salah ketik.
            </>
          )}
        </p>

        {suggestions.length > 0 && (
          <div className="mt-8 border-t border-slate-200 pt-5">
            <p className="text-xs font-medium text-slate-500 mb-3">
              {isEn ? 'Did you mean:' : 'Mungkin maksud Anda:'}
            </p>
            <ul className="divide-y divide-slate-100">
              {suggestions.map((item) => (
                <li key={item.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.view)}
                    className="w-full py-2.5 flex items-center justify-between gap-4 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e56d9]"
                  >
                    <span className="flex items-baseline gap-3 min-w-0">
                      <span className="text-sm font-semibold text-[#0b2358] group-hover:text-[#1e56d9] transition-colors">
                        {isEn ? item.labelEn : item.labelId}
                      </span>
                      <span className="font-mono text-xs text-slate-400 truncate">
                        {item.path}
                      </span>
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-slate-400 group-hover:text-[#1e56d9] group-hover:translate-x-0.5 transition-transform shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0b2358] hover:bg-[#13337f] rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'Back to Home' : 'Kembali ke Beranda'}
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-[#0b2358] border border-slate-300 hover:border-slate-400 rounded-md inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Search className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <span>{isEn ? 'Search site' : 'Cari halaman atau artikel'}</span>
          </button>
        </div>
      </section>

      <footer className="max-w-xl w-full mx-auto border-t border-slate-200 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <nav
          aria-label={isEn ? 'Helpful links' : 'Tautan cepat'}
          className="flex flex-wrap items-center gap-x-4 gap-y-1.5"
        >
          {QUICK_LINKS.map((link) => (
            <button
              key={link.labelId}
              type="button"
              onClick={() => onNavigate(link.view)}
              className="hover:text-[#0b2358] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEn ? link.labelEn : link.labelId}
            </button>
          ))}
        </nav>
        <span className="text-slate-400 whitespace-nowrap">Website Dummy</span>
      </footer>
    </div>
  );
}
