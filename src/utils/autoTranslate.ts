// # Hook & utilitas terjemahan otomatis sisi klien (Bahasa Indonesia -> Bahasa Inggris)
// # Fitur ini memakai cache memori RAM browser + cache database PostgreSQL di server (/api/translate).
// # Jika mode Bahasa Indonesia aktif ('id'), tidak ada permintaan jaringan sama sekali sehingga tetap cepat.
import { useEffect, useMemo, useState } from 'react';
import type { SiteLang } from './i18n';
import { requestAutoTranslate } from './portalApi';

// Cache memori di browser agar pindah halaman tidak memanggil ulang server
const clientTranslationCache = new Map<string, string>();

// Permintaan sedang berjalan agar teks yang sama tidak diminta 2 kali bersamaan
const pendingRequests = new Map<string, Promise<void>>();

export function getCachedClientTranslation(text: string, lang: SiteLang): string {
  if (lang !== 'en' || !text.trim()) return text;
  return clientTranslationCache.get(text.trim()) ?? text;
}

// # Terjemahkan sekumpulan teks sekali jalan dan simpan hasilnya di cache memori
export async function ensureTranslatedTexts(
  rawTexts: (string | undefined | null)[],
  lang: SiteLang,
): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (lang !== 'en') return out;

  const uniqueMissing: string[] = [];
  const seen = new Set<string>();

  for (const raw of rawTexts) {
    if (typeof raw !== 'string') continue;
    const clean = raw.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);

    const hit = clientTranslationCache.get(clean);
    if (hit !== undefined) {
      out.set(clean, hit);
    } else if (!pendingRequests.has(clean)) {
      uniqueMissing.push(clean);
    }
  }

  // Potong menjadi batch maksimal 35 teks agar server ringan dan responsif
  const batchSize = 35;
  for (let i = 0; i < uniqueMissing.length; i += batchSize) {
    const chunk = uniqueMissing.slice(i, i + batchSize);
    const task = requestAutoTranslate(chunk, 'en')
      .then((dict) => {
        for (const src of chunk) {
          const translated = dict[src] || src;
          clientTranslationCache.set(src, translated);
          out.set(src, translated);
        }
      })
      .catch(() => {
        // Jika offline/gagal, simpan teks asli sementara agar tidak terus mengulang permintaan
        for (const src of chunk) {
          clientTranslationCache.set(src, src);
          out.set(src, src);
        }
      })
      .finally(() => {
        for (const src of chunk) pendingRequests.delete(src);
      });

    for (const src of chunk) pendingRequests.set(src, task);
    await task;
  }

  return out;
}

// # React hook praktis: kembalikan fungsi tr(text) yang otomatis menampilkan teks Inggris saat lang === 'en'
export function useAutoTranslator(
  lang: SiteLang,
  texts: (string | undefined | null)[],
): (text: string | undefined | null) => string {
  const [, setVersion] = useState(0);

  // Kunci stabil agar effect hanya berjalan jika daftar teks benar-benar berubah
  const fingerprint = useMemo(() => {
    if (lang !== 'en') return '';
    return texts
      .map((t) => (typeof t === 'string' ? t.trim() : ''))
      .filter(Boolean)
      .join('\u0001');
  }, [lang, texts]);

  useEffect(() => {
    if (lang !== 'en' || !fingerprint) return;
    let active = true;
    const list = fingerprint.split('\u0001');
    const needsFetch = list.some((item) => !clientTranslationCache.has(item));
    if (!needsFetch) return;

    void ensureTranslatedTexts(list, 'en').then(() => {
      if (active) {
        setVersion((v) => v + 1);
      }
    });

    return () => {
      active = false;
    };
  }, [lang, fingerprint]);

  return (raw: string | undefined | null): string => {
    if (typeof raw !== 'string') return '';
    if (lang !== 'en') return raw;
    const clean = raw.trim();
    if (!clean) return raw;
    return clientTranslationCache.get(clean) ?? raw;
  };
}
