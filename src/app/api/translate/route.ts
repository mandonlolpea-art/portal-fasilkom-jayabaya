import crypto from 'node:crypto';
import { getCachedTranslations, saveCachedTranslations } from '@/db/portalRepo.ts';
import {
  checkPublicRateLimit,
  getClientIp,
  handleNextApiError,
  jsonNoStore,
  readJsonBodyWithLimit,
} from '@/lib/nextApiAuth.ts';
import { parseTranslateBatchPayload } from '@/utils/serverValidation.ts';
import {
  maskProtectedTerms,
  parseGoogleGtxResponse,
  unmaskProtectedTerms,
} from '@/utils/translationHelper.ts';

export const dynamic = 'force-dynamic';

const TRANSLATION_GLOSSARY_VERSION = 'v2';

export async function POST(req: Request) {
  const rate = checkPublicRateLimit('translate', getClientIp(req), 30, 60_000);
  if (!rate.allowed) {
    return jsonNoStore(
      { error: 'Terlalu banyak permintaan terjemahan. Silakan coba kembali sebentar lagi.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = parseTranslateBatchPayload(bodyResult.data);
  if (!parsed.ok) {
    return jsonNoStore({ error: parsed.error }, { status: 400 });
  }
  const { targetLang, texts } = parsed.data;
  if (texts.length === 0) {
    return jsonNoStore({ translations: {} });
  }

  try {
    const uniqueTexts = Array.from(new Set(texts));
    const hashByText = new Map<string, string>();
    const textByHash = new Map<string, string>();
    for (const t of uniqueTexts) {
      const hash = crypto
        .createHash('sha256')
        .update(`${TRANSLATION_GLOSSARY_VERSION}:${targetLang}:${t}`)
        .digest('hex');
      hashByText.set(t, hash);
      textByHash.set(hash, t);
    }

    const allHashes = Array.from(textByHash.keys());
    const cached = await getCachedTranslations(allHashes, targetLang);
    const translations: Record<string, string> = {};
    const missing: string[] = [];

    for (const t of uniqueTexts) {
      const hash = hashByText.get(t)!;
      const hit = cached.get(hash);
      if (hit) {
        translations[t] = hit;
      } else {
        missing.push(t);
      }
    }

    const toCache: {
      sourceHash: string;
      targetLang: string;
      sourceText: string;
      translatedText: string;
    }[] = [];

    const translateOne = async (source: string) => {
      const { masked, tokens } = maskProtectedTerms(source);
      const endpoint = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=${targetLang}&dt=t&q=${encodeURIComponent(masked)}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) return source;
        const json = await response.json();
        const rawTranslated = parseGoogleGtxResponse(json);
        if (!rawTranslated) return source;
        const restored = unmaskProtectedTerms(rawTranslated, tokens);
        toCache.push({
          sourceHash: hashByText.get(source)!,
          targetLang,
          sourceText: source,
          translatedText: restored,
        });
        return restored;
      } catch {
        return source;
      } finally {
        clearTimeout(timer);
      }
    };

    const batchSize = 4;
    for (let i = 0; i < missing.length; i += batchSize) {
      const slice = missing.slice(i, i + batchSize);
      const results = await Promise.all(slice.map(translateOne));
      slice.forEach((src, idx) => {
        translations[src] = results[idx] ?? src;
      });
    }

    if (toCache.length > 0) {
      saveCachedTranslations(toCache).catch(() => {
        // Abaikan error penyimpanan cache non-fatal agar pengguna tetap melihat terjemahan
      });
    }

    return jsonNoStore({ translations });
  } catch (error) {
    return handleNextApiError(error, 'Gagal menerjemahkan konten.');
  }
}
