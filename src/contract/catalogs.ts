// Copy of dgonmej-api/api/src/contract: not edited here, it is updated with «npm run contract» in dgonmej-api.
/*
 * Closed lists and social network catalogue shared by the API, the panel and the websites (portfolio, whoami, links).
 * No dependencies, so it can be used anywhere. Part of the contract (see README.md).
 */

/** Websites that read the content when building; each one is a repo with its deploy workflow */
export const sites = ['portfolio', 'whoami', 'links'] as const;
export type Site = (typeof sites)[number];

/** Networks that can be drawn (the same as the links catalogue: src/lib/social.ts) */
export const socialTypes = [
  'github', 'linkedin', 'x', 'instagram', 'youtube', 'tiktok', 'twitch', 'bluesky', 'mastodon', 'threads', 'facebook',
  'discord', 'telegram', 'whatsapp', 'spotify', 'medium', 'devto', 'stackoverflow', 'dribbble', 'behance', 'email', 'web',
] as const;
export type SocialType = (typeof socialTypes)[number];

/** Lucide icons understood by links (src/components/Icon.astro) and the panel (admin/src/link-icons.ts) */
export const linkIcons = ['link', 'globe', 'code', 'braces', 'mail', 'map-pin', 'radio', 'star', 'rocket', 'music', 'briefcase', 'user', 'heart'] as const;

/** Permission of a library photo (CV-01): own, given by someone, from a published source or unknown */
export const photoLicenses = ['own', 'lent', 'source', 'unknown'] as const;
export type PhotoLicense = (typeof photoLicenses)[number];

export const journeyTypes = ['education', 'job', 'trip'] as const;

/** Sections of «En qué ando» (whoami, DG-43), in the order they appear */
export const nowTypes = ['working', 'learning', 'reading', 'listening', 'other'] as const;

/** Sections of «Qué uso» (whoami, DG-43), in the order they appear */
export const gearCategories = ['gear', 'development', 'apps', 'services'] as const;

/*
 * How each network's address and name are formed, from the username. links also sets the colour and
 * the icon of each one. Those without a template (null) need the full address.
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

/** A network's address: the one written or the template's with the username (without the leading @) */
export function socialUrl(network: SocialType, handle: string, url: string) {
  if (url) return url;
  const template = socialCatalog[network].url;
  if (!template || !handle) return '';
  return template.replace('{handle}', encodeURIComponent(handle.replace(/^@/, '')).replace(/%40/g, '@'));
}
