import { useId } from 'react';

// # Komponen latar & ornamen jalur sirkuit PCB (blueprint komputasi) yang presisi untuk bagian gelap maupun terang
interface CircuitBackdropProps {
  variant?: 'hero' | 'section' | 'card';
  tone?: 'dark' | 'light';
}

interface PortalCardCircuitCornerProps {
  tone?: 'dark' | 'light';
}

export function HeroCardBlueprintCorners() {
  return (
    <div
      className="hidden sm:block absolute -inset-5 pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Siku & pad soket PCB kiri atas */}
      <svg
        viewBox="0 0 56 56"
        fill="none"
        className="absolute top-0 left-0 w-11 h-11 text-blue-200/65"
      >
        <path
          d="M2 36 V12 C2 6.477 6.477 2 12 2 H36"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <rect x="6.5" y="6.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <circle cx="10" cy="10" r="1.4" fill="#ffaa22" opacity="0.85" />
        <circle cx="42" cy="2.5" r="2.2" stroke="currentColor" strokeWidth="1.05" />
        <circle cx="42" cy="2.5" r="0.8" fill="currentColor" />
      </svg>

      {/* Siku presisi kanan atas */}
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className="absolute top-0 right-0 w-9 h-9 text-blue-200/45"
      >
        <path
          d="M34 22 V10 C34 5.582 30.418 2 26 2 H14"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <circle cx="28" cy="8" r="1.4" stroke="currentColor" strokeWidth="0.95" opacity="0.7" />
      </svg>

      {/* Siku presisi kiri bawah */}
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className="absolute bottom-0 left-0 w-9 h-9 text-blue-200/45"
      >
        <path
          d="M2 14 V26 C2 30.418 5.582 34 10 34 H22"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <circle cx="8" cy="28" r="1.4" stroke="currentColor" strokeWidth="0.95" opacity="0.7" />
      </svg>

      {/* Siku & pad soket PCB kanan bawah */}
      <svg
        viewBox="0 0 56 56"
        fill="none"
        className="absolute bottom-0 right-0 w-11 h-11 text-blue-200/65"
      >
        <path
          d="M54 20 V44 C54 49.523 49.523 54 44 54 H20"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <rect x="42.5" y="42.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <circle cx="46" cy="46" r="1.4" fill="#7db3ff" opacity="0.9" />
        <circle cx="14" cy="53.5" r="2.2" stroke="currentColor" strokeWidth="1.05" />
        <circle cx="14" cy="53.5" r="0.8" fill="currentColor" />
      </svg>
    </div>
  );
}

const CHIP_H_BANK_PINS = [0, 1, 2, 3, 4, 5, 6];
const CHIP_V_BANK_PINS = [0, 1, 2, 3, 4];

