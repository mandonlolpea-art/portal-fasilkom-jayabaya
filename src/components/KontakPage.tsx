// # File halaman Kontak & Lokasi Kampus (/kontak): saluran resmi terverifikasi (WhatsApp, Email, Telepon, PMB) & peta Kampus Pulomas tanpa formulir input publik
import {
  ArrowUpRight,
  Building2,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import type { FacultyContactSettings } from '../types/faculty';
import type { SiteLang } from '../utils/i18n';
import { CampusLocationMap } from './CampusLocationMap';
import {
  CircuitBackdrop,
  PortalCardCircuitCorner,
  SiliconChipWatermark,
  TechCornerSheen,
} from './CircuitBackdrop';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ScrollReveal } from './ScrollReveal';

const DEFAULT_CONTACT: FacultyContactSettings = {
  email: 'fik@jayabaya.ac.id',
  telepon: '(021) 470-0872',
  jamLayanan: 'Senin–Jumat: 08.00 – 16.30 WIB · Sabtu: 08.30 – 13.00 WIB',
  alamat: 'Jl. Pulomas Selatan Kav. 23, Kayu Putih, Pulo Gadung, Jakarta Timur 13210',
};

interface KontakPageProps {
  lang?: SiteLang;
  contactInfo?: FacultyContactSettings;
}

