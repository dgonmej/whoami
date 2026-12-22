// Copy of dgonmej-api/api/src/contract: not edited here, it is updated with «npm run contract» in dgonmej-api.
/*
 * Types of what the public routes return (/api/public/portfolio, /whoami, /links and /albums/:id), taken from the
 * schemas (schemas.ts). The API complies with them (routes/public.ts) and the websites use them with their copy of the
 * contract: if a field changes, the API or the website stops compiling where it's used. Part of the contract (see README.md).
 */
import type { z } from 'zod';
import type { schemas } from './schemas.ts';
import type { PhotoLicense, SocialType } from './catalogs.ts';

type Content = keyof typeof schemas;
type Stored<C extends Content> = z.output<(typeof schemas)[C]>;
/** What doesn't appear on the websites: the order is already applied and only what's published arrives */
type Internal = 'id' | 'position' | 'published';

/** Uploaded image, with the full address of each width (/media/{id}-{width}.webp) and that of the largest */
export type PublicImage = {
  id: string;
  alt: string;
  width: number;
  height: number;
  widths: number[];
  url: string;
  srcset: { width: number; url: string }[];
};

/** About me: shared by the three websites (the «En» fields, in English, are used by whoami and portfolio) */
export type Profile = Omit<Stored<'profile'>, 'id'> & { id: string };

/** A social network, with its visible name and its address already formed */
export type PublicSocial = { id: string; network: SocialType; name: string; handle: string; url: string };

/** dgonmej.com project, with the screenshots in light and dark */
export type Project = Omit<Stored<'projects'>, Internal | 'screenshotLight' | 'screenshotDark'> & {
  id: string;
  screenshotLight: PublicImage | null;
  screenshotDark: PublicImage | null;
};

/** Work done for a company, on dgonmej.com (the projects are the personal ones) */
export type Job = Omit<Stored<'jobs'>, Internal> & { id: string };

/** Featured link of links */
export type Link = Omit<Stored<'links'>, Internal> & { id: string };

/** Stage of the whoami journey */
export type Stage = Omit<Stored<'journey'>, Internal> & { id: number };

/** whoami hobby, with its photo */
export type Hobby = Omit<Stored<'hobbies'>, Internal | 'image'> & { id: number; image: PublicImage | null };

/** A line of «En qué ando» */
export type Now = Omit<Stored<'now'>, Internal> & { id: number };

/** Something from «Qué uso» */
export type Gear = Omit<Stored<'gear'>, Internal> & { id: number };

/** Technology from «Mi día a día», with its SVG logo (already cleaned) */
export type Technology = Omit<Stored<'technologies'>, Internal | 'groupId'> & { id: number };

/** «Mi día a día» group with its technologies, in order. Those left with none don't arrive */
export type TechGroup = Omit<Stored<'tech-groups'>, Internal> & { id: string; technologies: Technology[] };

/** GET /api/public/portfolio */
export type PortfolioContent = { profile: Profile | null; socials: PublicSocial[]; projects: Project[]; jobs: Job[] };
/** GET /api/public/whoami */
export type WhoamiContent = {
  profile: Profile | null;
  socials: PublicSocial[];
  journey: Stage[];
  hobbies: Hobby[];
  now: Now[];
  /** When «En qué ando» was last changed (ISO), or null if it's empty */
  nowUpdated: string | null;
  gear: Gear[];
  technologies: TechGroup[];
};
/** GET /api/public/links */
export type LinksContent = { profile: Profile | null; socials: PublicSocial[]; links: Link[] };

/**
 * A library photo (CV-01) at one width, in AVIF and WebP. The paths are relative
 * (/api/photos/{id}-{width}.avif): each website serves them from its own domain by passing /api/photos/ to the
 * API, so their CSP (img-src 'self') and, in private albums, their access cookie hold.
 */
export type PhotoVariant = { width: number; avif: string; webp: string };

/** An album photo, with its authorship details and its focus point */
export type PublicPhoto = {
  id: string;
  title: string;
  /** Alt text: what is seen in the photo */
  alt: string;
  /** Author or credit: «archivo familiar», «María Pérez»... */
  author: string;
  license: PhotoLicense;
  /** «Cedida por María», «CC BY 4.0»... */
  licenseDetail: string;
  /** Where it was published, if it comes from a source */
  sourceUrl: string;
  /** As written in the caption: «1972», «hacia 1970» */
  date: string;
  year: number | null;
  place: string;
  /** Caption already formed: «Barcas varadas, hacia 1970. Foto: archivo familiar.» */
  caption: string;
  /** Size of the largest width */
  width: number;
  height: number;
  /** Focus point in % from the top left */
  focus: { x: number; y: number };
  /**
   * Important area (faces, what can't be cut) in % from the top left. Used to know whether
   * a crop leaves it whole: if not, better to show the full photo.
   */
  crop: { left: number; top: number; right: number; bottom: number };
  /** The focus ready for object-position: «50% 30%» */
  objectPosition: string;
  /** From smallest to largest */
  variants: PhotoVariant[];
};

/** GET /api/public/albums/:id. Private ones only arrive with their access cookie or with a session or token */
export type PublicAlbum = { id: string; name: string; description: string; private: boolean; photos: PublicPhoto[] };