export function HeroChipPackageOverlay() {
  return (
    <div className="pointer-events-none select-none" aria-hidden="true">
      {/* Deret pin IC minimalis sisi ATAS */}
      <div className="absolute -top-[7px] inset-x-10 sm:inset-x-14 h-[7px] flex items-end justify-between gap-4 opacity-75">
        <div className="flex items-end gap-[9px] sm:gap-[11px]">
          {CHIP_H_BANK_PINS.map((i) => (
            <span
              key={`pt-l-${i}`}
              className="w-[2.5px] h-[6px] rounded-t-[1px]"
              style={{
                backgroundColor:
                  i === 0 ? 'rgba(255, 176, 68, 0.78)' : 'rgba(191, 219, 254, 0.52)',
              }}
            />
          ))}
        </div>

        <span className="hidden sm:block w-8 h-[2px] rounded-t-full bg-blue-200/25" />

        <div className="flex items-end gap-[9px] sm:gap-[11px]">
          {CHIP_H_BANK_PINS.map((i) => (
            <span
              key={`pt-r-${i}`}
              className="w-[2.5px] h-[6px] rounded-t-[1px]"
              style={{
                backgroundColor:
                  i === CHIP_H_BANK_PINS.length - 1
                    ? 'rgba(255, 176, 68, 0.78)'
                    : 'rgba(191, 219, 254, 0.52)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Deret pin IC minimalis sisi BAWAH */}
      <div className="absolute -bottom-[7px] inset-x-10 sm:inset-x-14 h-[7px] flex items-start justify-between gap-4 opacity-75">
        <div className="flex items-start gap-[9px] sm:gap-[11px]">
          {CHIP_H_BANK_PINS.map((i) => (
            <span
              key={`pb-l-${i}`}
              className="w-[2.5px] h-[6px] rounded-b-[1px]"
              style={{
                backgroundColor:
                  i === 3 ? 'rgba(255, 176, 68, 0.75)' : 'rgba(191, 219, 254, 0.5)',
              }}
            />
          ))}
        </div>

        <span className="hidden sm:block w-8 h-[2px] rounded-b-full bg-blue-200/25" />

        <div className="flex items-start gap-[9px] sm:gap-[11px]">
          {CHIP_H_BANK_PINS.map((i) => (
            <span
              key={`pb-r-${i}`}
              className="w-[2.5px] h-[6px] rounded-b-[1px]"
              style={{
                backgroundColor:
                  i === 3 ? 'rgba(255, 176, 68, 0.75)' : 'rgba(191, 219, 254, 0.5)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Deret pin IC minimalis sisi KIRI */}
      <div className="absolute -left-[7px] inset-y-10 sm:inset-y-12 w-[7px] flex flex-col items-end justify-between gap-4 opacity-75">
        <div className="flex flex-col items-end gap-[9px]">
          {CHIP_V_BANK_PINS.map((i) => (
            <span
              key={`pl-t-${i}`}
              className="h-[2.5px] w-[6px] rounded-l-[1px]"
              style={{
                backgroundColor:
                  i === 0 ? 'rgba(255, 176, 68, 0.75)' : 'rgba(191, 219, 254, 0.5)',
              }}
            />
          ))}
        </div>
        <div className="flex flex-col items-end gap-[9px]">
          {CHIP_V_BANK_PINS.map((i) => (
            <span
              key={`pl-b-${i}`}
              className="h-[2.5px] w-[6px] rounded-l-[1px]"
              style={{
                backgroundColor: 'rgba(191, 219, 254, 0.5)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Deret pin IC minimalis sisi KANAN */}
      <div className="absolute -right-[7px] inset-y-10 sm:inset-y-12 w-[7px] flex flex-col items-start justify-between gap-4 opacity-75">
        <div className="flex flex-col items-start gap-[9px]">
          {CHIP_V_BANK_PINS.map((i) => (
            <span
              key={`pr-t-${i}`}
              className="h-[2.5px] w-[6px] rounded-r-[1px]"
              style={{
                backgroundColor: 'rgba(191, 219, 254, 0.5)',
              }}
            />
          ))}
        </div>
        <div className="flex flex-col items-start gap-[9px]">
          {CHIP_V_BANK_PINS.map((i) => (
            <span
              key={`pr-b-${i}`}
              className="h-[2.5px] w-[6px] rounded-r-[1px]"
              style={{
                backgroundColor:
                  i === 3 ? 'rgba(255, 176, 68, 0.75)' : 'rgba(191, 219, 254, 0.5)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function PortalCardCircuitCorner({ tone = 'dark' }: PortalCardCircuitCornerProps) {
  // Nonaktifkan ornamen sudut sirkuit pada kartu agar desain tetap bersih, modern, dan fokus pada konten
  if (tone === 'light') {
    return null;
  }
  const isLight = false;
  const strokeColor = 'rgba(191, 219, 254, 0.24)';
  const softStrokeColor = 'rgba(191, 219, 254, 0.14)';
  const nodeFill = 'rgba(255, 226, 181, 0.42)';

  return (
    <svg
      viewBox="0 0 120 76"
      fill="none"
      className={`absolute top-0 right-0 w-24 h-16 pointer-events-none select-none transition-opacity duration-300 ${
        isLight
          ? 'opacity-45 group-hover:opacity-90'
          : 'opacity-45 group-hover:opacity-90'
      }`}
      aria-hidden="true"
    >
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M120 16 H82 L64 34 H36" stroke={strokeColor} strokeWidth="1.15" />
        <circle cx="32" cy="34" r="2.8" stroke={strokeColor} strokeWidth="1.1" />
        <circle cx="32" cy="34" r="1" fill={nodeFill} />

        <path d="M120 28 H92 L76 44 H54" stroke={softStrokeColor} strokeWidth="1.05" />
        <circle cx="51" cy="44" r="2.2" stroke={softStrokeColor} strokeWidth="1" />

        <path d="M98 0 V10 L86 22" stroke={softStrokeColor} strokeWidth="0.95" />
      </g>
    </svg>
  );
}

export function HeroCardCircuitTraces() {
  return (
    <svg
      viewBox="0 0 88 440"
      fill="none"
      className="hidden lg:block absolute -right-12 xl:-right-14 inset-y-3 w-16 xl:w-[4.75rem] h-[calc(100%-1.5rem)] pointer-events-none select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hero-card-pcb-r" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(191, 219, 254, 0.44)" />
          <stop offset="70%" stopColor="rgba(191, 219, 254, 0.3)" />
          <stop offset="100%" stopColor="rgba(191, 219, 254, 0.14)" />
        </linearGradient>
      </defs>

      {/* Deret titik vertikal simetris atas & bawah */}
      <g fill="rgba(226, 232, 240, 0.45)">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle
            key={`hc-rt-${i}`}
            cx="32"
            cy={22 + i * 11}
            r="2"
            opacity={0.92 - i * 0.11}
          />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle
            key={`hc-rb-${i}`}
            cx="32"
            cy={346 + i * 11}
            r="2"
            opacity={0.28 + i * 0.1}
          />
        ))}
      </g>

      {/* Gugus jalur bus PCB 45 derajat */}
      <g
        stroke="url(#hero-card-pcb-r)"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M0 144 H30 L54 120 H72" />
        <circle cx="76" cy="120" r="3.5" stroke="rgba(191, 219, 254, 0.52)" />
        <circle cx="76" cy="120" r="1.3" fill="rgba(255, 154, 31, 0.78)" stroke="none" />

        <path d="M0 162 H22 L44 140 H60" />
        <circle cx="64" cy="140" r="3" stroke="rgba(191, 219, 254, 0.42)" />

        <path d="M0 180 H36 L58 158 H74" />
        <circle cx="78" cy="158" r="3" stroke="rgba(191, 219, 254, 0.36)" />
        <circle cx="78" cy="158" r="1.1" fill="rgba(191, 219, 254, 0.52)" stroke="none" />

        <path d="M0 242 H34 L58 266 H72" />
        <circle cx="76" cy="266" r="3.5" stroke="rgba(191, 219, 254, 0.52)" />
        <circle cx="76" cy="266" r="1.3" fill="rgba(125, 179, 255, 0.8)" stroke="none" />

        <path d="M0 260 H24 L46 282 H62" />
        <circle cx="66" cy="282" r="3" stroke="rgba(191, 219, 254, 0.42)" />

        <path d="M0 278 H38 L62 302 H74" />
        <circle cx="78" cy="302" r="3" stroke="rgba(191, 219, 254, 0.36)" />
      </g>

      {/* Modul SMD chip rapi terintegrasi */}
      <g transform="translate(18 202)">
        <rect
          x="0"
          y="0"
          width="16"
          height="24"
          rx="3"
          fill="rgba(14, 41, 107, 0.78)"
          stroke="rgba(191, 219, 254, 0.48)"
          strokeWidth="1.05"
        />
        <rect
          x="4"
          y="5"
          width="8"
          height="14"
          rx="1.2"
          stroke="rgba(147, 197, 253, 0.48)"
          strokeWidth="0.9"
          fill="rgba(30, 86, 217, 0.32)"
        />
        <circle cx="8" cy="12" r="1.3" fill="#ffaa22" opacity="0.82" />
        <path d="M-3.5 6.5 H0 M-3.5 12 H0 M-3.5 17.5 H0 M16 6.5 H19.5 M16 12 H19.5 M16 17.5 H19.5" stroke="rgba(191, 219, 254, 0.54)" strokeWidth="1" />
      </g>

      {/* Pulsa sinyal halus */}
      <path
        d="M0 144 H30 L54 120 H72"
        stroke="rgba(255, 154, 31, 0.7)"
        strokeWidth="1.45"
        strokeLinecap="round"
        className="circuit-pulse-line"
      />
      <path
        d="M0 242 H34 L58 266 H72"
        stroke="rgba(125, 179, 255, 0.78)"
        strokeWidth="1.45"
        strokeLinecap="round"
        className="circuit-pulse-line circuit-pulse-delay"
      />
    </svg>
  );
}

export function HeroCenterCircuitBridge() {
  return (
    <div
      className="hidden lg:block absolute left-1/2 top-20 bottom-6 w-48 -translate-x-1/2 pointer-events-none select-none z-0"
      aria-hidden="true"
    >
      {/* Cahaya aksial lembut di belakang prosesor tengah */}
      <div
        className="absolute inset-x-3 top-1/2 -translate-y-1/2 h-68 rounded-full opacity-75"
        style={{
          background:
            'radial-gradient(closest-side, rgba(79, 134, 255, 0.22), rgba(255, 154, 31, 0.05) 48%, transparent 100%)',
        }}
      />

      <svg
        viewBox="0 0 192 560"
        fill="none"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="hero-spine-v" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(191, 219, 254, 0)" />
            <stop offset="22%" stopColor="rgba(191, 219, 254, 0.34)" />
            <stop offset="50%" stopColor="rgba(147, 197, 253, 0.56)" />
            <stop offset="78%" stopColor="rgba(191, 219, 254, 0.34)" />
            <stop offset="100%" stopColor="rgba(191, 219, 254, 0)" />
          </linearGradient>
          <linearGradient id="ic-die-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(30, 86, 217, 0.76)" />
            <stop offset="100%" stopColor="rgba(11, 31, 84, 0.94)" />
          </linearGradient>
        </defs>

        {/* Poros vertikal presisi di tengah celah hero */}
        <line x1="96" y1="18" x2="96" y2="542" stroke="url(#hero-spine-v)" strokeWidth="1.15" />

        {/* Penanda skala mikro */}
        {[88, 128, 432, 472].map((yPos) => (
          <line
            key={`tick-${yPos}`}
            x1="91"
            y1={yPos}
            x2="101"
            y2={yPos}
            stroke="rgba(191, 219, 254, 0.28)"
            strokeWidth="1"
          />
        ))}

        {/* Jalur bus 45 derajat menyambung ke kiri & kanan */}
        <g stroke="rgba(191, 219, 254, 0.34)" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
          <path d="M96 142 H124 L148 118 H172" />
          <circle cx="176" cy="118" r="3" />
          <circle cx="176" cy="118" r="1.1" fill="rgba(125, 179, 255, 0.85)" stroke="none" />

          <path d="M96 186 H68 L44 162 H24" />
          <circle cx="20" cy="162" r="2.8" />

          <path d="M96 374 H124 L148 398 H172" />
          <circle cx="176" cy="398" r="3" />
          <circle cx="176" cy="398" r="1.1" fill="rgba(255, 154, 31, 0.85)" stroke="none" />

          <path d="M96 418 H68 L44 442 H22" />
          <circle cx="18" cy="442" r="2.8" />
        </g>

        {/* Simpul Paket Prosesor Microchip QFP yang presisi */}
        <g transform="translate(96 278)">
          <circle cx="0" cy="0" r="42" stroke="rgba(147, 197, 253, 0.16)" strokeWidth="1" strokeDasharray="3 5" />

          {/* Deret pin IC 4 sisi */}
          <g stroke="rgba(191, 219, 254, 0.52)" strokeWidth="1.3" strokeLinecap="round">
            {[-12, -4, 4, 12].map((offset) => (
              <g key={`pin-${offset}`}>
                <line x1={offset} y1="-28" x2={offset} y2="-21" />
                <line x1={offset} y1="21" x2={offset} y2="28" />
                <line x1="-28" y1={offset} x2="-21" y2={offset} />
                <line x1="21" y1={offset} x2="28" y2={offset} />
              </g>
            ))}
          </g>

          {/* Pin bus utama kiri & kanan */}
          <path d="M-28 0 H-60" stroke="rgba(191, 219, 254, 0.38)" strokeWidth="1.15" strokeLinecap="round" />
          <path d="M28 0 H60" stroke="rgba(191, 219, 254, 0.38)" strokeWidth="1.15" strokeLinecap="round" />
          <circle cx="-64" cy="0" r="2.6" stroke="rgba(191, 219, 254, 0.5)" strokeWidth="1.1" />
          <circle cx="64" cy="0" r="2.6" stroke="rgba(191, 219, 254, 0.5)" strokeWidth="1.1" />
          <circle cx="64" cy="0" r="1" fill="#ffaa22" />

          {/* Substrat IC luar */}
          <rect
            x="-21"
            y="-21"
            width="42"
            height="42"
            rx="6"
            fill="url(#ic-die-grad)"
            stroke="rgba(191, 219, 254, 0.56)"
            strokeWidth="1.2"
          />

          {/* Silikon Die dalam */}
          <rect
            x="-11.5"
            y="-11.5"
            width="23"
            height="23"
            rx="3"
            fill="rgba(8, 19, 48, 0.88)"
            stroke="rgba(125, 179, 255, 0.5)"
            strokeWidth="1"
          />

          {/* Bond-wire diagonal */}
          <g stroke="rgba(147, 197, 253, 0.42)" strokeWidth="0.9">
            <line x1="-11.5" y1="-11.5" x2="-17" y2="-17" />
            <line x1="11.5" y1="-11.5" x2="17" y2="-17" />
            <line x1="-11.5" y1="11.5" x2="-17" y2="17" />
            <line x1="11.5" y1="11.5" x2="17" y2="17" />
          </g>

          {/* Inti komputasi diamond & indikator pin-1 */}
          <polygon
            points="0,-6 6,0 0,6 -6,0"
            stroke="rgba(255, 226, 181, 0.85)"
            strokeWidth="1.1"
            fill="rgba(255, 154, 31, 0.25)"
          />
          <circle cx="0" cy="0" r="1.8" fill="#ffaa22" />
          <circle cx="-16.5" cy="-16.5" r="1.2" fill="#ffaa22" opacity="0.85" />
        </g>

        {/* Pulsa sinyal */}
        <path
          d="M96 142 H124 L148 118 H172"
          stroke="rgba(125, 179, 255, 0.8)"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="circuit-pulse-line"
        />
        <path
          d="M96 374 H124 L148 398 H172"
          stroke="rgba(255, 154, 31, 0.8)"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="circuit-pulse-line circuit-pulse-delay"
        />
      </svg>
    </div>
  );
}

export function CircuitBackdrop({
  variant = 'section',
  tone = 'dark',
}: CircuitBackdropProps) {
  const isLight = tone === 'light';
  const strokeMain = isLight
    ? 'rgba(30, 86, 217, 0.11)'
    : 'rgba(191, 219, 254, 0.19)';
  const strokeSoft = isLight
    ? 'rgba(30, 86, 217, 0.075)'
    : 'rgba(191, 219, 254, 0.13)';
  const dotFill = isLight
    ? 'rgba(30, 86, 217, 0.18)'
    : 'rgba(226, 232, 240, 0.3)';

  if (variant === 'card') {
    return (
      <svg
        viewBox="0 0 420 420"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-75"
        aria-hidden="true"
      >
        <g
          fill="none"
          stroke={strokeMain}
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Jalur PCB kanan atas kartu */}
          <path d="M254 34 H324 L350 60 H384" />
          <circle cx="388" cy="60" r="3.6" />
          <circle cx="388" cy="60" r="1.2" fill={dotFill} stroke="none" />
          <path d="M286 52 H318 L342 76 H368" />
          <circle cx="372" cy="76" r="3" />
          <path d="M310 68 H330 L348 86 H362" stroke={strokeSoft} />

          {/* Jalur PCB kanan bawah kartu */}
          <path d="M252 364 H312 L340 336 H382" />
          <circle cx="386" cy="336" r="3.6" />
          <circle cx="386" cy="336" r="1.2" fill={dotFill} stroke="none" />
          <path d="M282 380 H322 L348 354 H370" />
          <circle cx="374" cy="354" r="3" />
        </g>

        {/* Deret titik vertikal halus */}
        <g fill={dotFill}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={`ct-${i}`} cx="398" cy={112 + i * 10} r="1.8" opacity={1 - i * 0.12} />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={`cb-${i}`} cx="398" cy={264 + i * 10} r="1.8" opacity={0.4 + i * 0.12} />
          ))}
        </g>
      </svg>
    );
  }

  if (variant === 'hero') {
    return (
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pcb-trace-fade-l" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="rgba(191,219,254,0.06)" />
            <stop offset="60%" stopColor="rgba(191,219,254,0.26)" />
            <stop offset="100%" stopColor="rgba(191,219,254,0.14)" />
          </linearGradient>
        </defs>

        {/* Kiri atas & bawah: Gugus jalur bus komputasi penyeimbang margin kiri */}
        <g
          fill="none"
          stroke="url(#pcb-trace-fade-l)"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M0 146 H48 L74 172 H122" />
          <circle cx="126" cy="172" r="3.8" stroke="rgba(191,219,254,0.36)" />
          <circle cx="126" cy="172" r="1.3" fill="rgba(125,179,255,0.65)" stroke="none" />

          <path d="M0 170 H36 L60 194 H98" />
          <circle cx="102" cy="194" r="3" stroke="rgba(191,219,254,0.28)" />

          <path d="M0 194 H28 L46 212 H72" />
          <circle cx="75" cy="212" r="2.6" stroke="rgba(191,219,254,0.22)" />

          <path d="M0 546 H48 L76 518 H120" />
          <circle cx="124" cy="518" r="3.8" stroke="rgba(191,219,254,0.32)" />
          <circle cx="124" cy="518" r="1.2" fill="rgba(255,154,31,0.6)" stroke="none" />

          <path d="M0 572 H36 L62 546 H92" />
          <circle cx="96" cy="546" r="3" stroke="rgba(191,219,254,0.22)" />
        </g>

        {/* Pulsa sinyal lembut di jalur kiri atas & bawah */}
        <path
          d="M0 146 H48 L74 172 H122"
          fill="none"
          stroke="rgba(125, 179, 255, 0.6)"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="circuit-pulse-line circuit-pulse-delay"
        />
        <path
          d="M0 546 H48 L76 518 H120"
          fill="none"
          stroke="rgba(255, 154, 31, 0.5)"
          strokeWidth="1.3"
          strokeLinecap="round"
          className="circuit-pulse-line"
        />

        {/* Deret titik vertikal margin kiri */}
        <g fill="rgba(226, 232, 240, 0.36)">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={`lt-${i}`} cx="30" cy={278 + i * 11} r="2" opacity={0.9 - i * 0.11} />
          ))}
        </g>

        {/* Bawah tengah-kanan: Jalur koneksi blueprint menuju area gedung */}
        <g
          fill="none"
          stroke="rgba(191, 219, 254, 0.22)"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M1120 622 V656 L1148 684 H1236" />
          <circle cx="1240" cy="684" r="3.6" />
          <circle cx="1240" cy="684" r="1.2" fill="rgba(125,179,255,0.6)" stroke="none" />
          <path d="M1088 640 V668 L1116 696 H1184" />
          <circle cx="1188" cy="696" r="3" />
        </g>

        {/* Tanda silang koordinat blueprint halus di margin luar */}
        <g stroke="rgba(191, 219, 254, 0.28)" strokeWidth="1">
          <path d="M52 108 V118 M47 113 H57" />
          <path d="M52 606 V616 M47 611 H57" />
          <path d="M1384 584 V594 M1379 589 H1389" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 1440 520"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-85"
      aria-hidden="true"
    >
      <g
        fill="none"
        stroke={strokeMain}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Sisi kanan section */}
        <path d="M1240 82 H1322 L1352 112 H1412" />
        <circle cx="1416" cy="112" r="3.6" />
        <circle cx="1416" cy="112" r="1.2" fill={dotFill} stroke="none" />
        <path d="M1268 104 H1316 L1342 130 H1392" />
        <circle cx="1396" cy="130" r="3" />

        <path d="M1230 412 H1314 L1348 378 H1408" />
        <circle cx="1412" cy="378" r="3.6" />
        <circle cx="1412" cy="378" r="1.2" fill={dotFill} stroke="none" />
        <path d="M1260 434 H1320 L1350 404 H1388" />
        <circle cx="1392" cy="404" r="3" />

        {/* Sisi kiri section */}
        <path d="M0 116 H52 L82 146 H134" />
        <circle cx="138" cy="146" r="3.6" />
        <circle cx="138" cy="146" r="1.2" fill={dotFill} stroke="none" />
        <path d="M0 138 H38 L66 166 H104" stroke={strokeSoft} />
        <circle cx="108" cy="166" r="2.8" stroke={strokeSoft} />

        <path d="M0 398 H64 L92 370 H148" />
        <circle cx="152" cy="370" r="3.6" />
      </g>

      <g fill={dotFill}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={`sr-${i}`} cx="1410" cy={210 + i * 11} r="2" opacity={0.85 - i * 0.1} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={`sl-${i}`} cx="34" cy={224 + i * 11} r="2" opacity={0.85 - i * 0.1} />
        ))}
      </g>
    </svg>
  );
}

/**
 * Siluet & paket microchip presisi yang mendukung latar terang (`tone="light"`)
 * maupun latar biru safir (`tone="dark"`), ringan 60fps tanpa SVG filter.
 */
interface SiliconChipWatermarkProps {
  tone?: 'light' | 'dark';
}

export function SiliconChipWatermark(_props: SiliconChipWatermarkProps) {
  // Dinonaktifkan agar seluruh halaman berlatar putih maupun biru tetap bersih, lega, dan bebas ornamen ramai
  return null;
}

/**
 * Ornamen bus microchip terpadu yang menempel memanjang di seluruh area judul header (tanpa kotak chip terpisah di tepi).
 */
export function TitleChipBand({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `title-chip-bus-${uid}`;
  const isDark = tone === 'dark';

  return (
    <svg
      viewBox="0 0 1440 220"
      preserveAspectRatio="xMidYMid slice"
      className={`absolute inset-0 w-full h-full pointer-events-none select-none ${
        isDark ? 'opacity-40' : 'opacity-70'
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop
            offset="0%"
            stopColor={isDark ? 'rgba(147, 197, 253, 0.08)' : 'rgba(30, 86, 217, 0.06)'}
          />
          <stop
            offset="38%"
            stopColor={isDark ? 'rgba(147, 197, 253, 0.22)' : 'rgba(30, 86, 217, 0.14)'}
          />
          <stop
            offset="74%"
            stopColor={isDark ? 'rgba(96, 165, 250, 0.16)' : 'rgba(37, 99, 235, 0.11)'}
          />
          <stop
            offset="100%"
            stopColor={isDark ? 'rgba(147, 197, 253, 0.05)' : 'rgba(30, 86, 217, 0.05)'}
          />
        </linearGradient>
      </defs>

      {/* Jalur bus tipis minimalis melintasi area judul */}
      <g
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M0 46 H220 L254 80 H1120 L1154 46 H1440" />
        <path d="M0 168 H270 L304 134 H1096 L1130 168 H1440" />
      </g>

      {/* Garis takik mikro halus */}
      <g
        stroke={isDark ? 'rgba(147, 197, 253, 0.2)' : 'rgba(30, 86, 217, 0.14)'}
        strokeWidth="1.2"
        strokeLinecap="round"
      >
        {[360, 376, 560, 576, 760, 776, 940, 956].map((x) => (
          <g key={`tb-pin-${x}`}>
            <line x1={x} y1="74" x2={x} y2="80" />
            <line x1={x} y1="134" x2={x} y2="140" />
          </g>
        ))}
      </g>
    </svg>
  );
}

interface TechCornerSheenProps {
  tone?: 'light' | 'dark';
  variant?: 'card' | 'featured';
}

/**
 * Aksen kilau sudut tipis minimalis agar kartu modern dan tidak terkesan berlebihan.
 */
export function TechCornerSheen({
  tone = 'light',
  variant = 'card',
}: TechCornerSheenProps) {
  // Hilangkan kilau & siku dekoratif di sudut kartu putih agar tampilan tetap rapi dan editorial
  if (tone === 'light') {
    return null;
  }
  const isLight = false;
  const showDiagonalPair = variant === 'featured';

  const glowTopLeft = isLight
    ? 'radial-gradient(96px 68px at 0% 0%, rgba(59, 130, 246, 0.09), transparent 72%)'
    : 'radial-gradient(110px 76px at 0% 0%, rgba(147, 197, 253, 0.14), transparent 72%)';
  const glowBottomRight = isLight
    ? 'radial-gradient(96px 68px at 100% 100%, rgba(30, 86, 217, 0.08), transparent 72%)'
    : 'radial-gradient(110px 76px at 100% 100%, rgba(96, 165, 250, 0.12), transparent 72%)';

  const strokePrimary = isLight ? 'rgba(37, 99, 235, 0.38)' : 'rgba(147, 197, 253, 0.42)';
  const strokeHighlight = isLight ? 'rgba(96, 165, 250, 0.55)' : 'rgba(224, 242, 254, 0.65)';

  return (
    <div
      className="absolute inset-0 z-20 pointer-events-none select-none overflow-hidden rounded-[inherit]"
      aria-hidden="true"
    >
      <div className="absolute inset-0" style={{ background: glowTopLeft }} />
      <div className="absolute inset-0" style={{ background: glowBottomRight }} />

      {/* Siku tipis kiri atas */}
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="absolute top-0 left-0 w-9 h-9 sm:w-10 sm:h-10 opacity-75 group-hover:opacity-100 transition-opacity duration-300"
      >
        <path
          d="M1 30 V13 C1 6.373 6.373 1 13 1 H30"
          stroke={strokePrimary}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M1 20 V13 C1 6.373 6.373 1 13 1 H20"
          stroke={strokeHighlight}
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </svg>

      {/* Siku tipis kanan bawah */}
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="absolute bottom-0 right-0 w-9 h-9 sm:w-10 sm:h-10 opacity-75 group-hover:opacity-100 transition-opacity duration-300"
      >
        <path
          d="M47 18 V35 C47 41.627 41.627 47 35 47 H18"
          stroke={strokePrimary}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M47 28 V35 C47 41.627 41.627 47 35 47 H28"
          stroke={strokeHighlight}
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </svg>

      {showDiagonalPair && (
        <svg
          viewBox="0 0 44 44"
          fill="none"
          className="absolute top-0 right-0 w-8 h-8 opacity-60"
        >
          <path
            d="M43 24 V12 C43 5.925 38.075 1 32 1 H20"
            stroke={strokePrimary}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
