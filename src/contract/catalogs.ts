// Copia de dgonmej-api/api/src/contract: no se edita aquí, se actualiza con «npm run contract» en dgonmej-api.
/*
 * Listas cerradas y catálogo de redes que comparten la API, el panel y las webs (portfolio, whoami, links).
 * Sin dependencias, para poder usarse en cualquier sitio. Parte del contrato (ver README.md).
 */

/** Webs que leen los contenidos al compilar; cada una es un repo con su workflow de despliegue */
export const sites = ['portfolio', 'whoami', 'links'] as const;
export type Site = (typeof sites)[number];

/** Redes que se saben pintar (las mismas que el catálogo de links: src/lib/social.ts) */
export const socialTypes = [
  'github', 'linkedin', 'x', 'instagram', 'youtube', 'tiktok', 'twitch', 'bluesky', 'mastodon', 'threads', 'facebook',
  'discord', 'telegram', 'whatsapp', 'spotify', 'medium', 'devto', 'stackoverflow', 'dribbble', 'behance', 'email', 'web',
] as const;
export type SocialType = (typeof socialTypes)[number];

/** Iconos de Lucide que entienden links (src/components/Icon.astro) y el panel (admin/src/link-icons.ts) */
export const linkIcons = ['link', 'globe', 'code', 'braces', 'mail', 'map-pin', 'radio', 'star', 'rocket', 'music', 'briefcase', 'user', 'heart'] as const;

/** Permiso de una foto de la biblioteca (CV-01): propia, cedida por alguien, de una fuente publicada o sin saber */
export const photoLicenses = ['own', 'lent', 'source', 'unknown'] as const;
export type PhotoLicense = (typeof photoLicenses)[number];

export const journeyTypes = ['education', 'job', 'trip'] as const;

/** Apartados de «En qué ando» (whoami, DG-43), en el orden en que salen */
export const nowTypes = ['working', 'learning', 'reading', 'listening', 'other'] as const;

/** Apartados de «Qué uso» (whoami, DG-43), en el orden en que salen */
export const gearCategories = ['gear', 'development', 'apps', 'services'] as const;

/*
 * Cómo se forma la dirección y el nombre de cada red, a partir del usuario. links además pone el color y
 * el icono de cada una. Las que no tienen plantilla (null) necesitan la dirección completa.
 */
export const socialCatalog: Record<SocialType, { name: string; url: string | null }> = {
  github: { name: 'GitHub', url: 'https://github.com/{handle}' },
  linkedin: { name: 'LinkedIn', url: 'https://www.linkedin.com/in/{handle}' },
  x: { name: 'X', url: 'https://x.com/{handle}' },
  instagram: { name: 'Instagram', url: 'https://www.instagram.com/{handle}' },
  youtube: { name: 'YouTube', url: 'https://www.youtube.com/@{handle}' },
  tiktok: { name: 'TikTok', url: 'https://www.tiktok.com/@{handle}' },
  twitch: { name: 'Twitch', url: 'https://www.twitch.tv/{handle}' },
  bluesky: { name: 'Bluesky', url: 'https://bsky.app/profile/{handle}' },
  mastodon: { name: 'Mastodon', url: null },
  threads: { name: 'Threads', url: 'https://www.threads.net/@{handle}' },
  facebook: { name: 'Facebook', url: 'https://www.facebook.com/{handle}' },
  discord: { name: 'Discord', url: null },
  telegram: { name: 'Telegram', url: 'https://t.me/{handle}' },
  whatsapp: { name: 'WhatsApp', url: 'https://wa.me/{handle}' },
  spotify: { name: 'Spotify', url: null },
  medium: { name: 'Medium', url: 'https://medium.com/@{handle}' },
  devto: { name: 'DEV', url: 'https://dev.to/{handle}' },
  stackoverflow: { name: 'Stack Overflow', url: null },
  dribbble: { name: 'Dribbble', url: 'https://dribbble.com/{handle}' },
  behance: { name: 'Behance', url: 'https://www.behance.net/{handle}' },
  email: { name: 'Correo', url: 'mailto:{handle}' },
  web: { name: 'Web', url: null },
};

/** Dirección de una red: la escrita o la de la plantilla con el usuario (sin la @ inicial) */
export function socialUrl(network: SocialType, handle: string, url: string) {
  if (url) return url;
  const template = socialCatalog[network].url;
  if (!template || !handle) return '';
  return template.replace('{handle}', encodeURIComponent(handle.replace(/^@/, '')).replace(/%40/g, '@'));
}
