// # Helper murni untuk melindungi nama kampus, gelar akademik, dan singkatan saat menerjemahkan teks otomatis ke Bahasa Inggris
// # Semua fungsi di file ini mudah diuji langsung tanpa harus menyambungkan ke database atau internet.

// Daftar istilah resmi & gelar yang TIDAK BOLEH diterjemahkan ke bahasa Inggris
const PROTECTED_TERMS: string[] = [
  // Nama universitas, fakultas, dan lokasi kampus
  'Universitas Jayabaya',
  'Yayasan Pendidikan Jayabaya',
  'Yayasan Jayabaya',
  'Kampus Pulomas',
  'Jakarta Timur',
  'Jakarta Pusat',
  'Jakarta',
  'FASILKOM',
  'FIK Unjaya',
  'SEMA FIK',
  'FIK',
  'Pulomas',
  // Lembaga & akreditasi resmi
  'Kemendikbudristek',
  'Pemprov DKI',
  'LAM INFOKOM',
  'BAN-PT',
  'SINTA',
  'Neo Feeder',
  'KIP-Kuliah',
  'KJMU',
  // Singkatan sistem & akademik
  'SIAKAD',
  'LMS',
  'KRS',
  'KHS',
  'UTS',
  'UAS',
  'OBE',
  'PMB',
  'RPL',
  'BAA',
  'HKI',
  'LDKM',
  'UKT',
  'SPP',
  'SKS',
  'IPK',
  'NIDN',
  'BPMN',
  'TOGAF',
  'COBIT',
  'ERP',
  'UI/UX',
  // Gelar akademik & sapaan resmi (diurutkan dari yang paling panjang agar tidak terpotong)
  'M.MSI.',
  'S.Kom.',
  'M.Kom.',
  'M.Cs.',
  'M.Si.',
  'S.Si.',
  'Ph.D.',
  'M.T.',
  'S.T.',
  'S.E.',
  'S.H.',
  'M.M.',
  'Prof.',
  'Dr.',
  'Ir.',
  'Hj.',
  'H.',
  'Ny.',
];

// Ubah karakter khusus regex menjadi aman
function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface MaskResult {
  masked: string;
  tokens: string[];
}

// # Menyembunyikan istilah resmi & gelar menjadi penanda [[KEEP_0]], [[KEEP_1]], dst. sebelum dikirim ke mesin terjemahan
export function maskProtectedTerms(input: string): MaskResult {
  const tokens: string[] = [];
  let result = input;

  // Lindungi alamat email dan tautan URL agar tidak berubah saat diterjemahkan
  result = result.replace(
    /https?:\/\/[^\s]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    (match) => {
      const idx = tokens.length;
      tokens.push(match);
      return `[[KEEP_${idx}]]`;
    },
  );

  for (const term of PROTECTED_TERMS) {
    const escaped = escapeRegex(term);
    // Gunakan batas kata non-alfanumerik agar istilah seperti 'FIK' atau 'H.' tidak merusak kata biasa
    const pattern = new RegExp(`(^|[^A-Za-z0-9])(${escaped})(?=$|[^A-Za-z0-9])`, 'g');
    result = result.replace(pattern, (_full, prefix: string, matched: string) => {
      const idx = tokens.length;
      tokens.push(matched);
      return `${prefix}[[KEEP_${idx}]]`;
    });
  }

  return { masked: result, tokens };
}

// # Mengembalikan penanda [[KEEP_n]] ke istilah asli setelah proses terjemahan selesai
export function unmaskProtectedTerms(translated: string, tokens: string[]): string {
  let result = translated;
  tokens.forEach((original, idx) => {
    // Mesin terjemahan kadang menambah spasi di dalam kurung siku, jadi gunakan regex longgar
    const pattern = new RegExp(`\\[\\s*\\[\\s*KEEP_\\s*${idx}\\s*\\]\\s*\\]`, 'gi');
    result = result.replace(pattern, () => original);
  });
  return result;
}

// # Membaca hasil JSON dari endpoint gratis translate.googleapis.com (format array bersarang)
export function parseGoogleGtxResponse(payload: unknown): string | null {
  if (!Array.isArray(payload) || !Array.isArray(payload[0])) {
    return null;
  }
  const chunks: string[] = [];
  for (const segment of payload[0]) {
    if (Array.isArray(segment) && typeof segment[0] === 'string') {
      chunks.push(segment[0]);
    }
  }
  const combined = chunks.join('').trim();
  return combined.length > 0 ? combined : null;
}
