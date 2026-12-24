// # Komponen animasi scroll berbasis motion/react yang lembut & presisi (tanpa lonjakan mendadak)
import type { ReactNode } from 'react';
import { motion } from 'motion/react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  yOffset?: number;
}

export function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
  yOffset = 16,
}: ScrollRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08, margin: '0px 0px -28px 0px' }}
      transition={{
        duration: 0.62,
        delay: delayMs / 1000,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AccentRuleRevealProps {
  className?: string;
  delayMs?: number;
}

/** Garis aksen emas tipis yang menggambar dirinya secara halus dari kiri ke kanan saat masuk layar */
export function AccentRuleReveal({
  className = 'w-16 h-[3px] rounded-full bg-[var(--color-accent)]',
  delayMs = 140,
}: AccentRuleRevealProps) {
  return (
    <motion.div
      initial={{ scaleX: 0, opacity: 0.35 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{
        duration: 0.68,
        delay: delayMs / 1000,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ transformOrigin: 'left center' }}
      className={className}
      aria-hidden="true"
    />
  );
}

