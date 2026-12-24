// # Utilitas normalisasi & pengaman APP_URL agar build tidak pernah gagal akibat salah ketik atau placeholder di .env

export const DEFAULT_SITE_URL = 'https://fasilkom.jayabaya.ac.id';

/**
 * Mengembalikan URL dasar situs yang aman (http/https) tanpa garis miring di akhir.
 * Jika APP_URL kosong, masih berisi placeholder "MY_APP_URL", atau tidak valid,
 * otomatis kembali ke domain resmi default agar build & SEO tetap berjalan lancar.
 */
export function resolveSiteUrl(rawUrl?: string | null): string {
  const cleaned = (rawUrl ?? '').trim();
  if (!cleaned || cleaned.toUpperCase() === 'MY_APP_URL') {
    return DEFAULT_SITE_URL;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return DEFAULT_SITE_URL;
    }

    const normalizedPath = parsed.pathname.replace(/\/+$/, '');
    return normalizedPath ? `${parsed.origin}${normalizedPath}` : parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}
