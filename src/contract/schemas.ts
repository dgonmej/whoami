// Copia de dgonmej-api/api/src/contract: no se edita aquí, se actualiza con «npm run contract» en dgonmej-api.
/*
 * Cómo se valida lo que llega del panel para cada contenido de las webs (zod). Lo usa la API
 * (resources.ts) y de aquí salen los tipos de lo que reciben las webs (types.ts). Parte del contrato (ver README.md).
 */
import { z } from 'zod';
import { socialCatalog, gearCategories, linkIcons, nowTypes, socialTypes, journeyTypes, sites } from './catalogs.ts';

const text = (max: number) => z.string().trim().min(1, 'Este campo es obligatorio').max(max, `Máximo ${max} caracteres`);
const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Solo minúsculas, números y guiones')
  .max(80);
const optional = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`).default('');
const longText = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`).default('');
const url = z.url('Dirección web no válida').max(255);
const optionalUrl = z.union([z.literal(''), url]).default('');
const list = (max: number, largo = 60) => z.array(z.string().trim().min(1).max(largo, `Máximo ${largo} caracteres`)).max(max, `Máximo ${max}`).default([]);
/** Imagen ya subida (POST /api/admin/images) y su texto alternativo */
const image = z.object({ id: z.string().length(24), alt: z.string().trim().max(300, 'Máximo 300 caracteres') }).nullable().default(null);
const publishable = { position: z.number().int().default(0), published: z.boolean().default(true) };

/** Un esquema por contenido, con el nombre que lleva en la URL (/api/admin/{nombre}) */
export const schemas = {
  profile: z.object({
    id: slug.optional(),
    name: text(60),
    handle: optional(40),
    email: z.union([z.literal(''), z.email('Correo no válido').max(191)]).default(''),
    headline: optional(80),
    headlineEn: optional(80),
    location: optional(60),
    locationEn: optional(60),
    bio: optional(240),
    bioEn: optional(240),
    summary: optional(400),
    summaryEn: optional(400),
    about: longText(2000),
    aboutEn: longText(2000),
    aboutTags: list(6, 30),
    aboutTagsEn: list(6, 30),
    contact: optional(240),
    contactEn: optional(240),
  }),
  socials: z
    .object({
      id: slug.optional(),
      network: z.enum(socialTypes, 'Elige una red de la lista'),
      handle: optional(120),
      url: optionalUrl,
      label: optional(40),
      sites: z.array(z.enum(sites)).min(1, 'Elige al menos una web').default([...sites]),
      ...publishable,
    })
    .superRefine((d, ctx) => {
      if (!d.url && !socialCatalog[d.network].url) ctx.addIssue({ code: 'custom', path: ['url'], message: `${socialCatalog[d.network].name} necesita la dirección completa` });
      else if (!d.url && !d.handle) ctx.addIssue({ code: 'custom', path: ['handle'], message: 'Escribe el usuario o la dirección completa' });
    }),
  projects: z.object({
    id: slug.optional(),
    name: text(80),
    type: optional(40),
    typeEn: optional(40),
    description: optional(400),
    descriptionEn: optional(400),
    url,
    repo: optionalUrl,
    npm: optionalUrl,
    screenshotLight: image,
    screenshotDark: image,
    /** Texto alternativo de las capturas en inglés */
    altEn: optional(300),
    technologies: list(10, 30),
    /** Página del proyecto en dgonmej.com (Markdown): si está vacío, el proyecto no tiene página propia */
    detail: longText(20000),
    /** La misma página en inglés: si está vacío, el proyecto solo tiene página en español */
    detailEn: longText(20000),
    ...publishable,
  }),
  jobs: z.object({
    id: slug.optional(),
    name: text(80),
    type: optional(60),
    typeEn: optional(60),
    /** Para qué empresa: los que llevan la misma salen juntos en dgonmej.com */
    company: text(80),
    period: optional(40),
    description: text(600),
    descriptionEn: optional(600),
    /** Vacía si la web ya no existe */
    url: optionalUrl,
    technologies: list(10, 30),
    ...publishable,
  }),
  links: z.object({
    id: slug.optional(),
    title: text(60),
    description: optional(120),
    url,
    icon: z.enum(linkIcons).default('link'),
    ...publishable,
  }),
  journey: z.object({
    type: z.enum(journeyTypes, 'Elige el tipo'),
    period: text(40),
    current: z.boolean().default(false),
    title: text(120),
    titleEn: optional(120),
    description: longText(1200),
    descriptionEn: longText(1200),
    points: list(10),
    pointsEn: list(10),
    links: z.array(url).max(6, 'Máximo 6').default([]),
    ...publishable,
  }),
  hobbies: z.object({
    place: text(60),
    image,
    altEn: optional(300),
    text: text(400),
    textEn: optional(400),
    labels: list(6, 30),
    labelsEn: list(6, 30),
    ...publishable,
  }),
  now: z.object({
    type: z.enum(nowTypes, 'Elige el apartado'),
    text: text(300),
    textEn: optional(300),
    link: optionalUrl,
    ...publishable,
  }),
  gear: z.object({
    category: z.enum(gearCategories, 'Elige el apartado'),
    name: text(80),
    description: optional(300),
    descriptionEn: optional(300),
    link: optionalUrl,
    ...publishable,
  }),
  'tech-groups': z.object({
    id: slug.optional(),
    name: text(80),
    nameEn: optional(80),
    /** Sus tecnologías se ven más grandes */
    featured: z.boolean().default(false),
    position: publishable.position,
  }),
  technologies: z.object({
    name: text(60),
    groupId: z.string('Elige el grupo').min(1, 'Elige el grupo').max(80),
    /** El SVG del logo. La API lo limpia al guardarlo; con «currentColor», toma el color del texto */
    logo: z.string('Elige un logo').trim().min(1, 'Elige un logo').max(50_000, 'El logo pesa demasiado: el máximo son 50 KB'),
    ...publishable,
  }),
};
