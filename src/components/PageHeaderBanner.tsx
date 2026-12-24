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
      <div
        className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#f5b82e]/50 to-transparent pointer-events-none"
        aria-hidden="true"
      />
    </>
  );
}
