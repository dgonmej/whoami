// Copia de dgonmej-api/api/src/contract: no se edita aquí, se actualiza con «npm run contract» en dgonmej-api.
/*
 * Tipos de lo que devuelven las rutas públicas (/api/public/portfolio, /whoami, /links y /albumes/:id), sacados de los
 * esquemas (schemas.ts). La API los cumple (routes/public.ts) y las webs los usan con su copia del
 * contrato: si cambia un campo, la API o la web dejan de compilar donde se usa. Parte del contrato (ver README.md).
 */
import type { z } from 'zod';
import type { schemas } from './schemas.ts';
import type { PhotoLicense, SocialType } from './catalogs.ts';

type Content = keyof typeof schemas;
type Stored<C extends Content> = z.output<(typeof schemas)[C]>;
/** Lo que no sale en las webs: el orden ya viene aplicado y solo llega lo publicado */
type Internal = 'id' | 'position' | 'published';

/** Imagen subida, con la dirección completa de cada ancho (/media/{id}-{width}.webp) y la del mayor */
export type PublicImage = {
  id: string;
  alt: string;
  width: number;
  height: number;
  widths: number[];
  url: string;
  srcset: { width: number; url: string }[];
};

/** Quién soy: lo comparten las tres webs (los campos «En», en inglés, los usan whoami y portfolio) */
export type Profile = Omit<Stored<'profile'>, 'id'> & { id: string };

/** Una red social, con su nombre visible y su dirección ya formada */
export type PublicSocial = { id: string; network: SocialType; name: string; handle: string; url: string };

/** Proyecto de dgonmej.com, con las capturas en claro y oscuro */
export type Project = Omit<Stored<'projects'>, Internal | 'screenshotLight' | 'screenshotDark'> & {
  id: string;
  screenshotLight: PublicImage | null;
  screenshotDark: PublicImage | null;
};

/** Trabajo hecho para una empresa, en dgonmej.com (los proyectos son los propios) */
export type Job = Omit<Stored<'jobs'>, Internal> & { id: string };

/** Enlace destacado de links */
export type Link = Omit<Stored<'links'>, Internal> & { id: string };

/** Etapa de la trayectoria de whoami */
export type Stage = Omit<Stored<'journey'>, Internal> & { id: number };

/** Afición de whoami, con su foto */
export type Hobby = Omit<Stored<'hobbies'>, Internal | 'image'> & { id: number; image: PublicImage | null };

/** Una línea de «En qué ando» */
export type Now = Omit<Stored<'now'>, Internal> & { id: number };

/** Algo de «Qué uso» */
export type Gear = Omit<Stored<'gear'>, Internal> & { id: number };

/** Tecnología de «Mi día a día», con su logo en SVG (ya limpio) */
export type Technology = Omit<Stored<'technologies'>, Internal | 'groupId'> & { id: number };

/** Grupo de «Mi día a día» con sus tecnologías, en orden. Los que se quedan sin ninguna no llegan */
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
  /** Cuándo se cambió por última vez «En qué ando» (ISO), o null si está vacío */
  nowUpdated: string | null;
  gear: Gear[];
  technologies: TechGroup[];
};
/** GET /api/public/links */
export type LinksContent = { profile: Profile | null; socials: PublicSocial[]; links: Link[] };

/**
 * Una foto de la biblioteca (CV-01) en un ancho, en AVIF y WebP. Las rutas son relativas
 * (/api/photos/{id}-{width}.avif): cada web las sirve desde su propio dominio pasando /api/photos/ a la
 * API, así valen su CSP (img-src 'self') y, en los álbumes privados, la cookie de su acceso.
 */
export type PhotoVariant = { width: number; avif: string; webp: string };

/** Foto de un álbum, con sus datos de autoría y su punto de enfoque */
export type PublicPhoto = {
  id: string;
  title: string;
  /** Texto alternativo: qué se ve en la foto */
  alt: string;
  /** Autor o crédito: «archivo familiar», «María Pérez»... */
  author: string;
  license: PhotoLicense;
  /** «Cedida por María», «CC BY 4.0»... */
  licenseDetail: string;
  /** Dónde se publicó, si viene de una fuente */
  sourceUrl: string;
  /** Como se escribe en el pie: «1972», «hacia 1970» */
  date: string;
  year: number | null;
  place: string;
  /** Pie ya formado: «Barcas varadas, hacia 1970. Foto: archivo familiar.» */
  caption: string;
  /** Medidas del ancho mayor */
  width: number;
  height: number;
  /** Punto de enfoque en % desde arriba a la izquierda */
  focus: { x: number; y: number };
  /**
   * Zona importante (las caras, lo que no se puede cortar) en % desde arriba a la izquierda. Sirve para saber si
   * un recorte la deja entera: si no, mejor enseñar la foto completa.
   */
  crop: { left: number; top: number; right: number; bottom: number };
  /** El enfoque listo para object-position: «50% 30%» */
  objectPosition: string;
  /** De menor a mayor */
  variants: PhotoVariant[];
};

/** GET /api/public/albums/:id. Los privados solo llegan con la cookie de su acceso o con sesión o token */
export type PublicAlbum = { id: string; name: string; description: string; private: boolean; photos: PublicPhoto[] };
