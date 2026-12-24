// # Helper murni pengurutan data berdasarkan tanggal dan tahun terbaru (aman dipakai di browser maupun server Node.js)
// Mendukung format ISO (YYYY-MM-DD), tanggal bahasa Indonesia/Inggris ("5 Desember 2026", "10 Nov 2026"), serta angka tahun ("2026").

// # Peta nama bulan singkat maupun lengkap (Indonesia & Inggris) ke angka 1-12
const BULAN_KE_ANGKA: Record<string, number> = {
  jan: 1,
  januari: 1,
  january: 1,
  feb: 2,
  februari: 2,
  february: 2,
  mar: 3,
  maret: 3,
  march: 3,
  apr: 4,
  april: 4,
  mei: 5,
  may: 5,
  jun: 6,
  juni: 6,
  june: 6,
  jul: 7,
  juli: 7,
  july: 7,
  agu: 8,
  agt: 8,
  agustus: 8,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  okt: 10,
  oktober: 10,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  des: 12,
  desember: 12,
  dec: 12,
  december: 12,
};

// # Ubah teks bulan (mis. "Nov" atau "Desember") menjadi angka 1-12 (0 jika tidak dikenali)
export function parseBulanKeAngka(rawMonth: string): number {
  const bersih = rawMonth.trim().toLowerCase().replace(/[^a-z]/g, '');
  return BULAN_KE_ANGKA[bersih] ?? 0;
}

// # Ubah berbagai format teks tanggal menjadi angka pembanding YYYYMMDD agar mudah diurutkan dari terbaru ke terlama.
// Contoh: "2026-12-05" -> 20261205, "5 Desember 2026" -> 20261205, "2026" -> 20260000, kosong/tidak valid -> 0.
export function parseSortableDateScore(rawDate: string): number {
  const teks = (rawDate ?? '').trim();
  if (!teks) return 0;

  // 1) Format ISO: YYYY-MM-DD (atau YYYY-M-D)
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(teks);
  if (isoMatch) {
    const tahun = Number(isoMatch[1]);
    const bulan = Math.min(Math.max(Number(isoMatch[2]), 1), 12);
    const hari = Math.min(Math.max(Number(isoMatch[3]), 1), 31);
    return tahun * 10000 + bulan * 100 + hari;
  }

  // 2) Format Indonesia/Inggris: "5 Desember 2026" atau "12 Nov 2026"
  const teksMatch = /(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})/.exec(teks);
  if (teksMatch) {
    const hari = Math.min(Math.max(Number(teksMatch[1]), 1), 31);
    const bulan = parseBulanKeAngka(teksMatch[2]);
    const tahun = Number(teksMatch[3]);
    if (bulan > 0) {
      return tahun * 10000 + bulan * 100 + hari;
    }
  }

  // 3) Format Bulan + Tahun saja: "Desember 2026"
  const bulanTahunMatch = /([A-Za-z]+)\.?\s+(\d{4})/.exec(teks);
  if (bulanTahunMatch) {
    const bulan = parseBulanKeAngka(bulanTahunMatch[1]);
    const tahun = Number(bulanTahunMatch[2]);
    if (bulan > 0) {
      return tahun * 10000 + bulan * 100;
    }
  }

  // 4) Cadangan: ambil 4 digit tahun saja
  const tahunMatch = /\b((?:19|20|21)\d{2})\b/.exec(teks);
  if (tahunMatch) {
    return Number(tahunMatch[1]) * 10000;
  }

  return 0;
}

// # Urutkan daftar bertanggal dari yang paling baru ke paling lama (urutan awal dipertahankan jika tanggal sama)
export function sortByNewestDate<T extends { tanggal: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => parseSortableDateScore(b.tanggal) - parseSortableDateScore(a.tanggal),
  );
}

// # Urutkan agenda rapat berdasarkan tahun, bulan, dan hari terbaru
export function sortMeetingAgendasNewest<
  T extends { hari: string; bulan: string; tahun: string },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const skorA =
      (Number.parseInt(a.tahun, 10) || 0) * 10000 +
      parseBulanKeAngka(a.bulan) * 100 +
      (Number.parseInt(a.hari, 10) || 0);
    const skorB =
      (Number.parseInt(b.tahun, 10) || 0) * 10000 +
      parseBulanKeAngka(b.bulan) * 100 +
      (Number.parseInt(b.hari, 10) || 0);
    return skorB - skorA;
  });
}

// # Urutkan kisah alumni berdasarkan tahun angkatan terbaru (alumni tanpa angkatan ditempatkan setelah yang ber-angkatan)
export function sortAlumniStoriesNewest<T extends { angkatan?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const angA = typeof a.angkatan === 'number' && Number.isFinite(a.angkatan) ? a.angkatan : 0;
    const angB = typeof b.angkatan === 'number' && Number.isFinite(b.angkatan) ? b.angkatan : 0;
    return angB - angA;
  });
}
