// # File komponen Footer: latar deep sapphire mesh + siluet kampus, emblem logo melingkar ala ITB, 5 ikon sosmed WA/Email/IG/YT/FB, & tautan cepat
import type { FacultyContactSettings } from '../types/faculty';
import type { AppView } from '../utils/articleStore';
import { getTranslation, type SiteLang } from '../utils/i18n';

interface FooterProps {
  onNavigate: (view: AppView, sectionId?: string) => void;
  lang?: SiteLang;
  contactInfo?: FacultyContactSettings;
}

const SOCIAL_LINKS = [
  {
    name: 'WhatsApp Sekretariat',
    href: 'https://wa.me/62214700872',
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.07c-.24.69-1.42 1.31-1.95 1.39-.5.08-1.13.11-1.83-.11-.42-.14-.97-.32-1.66-.62-2.92-1.26-4.82-4.21-4.97-4.4-.15-.2-1.19-1.58-1.19-3.02 0-1.43.75-2.14 1.02-2.43.27-.29.59-.37.78-.37.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.03.9 2.18.08.15.13.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.18.3.78 1.29 1.67 2.09 1.15 1.02 2.12 1.34 2.42 1.49.3.15.47.12.64-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.02.97.3.15.49.22.56.34.08.13.08.73-.17 1.42z" />
      </svg>
    ),
  },
  {
    name: 'Email FIK Unjaya',
    href: 'mailto:fik@jayabaya.ac.id',
    external: false,
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/universitasjayabaya/',
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
      </svg>
    ),
  },
  {
    name: 'YouTube Universitas Jayabaya',
    href: 'https://www.youtube.com/@UniversitasJayabayaOfficial',
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.47a2.75 2.75 0 0 0-1.94 1.94C1.95 8.9 1.95 12 1.95 12s0 3.1.47 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.47 7.64.47 7.64.47s5.93 0 7.64-.47a2.75 2.75 0 0 0 1.94-1.94c.47-1.71.47-4.81.47-4.81s0-3.1-.47-4.81zM10 15V9l5.2 3-5.2 3z" />
      </svg>
    ),
  },
  {
    name: 'Facebook Universitas Jayabaya',
    href: 'https://www.facebook.com/UniversitasJayabayaOfficial/',
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M13.5 21v-7.5h2.5l.4-3H13.5V8.6c0-.87.24-1.46 1.5-1.46h1.6V4.45c-.28-.04-1.23-.12-2.34-.12-2.31 0-3.9 1.41-3.9 4v2.17H8v3h2.36V21h3.14z" />
      </svg>
    ),
  },
];

export function Footer({
  onNavigate,
  lang = 'id',
  contactInfo,
}: FooterProps) {
  const t = getTranslation(lang);
  const email = contactInfo?.email || 'fik@jayabaya.ac.id';
  const telepon = contactInfo?.telepon || '(021) 470-0872';
  const jamLayanan =
    contactInfo?.jamLayanan ||
    (lang === 'en' ? 'Mon–Fri, 08:00–16:30 WIB' : 'Senin–Jumat, 08.00–16.30 WIB');
  const alamat =
    contactInfo?.alamat ||
    'Jl. Pulomas Selatan Kav. 23, Kayu Putih, Pulo Gadung, Jakarta Timur 13210';
  return (
    <footer className="print:hidden relative bg-mesh-sapphire text-[var(--color-soft)] border-t border-white/12 overflow-hidden">
      <img
        src="/images/gedung-perpustakaan-jayabaya.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.05] mix-blend-luminosity pointer-events-none select-none"
      />
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f5b82e]/45 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Kolom Brand: Emblem Melingkar, Nama Institusi, & 5 Ikon Sosmed */}
        <div className="md:col-span-4 md:border-r md:border-white/12 md:pr-8 flex flex-col items-center justify-center text-center space-y-5">
          <div className="w-22 h-22 rounded-full bg-white p-2.5 shadow-[0_12px_28px_rgba(4,12,34,0.45)] ring-1 ring-white/25 flex items-center justify-center">
            <img
              src="/images/logo-unjaya.png"
              alt="Logo Universitas Jayabaya"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="space-y-1">
            <p className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
              {lang === 'en' ? 'Faculty of Computer Science' : 'Fakultas Ilmu Komputer'}
            </p>
            <p className="font-display text-sm sm:text-base font-medium text-[#f5c451] tracking-wide">
              Universitas Jayabaya
            </p>
          </div>

          <div
            aria-label={
              lang === 'en'
                ? 'Official social media and contact channels of Faculty of Computer Science'
                : 'Media sosial dan saluran kontak resmi Fakultas Ilmu Komputer'
            }
            className="flex flex-wrap items-center justify-center gap-2 pt-1"
          >
            {SOCIAL_LINKS.map((soc) => (
              <a
                key={soc.name}
                href={soc.name === 'Email FIK Unjaya' ? `mailto:${email}` : soc.href}
                target={soc.external ? '_blank' : undefined}
                rel={soc.external ? 'noopener noreferrer' : undefined}
                aria-label={soc.name}
                title={soc.name}
                className="btn-lift w-9 h-9 rounded-lg border border-white/22 hover:border-[#f5c451]/70 hover:bg-white/10 text-white/90 hover:text-[#f5c451] flex items-center justify-center"
              >
                {soc.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Kolom Sekretariat Fakultas */}
        <div className="md:col-span-4 flex flex-col justify-center space-y-3.5 text-sm">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f5c451]">
            {t.footer.secretariat}
          </h3>
          <p className="text-slate-100/92 leading-relaxed">
            {alamat}
          </p>
          <p className="text-slate-200/85 font-mono text-xs tabular-nums">
            {telepon} · {jamLayanan}
          </p>
          <p className="text-white font-semibold">{email}</p>
          <p className="pt-3 border-t border-white/12 text-xs text-slate-300/80 leading-relaxed">
            {t.footer.tagline}
          </p>
        </div>

        {/* Kolom Navigasi Cepat */}
        <div className="md:col-span-4 flex flex-col justify-center space-y-3.5 text-sm">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f5c451]">
            {t.footer.quickNav}
          </h3>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'home' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.beranda}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'profil' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.profil}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'sistem-informasi' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.prodi}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'kalender-akademik' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.kalender}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'articles' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.artikel}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'galeri' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.galeri}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'penelitian' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.penelitian}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'proker' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.proker}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'rapat' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.rapat}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'dosen' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.dosen}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'alumni' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.alumni}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'layanan' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.layanan}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'beasiswa' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.beasiswa}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'ormawa' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.ormawa}
              </button>
            </li>
            <li>
              <a
                href="https://pmb.jayabaya.ac.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-lift inline-block text-[#FFE2B5] hover:text-[var(--color-accent)]"
              >
                {t.footer.links.pmb}
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'kontak' })}
                className="btn-lift text-[var(--color-soft)] hover:text-[var(--color-accent)] cursor-pointer text-left"
              >
                {t.footer.links.kontak}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col items-center justify-center gap-1.5 text-center text-xs text-[var(--color-soft)]/90">
          <p>{t.footer.copyright}</p>
          <p className="text-[var(--color-soft)]/70">{t.footer.prodiNote}</p>
        </div>
      </div>
    </footer>
  );
}
