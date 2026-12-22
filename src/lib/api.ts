/*
 * Content from dgonmej-api, read at build time (GET /api/public/whoami): profile, social networks, career,
 * hobbies, technologies, «En qué ando» and «Qué uso», in Spanish and English. src/i18n/content.ts merges it with its texts; what is in that file is
 * the fallback if the API does not respond.
 * - CONTENT_API: where the API is (https://dgonmej.com by default); «off» to use only the local data.
 * - CONTENT_REQUIRED=1 (on GitHub Actions): if the API does not respond, the build fails instead of
 *   publishing the local data, which may be out of date.
 */
export const API = (process.env.CONTENT_API ?? 'https://dgonmej.com').replace(/\/$/, '');

// The types of what the API returns come from its contract (src/contract, a copy from dgonmej-api)
import type { WhoamiContent, PublicImage } from '../contract/types.ts';

export type ApiImage = PublicImage;
export type ApiContent = WhoamiContent;

export async function fetchContent(): Promise<ApiContent | null> {
  if (API === 'off') return null;
  try {
    const res = await fetch(`${API}/api/public/whoami`, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`la API respondió ${res.status}`);
    return (await res.json()) as ApiContent;
  } catch (err) {
    if (process.env.CONTENT_REQUIRED === '1') throw new Error(`No se ha podido leer el contenido de ${API}: ${(err as Error).message}`);
    console.warn(`[contenido] ${API} no responde (${(err as Error).message}): uso los datos locales de src/i18n/content.ts`);
    return null;
  }
}
