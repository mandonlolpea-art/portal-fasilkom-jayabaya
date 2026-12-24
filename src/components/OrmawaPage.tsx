// # File halaman Organisasi Mahasiswa (/ormawa): header biru bersih + grid 3 kartu rapi (SEMA, BPM, HMSI) memakai Logo Universitas Jayabaya
import { ArrowLeft } from 'lucide-react';
import type { AppView } from '../utils/articleStore';
import type { SiteLang } from '../utils/i18n';
import { PageHeaderBackdrop } from './PageHeaderBanner';
import { ScrollReveal } from './ScrollReveal';

interface OrmawaPageProps {
  lang?: SiteLang;
  onNavigate: (view: AppView) => void;
}

interface OrmawaCardItem {
  id: string;
  namaId: string;
  namaEn: string;
  deskripsiId: string;
  deskripsiEn: string;
  titleColorClass: string;
  buttonClass: string;
  ringClass: string;
  href: string;
}

const ORMAWA_LIST: OrmawaCardItem[] = [
  {
    id: 'sema-fik',
    namaId: 'Senat Mahasiswa (SEMA FIK)',
    namaEn: 'Student Senate (SEMA FIK)',
    deskripsiId:
      'Senat Mahasiswa Fakultas Ilmu Komputer sebagai lembaga legislatif dan penyalur aspirasi mahasiswa.',
    deskripsiEn:
      'Faculty of Computer Science Student Senate serving as the legislative and representative body.',
    titleColorClass: 'text-[#1e56d9]',
    buttonClass: 'bg-[#1e56d9] hover:bg-[#1543b5] text-white',
    ringClass: 'ring-[#1e56d9]/15',
    href: '',
  },
  {
    id: 'bpm-fik',
    namaId: 'Badan Perwakilan Mahasiswa (BPM)',
    namaEn: 'Student Representative Body (BPM)',
    deskripsiId:
      'Badan Perwakilan Mahasiswa sebagai lembaga pengawasan, legislasi, dan evaluasi program kemahasiswaan.',
    deskripsiEn:
      'Student Representative Body responsible for oversight, legislation, and student program evaluation.',
    titleColorClass: 'text-[#dc2626]',
    buttonClass: 'bg-[#dc2626] hover:bg-[#b91c1c] text-white',
    ringClass: 'ring-[#dc2626]/15',
    href: '',
  },
  {
    id: 'hmsi-fik',
    namaId: 'Himpunan Mahasiswa (HMSI)',
    namaEn: 'Student Association (HMSI)',
    deskripsiId:
      'Himpunan Mahasiswa Program Studi S1 Sistem Informasi untuk kolaborasi akademik, teknologi, dan kreativitas.',
    deskripsiEn:
      'Information Systems Student Association fostering academic collaboration, tech skills, and creativity.',
    titleColorClass: 'text-[#059669]',
    buttonClass: 'bg-[#059669] hover:bg-[#047857] text-white',
    ringClass: 'ring-[#059669]/15',
    href: '',
  },
];

export function OrmawaPage({ lang = 'id', onNavigate }: OrmawaPageProps) {
  const isEn = lang === 'en';

  return (
    <div className="bg-white min-h-[calc(100vh-4rem)] text-[var(--color-ink)]">
      {/* Banner Header Biru Bersih dengan Foto Kegiatan LDKM Lembut */}
      <section className="relative bg-[#0b2358] text-white overflow-hidden">
        <PageHeaderBackdrop
          imageSrc="/images/ldkm-2026-fik.jpg"
          objectPositionClass="object-center"
          variant="centered"
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-[110px] sm:pt-[118px] lg:pt-[132px] pb-10 sm:pb-11 text-center space-y-3.5 animate-fade-up">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.45rem] font-extrabold text-white tracking-tight">
            {isEn
              ? 'Student Organizations · FIK Jayabaya'
              : 'Organisasi Mahasiswa FIK Universitas Jayabaya'}
          </h1>
          <p className="text-sm sm:text-base font-medium text-[#FFE2B5] max-w-2xl mx-auto leading-relaxed">
            {isEn
              ? 'Fostering creativity, leadership, and aspirations of students across the Faculty of Computer Science, Universitas Jayabaya.'
              : 'Mewadahi kreativitas, kepemimpinan, dan aspirasi mahasiswa Fakultas Ilmu Komputer Universitas Jayabaya.'}
          </p>
          <div className="pt-1.5">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'home' })}
              className="btn-lift inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{isEn ? 'Back to Home' : 'Kembali ke Beranda'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Grid 3 Kartu Bersih: Senat Mahasiswa, BPM, & Himpunan */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <ScrollReveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {ORMAWA_LIST.map((org) => (
              <article
                key={org.id}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-[0_8px_24px_-16px_rgba(11,31,84,0.18)] hover:shadow-[0_14px_32px_-16px_rgba(11,31,84,0.26)] p-6 flex flex-col items-center text-center transition-all duration-200"
              >
                <div
                  className={`w-[74px] h-[74px] rounded-full bg-slate-50 ring-4 ${org.ringClass} flex items-center justify-center p-2 mb-4 shrink-0`}
                >
                  <img
                    src="/images/logo-unjaya.png"
                    alt="Logo Universitas Jayabaya"
                    className="w-full h-full object-contain"
                  />
                </div>

                <h2
                  className={`font-display text-[17px] font-bold leading-snug ${org.titleColorClass}`}
                >
                  {isEn ? org.namaEn : org.namaId}
                </h2>

                <p className="text-[13.5px] text-slate-600 leading-relaxed mt-2 mb-5 flex-1">
                  {isEn ? org.deskripsiEn : org.deskripsiId}
                </p>

                <a
                  href={org.href || '#'}
                  onClick={(e) => {
                    if (!org.href) {
                      e.preventDefault();
                    }
                  }}
                  aria-disabled={!org.href}
                  title={
                    isEn ? 'Link will be available soon' : 'Tautan segera tersedia'
                  }
                  className={`btn-lift inline-flex items-center justify-center px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold shadow-xs transition-colors ${org.buttonClass}`}
                >
                  {isEn ? 'Learn More' : 'Selengkapnya'}
                </a>
              </article>
            ))}
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
