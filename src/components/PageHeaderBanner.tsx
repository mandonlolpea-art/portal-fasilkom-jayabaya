// # Komponen bersama latar header subhalaman dengan foto gedung Universitas Jayabaya agar tajam, bersih, dan teks kontras tinggi
import { ResilientImage } from './ResilientImage';

interface PageHeaderBackdropProps {
  imageSrc: string;
  imageAlt?: string;
  objectPositionClass?: string;
  variant?: 'default' | 'centered';
}

export function PageHeaderBackdrop({
  imageSrc,
  imageAlt = '',
  objectPositionClass = 'object-[center_36%]',
  variant = 'default',
}: PageHeaderBackdropProps) {
  return (
    <>
      <ResilientImage
        src={imageSrc}
        alt={imageAlt}
        className={`absolute inset-0 w-full h-full object-cover ${objectPositionClass} opacity-72 scale-[1.01] pointer-events-none select-none`}
        fallbackTitle="Universitas Jayabaya"
      />
      {/* Lapisan biru safir arsitektural agar foto gedung tetap terlihat tajam dan judul mudah dibaca */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            variant === 'centered'
              ? 'linear-gradient(180deg, rgba(6, 18, 48, 0.78) 0%, rgba(10, 30, 82, 0.62) 52%, rgba(6, 18, 48, 0.84) 100%)'
              : 'linear-gradient(96deg, rgba(6, 18, 48, 0.88) 0%, rgba(10, 30, 82, 0.68) 54%, rgba(7, 21, 56, 0.36) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#061230]/65 via-transparent to-[#061230]/28 pointer-events-none"
        aria-hidden="true"
      />
      {/* Pola titik arsitektural super halus agar header subhalaman terasa berlapis & rapi */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-22"
        style={{
          backgroundImage:
            'radial-gradient(rgba(147, 197, 253, 0.28) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      />
      <div
        className="hidden lg:block absolute inset-x-8 top-[104px] bottom-6 pointer-events-none"
        aria-hidden="true"
      >
        <span className="absolute left-0 bottom-0 w-5 h-5 border-l border-b border-[#f5b82e]/40" />
        <span className="absolute right-0 bottom-0 w-5 h-5 border-r border-b border-white/25" />
      </div>
      <div
        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#f5b82e]/65 to-transparent pointer-events-none"
        aria-hidden="true"
      />
    </>
  );
}
