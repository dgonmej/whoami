// Copy of dgonmej-api/api/src/contract: not edited here, it is updated with «npm run contract» in dgonmej-api.
/*
 * How what comes from the panel is validated for each piece of website content (zod). Used by the API
 * (resources.ts) and the types of what the websites receive come from here (types.ts). Part of the contract (see README.md).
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
/** Image already uploaded (POST /api/admin/images) and its alt text */
const image = z.object({ id: z.string().length(24), alt: z.string().trim().max(300, 'Máximo 300 caracteres') }).nullable().default(null);
const publishable = { position: z.number().int().default(0), published: z.boolean().default(true) };

/** One schema per piece of content, with the name it has in the URL (/api/admin/{name}) */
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
    /** Alt text of the screenshots in English */
    altEn: optional(300),
    technologies: list(10, 30),
    /** Project page on dgonmej.com (Markdown): if it's empty, the project has no page of its own */
    detail: longText(20000),
    /** The same page in English: if it's empty, the project only has a page in Spanish */
    detailEn: longText(20000),
    ...publishable,
  }),
  jobs: z.object({
    id: slug.optional(),
    name: text(80),
    type: optional(60),
    typeEn: optional(60),
    /** For which company: those with the same one appear together on dgonmej.com */
    company: text(80),
    period: optional(40),
    description: text(600),
    descriptionEn: optional(600),
    /** Empty if the website no longer exists */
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
    /** Its technologies are shown bigger */
    featured: z.boolean().default(false),
    position: publishable.position,
  }),
  technologies: z.object({
    name: text(60),
    groupId: z.string('Elige el grupo').min(1, 'Elige el grupo').max(80),
    /** The logo's SVG. The API cleans it on saving; with «currentColor», it takes the text colour */
    logo: z.string('Elige un logo').trim().min(1, 'Elige un logo').max(50_000, 'El logo pesa demasiado: el máximo son 50 KB'),
    ...publishable,
  }),
};
