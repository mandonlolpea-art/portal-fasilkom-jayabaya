// # Komponen angka hitung-naik (1, 2, 3, ...) yang bergerak pelan dan nyaman dilihat saat masuk ke layar
import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';

interface CountUpMetricProps {
  // Angka tujuan akhir yang akan ditampilkan
  value: number;
  // Teks tambahan di belakang angka, misalnya '+' atau '%'
  suffix?: string;
  // Lama durasi animasi dalam detik (kosongkan agar menyesuaikan besarnya angka secara pelan)
  duration?: number;
  className?: string;
}

export function CountUpMetric({
  value,
  suffix = '',
  duration,
  className = '',
}: CountUpMetricProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  // Pantau apakah elemen angka sudah terlihat di layar pengunjung
  const inView = useInView(ref, { once: true, amount: 0.1 });
  const prefersReduced = useReducedMotion();
  // Mulai dari 0 agar terlihat naik bertahap 1, 2, 3, ... sampai angka akhir
  const [display, setDisplay] = useState<number>(() =>
    prefersReduced || value <= 1 ? value : 0,
  );

  useEffect(() => {
    if (prefersReduced || value <= 1) {
      setDisplay(value);
      return;
    }
    if (!inView) {
      return;
    }

    // Durasi responsif agar kenaikan angka terasa hidup namun cepat terbaca jelas
    const durasiDetik =
      duration ?? (value >= 100 ? 1.75 : value >= 10 ? 1.35 : 0.95);

    const controls = animate(0, value, {
      duration: durasiDetik,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, value, duration, prefersReduced]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
      {suffix}
    </span>
  );
}