export function KontakPage({
  lang = 'id',
  contactInfo = DEFAULT_CONTACT,
}: KontakPageProps) {
  const isEn = lang === 'en';
  const telDigits = contactInfo.telepon.replace(/[^0-9+]/g, '');
  const telHref = telDigits.startsWith('0')
    ? `tel:+62${telDigits.slice(1)}`
    : `tel:${telDigits || '+62214700872'}`;

  return (
    <div className="bg-white-silicon min-h-[calc(100vh-4rem)]">
      {/* Header Lokasi & Layanan dengan Foto Gedung Rektorat */}
      <section className="relative bg-[#0b2358] text-white border-b border-white/15 overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/gedung-rektorat-jayabaya.jpg"
          objectPositionClass="object-[center_32%]"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[104px] sm:pt-[114px] lg:pt-[144px] pb-14 sm:pb-16 animate-fade-up flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFE2B5]">
              {isEn
                ? 'Location & Official Services'
                : 'Lokasi & Layanan Informasi Resmi'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold hero-gradient-text">
              {isEn ? 'Contact & Campus Map' : 'Kontak & Peta Kampus'}
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-soft)]/90 leading-relaxed">
              {isEn
                ? 'Find Universitas Jayabaya Pulomas Campus along with direct verified secretariat channels for academic services, admissions, and industry partnerships.'
                : 'Temukan lokasi Kampus Pulomas Universitas Jayabaya beserta saluran resmi sekretariat Fakultas Ilmu Komputer untuk layanan akademik, PMB, dan kerja sama industri.'}
            </p>
          </div>
          <p className="font-mono text-xs sm:text-sm font-medium text-[#FFE2B5] shrink-0">
            {contactInfo.alamat}
          </p>
        </div>
      </section>

      <section className="relative bg-white-silicon overflow-hidden">
        <div
          className="bg-grid-silicon absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />
        <SiliconChipWatermark />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Panel: Secretariat Address & Operational Hours */}
              <div className="lg:col-span-5 bg-mesh-sapphire text-white rounded-[1.75rem] p-7 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden">
                <div
                  className="bg-grid-faint absolute inset-0 pointer-events-none"
                  aria-hidden="true"
                />
                <CircuitBackdrop variant="card" />
                <SiliconChipWatermark tone="dark" />
                <TechCornerSheen tone="dark" variant="featured" />
                <PortalCardCircuitCorner />
                <div className="relative z-10 space-y-6">
                  <div>
                    <h2 className="font-display text-2xl font-bold hero-gradient-text">
                      {isEn
                        ? 'Secretariat & Campus Access'
                        : 'Sekretariat & Akses Kampus'}
                    </h2>
                    <p className="text-sm text-[var(--color-soft)]/90 leading-relaxed mt-2">
                      {isEn
                        ? 'In-person services and study program consultations are open every business day at the Faculty of Computer Science Building, Pulomas.'
                        : 'Layanan tatap muka dan konsultasi program studi dibuka setiap hari kerja di Gedung Fakultas Ilmu Komputer Universitas Jayabaya, Pulomas, Jakarta Timur.'}
                    </p>
                  </div>

                  <dl className="space-y-4 text-sm pt-4 border-t border-white/15">
                    <div className="flex items-start gap-3">
                      <MapPin
                        className="w-4 h-4 text-[var(--color-accent)] mt-1 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-semibold text-[#FFE2B5]">
                          {isEn ? 'Campus Address' : 'Alamat Kampus'}
                        </dt>
                        <dd className="text-white/90 text-xs sm:text-sm mt-0.5">
                          {contactInfo.alamat}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Clock
                        className="w-4 h-4 text-[var(--color-accent)] mt-1 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-semibold text-[#FFE2B5]">
                          {isEn ? 'Service Hours' : 'Jam Operasional Layanan'}
                        </dt>
                        <dd className="text-white/90 text-xs sm:text-sm leading-relaxed pt-0.5">
                          {contactInfo.jamLayanan}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Building2
                        className="w-4 h-4 text-[var(--color-accent)] mt-1 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-semibold text-[#FFE2B5]">
                          {isEn ? 'Public Transit Access' : 'Akses Transportasi Umum'}
                        </dt>
                        <dd className="text-white/90 text-xs sm:text-sm leading-relaxed pt-0.5">
                          Terjangkau langsung dari Stasiun LRT Pulomas dan Koridor
                          TransJakarta Pulomas–Cempaka Mas.
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="relative z-10 pt-5 border-t border-white/15 flex items-start gap-2.5 text-xs text-white/85">
                  <ShieldCheck
                    className="w-4 h-4 text-[#FFE2B5] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    {isEn
                      ? 'Official communication uses only verified Universitas Jayabaya channels listed on this portal.'
                      : 'Komunikasi resmi hanya dilayani melalui kontak terverifikasi Universitas Jayabaya di portal ini.'}
                  </span>
                </div>
              </div>

              {/* Right Panel: Direct Official Communication Channels (No Public Input Form) */}
              <div className="lg:col-span-7 bento-surface relative overflow-hidden p-7 sm:p-8 flex flex-col justify-between gap-6">
                <TechCornerSheen tone="light" variant="featured" />
                <PortalCardCircuitCorner tone="light" />
                <div className="relative z-10 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                    {isEn
                      ? 'Verified Direct Channels'
                      : 'Saluran Layanan Resmi Terverifikasi'}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
                    {isEn
                      ? 'Contact Secretariat Directly'
                      : 'Hubungi Sekretariat Fakultas'}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isEn
                      ? 'For faster response and account safety, please reach the Faculty Secretariat directly via WhatsApp, official email, or campus telephone.'
                      : 'Untuk respons yang cepat dan aman, silakan hubungi Sekretariat Fakultas secara langsung melalui WhatsApp resmi, email fakultas, atau telepon kampus.'}
                  </p>
                </div>

                <div className="relative z-10 divide-y divide-slate-200 border-y border-slate-200">
                  <a
                    href="https://wa.me/62214700872"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-4 px-2 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 text-[var(--color-primary)] flex items-center justify-center shrink-0">
                        <MessageCircle className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">
                          {isEn ? 'Official WhatsApp · Fast response on workdays' : 'WhatsApp Resmi · Respon cepat hari kerja'}
                        </p>
                        <p className="font-display text-sm sm:text-base font-bold text-slate-900 group-hover:text-[var(--color-primary)] transition-colors">
                          {isEn ? 'Chat Secretariat' : 'Chat Sekretariat'}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-slate-400 group-hover:text-[var(--color-primary)] shrink-0"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={`mailto:${contactInfo.email}`}
                    className="py-4 px-2 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 text-[var(--color-primary)] flex items-center justify-center shrink-0">
                        <Mail className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">
                          {isEn ? 'Faculty Email · Official letters & partnerships' : 'Email Fakultas · Surat resmi & kerja sama'}
                        </p>
                        <p className="font-display text-sm sm:text-base font-bold text-slate-900 group-hover:text-[var(--color-primary)] transition-colors truncate">
                          {contactInfo.email}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-slate-400 group-hover:text-[var(--color-primary)] shrink-0"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={telHref}
                    className="py-4 px-2 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 text-[var(--color-primary)] flex items-center justify-center shrink-0">
                        <Phone className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">
                          {isEn ? 'Campus Telephone · During service hours' : 'Telepon Kampus · Aktif saat jam layanan'}
                        </p>
                        <p className="font-mono text-sm sm:text-base font-bold text-slate-900 tabular-nums group-hover:text-[var(--color-primary)] transition-colors">
                          {contactInfo.telepon}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-slate-400 group-hover:text-[var(--color-primary)] shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                </div>

                {/* Tombol akses cepat saluran komunikasi resmi */}
                <div className="relative z-10 pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="https://wa.me/62214700872"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-pill-cta inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>{isEn ? 'Open WhatsApp' : 'Hubungi via WhatsApp'}</span>
                    </a>
                    <a
                      href="https://pmb.jayabaya.ac.id/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-lift inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[var(--color-primary)] bg-[#e6eefc] hover:bg-[var(--color-primary)] hover:text-white rounded-xl"
                    >
                      <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Portal PMB Reguler</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href="https://rpl.jayabaya.ac.id/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-lift inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[var(--color-primary)] bg-[#e6eefc] hover:bg-[var(--color-primary)] hover:text-white rounded-xl"
                    >
                      <span>Portal PMB RPL</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <CampusLocationMap />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
