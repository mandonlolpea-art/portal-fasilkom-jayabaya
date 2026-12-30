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
      {/* Lapisan biru safir dalam sesuai desain asli */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            variant === 'centered'
              ? 'linear-gradient(180deg, rgba(6, 17, 46, 0.78) 0%, rgba(11, 31, 80, 0.64) 52%, rgba(5, 14, 38, 0.84) 100%)'
              : 'linear-gradient(96deg, rgba(6, 17, 46, 0.88) 0%, rgba(11, 31, 80, 0.68) 54%, rgba(7, 20, 52, 0.36) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#061332]/65 via-transparent to-[#071434]/28 pointer-events-none"
        aria-hidden="true"
      />
      {/* Pola titik arsitektural super halus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-18"
        style={{
          backgroundImage:
            'radial-gradient(rgba(147, 197, 253, 0.25) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#0e296b] via-[#ffb72b]/75 to-[#0e296b] opacity-90 pointer-events-none"
        aria-hidden="true"
      />
    </>
  );
}
