/*
 * Contenido del sitio en cada idioma. Ambos idiomas comparten la misma estructura:
 * al anadir un texto en uno, anadirlo tambien en el otro.
 *
 * El perfil, las redes, la trayectoria, las aficiones, las tecnologías, «En qué ando» y «Qué uso» salen de dgonmej-api (se editan en el panel,
 * dgonmej.com/admin → Contenidos) y se leen al compilar (src/lib/api.ts); lo de aquí es el respaldo
 * si la API no responde. Los textos de la interfaz (menú, títulos, pie) siguen aquí.
 */
import { createHash } from 'node:crypto';
import { fetchContent, type ApiContent } from '../lib/api';

const api = await fetchContent();

export const locales = ['es', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'es';

export const localeNames: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
};

/** Foto de una afición: una de src/assets (por nombre) o la de la API, con sus medidas */
export type HobbyImage = string | { src: string; width: number; height: number };

export type TimelineItem = {
  kind: 'education' | 'work' | 'travel';
  period: string;
  title: string;
  description: string;
  highlights?: string[];
  links?: { label: string; href: string }[];
  current?: boolean;
};

/**
 * Tecnologías por especialidad (DG-72), de respaldo: se editan en el panel (DG-77). La primera es en la que estoy
 * especializado y se ve más grande. Los nombres de cada grupo, en cada idioma, están en content.{es,en}.stack.groups.
 */
type StackGroup = 'specialty' | 'ui' | 'backend' | 'infra' | 'also';
const stackLocal: { group: StackGroup; items: { name: string; logo: string }[] }[] = [
  {
    group: 'specialty',
    items: [
      { name: 'Angular', logo: 'angular.svg' },
      { name: 'TypeScript', logo: 'typescript.svg' },
      { name: 'JavaScript', logo: 'javascript.svg' },
    ],
  },
  {
    group: 'ui',
    items: [
      { name: 'Lit', logo: 'lit.svg' },
      { name: 'Web Components', logo: 'webcomponents.svg' },
      { name: 'HTML5', logo: 'html.svg' },
      { name: 'CSS3', logo: 'css.svg' },
      { name: 'Sass', logo: 'sass.svg' },
      { name: 'Tailwind CSS', logo: 'tailwindcss.svg' },
    ],
  },
  {
    group: 'backend',
    items: [
      { name: '.NET', logo: 'dotnet.svg' },
      { name: 'PHP', logo: 'php.svg' },
      { name: 'Laravel', logo: 'laravel.svg' },
      { name: 'MySQL', logo: 'mysql.svg' },
    ],
  },
  {
    group: 'infra',
    items: [
      { name: 'Git', logo: 'git.svg' },
      { name: 'Docker', logo: 'docker.svg' },
      { name: 'Nginx', logo: 'nginx.svg' },
      { name: 'Ansible', logo: 'ansible.svg' },
      { name: 'Apache', logo: 'apache.svg' },
    ],
  },
  {
    group: 'also',
    items: [
      { name: 'Bootstrap', logo: 'bootstrap.svg' },
      { name: 'jQuery', logo: 'jquery.svg' },
    ],
  },
];

type Social = { name: string; href: string; icon: 'github' | 'linkedin' | 'twitter' | 'mail' };
const socialsLocal: Social[] = [
  { name: 'GitHub', href: 'https://github.com/dgonmej', icon: 'github' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/dgonmej', icon: 'linkedin' },
  { name: 'X (Twitter)', href: 'https://twitter.com/dgonmej', icon: 'twitter' },
];
const icons: Record<string, Social['icon']> = { github: 'github', linkedin: 'linkedin', x: 'twitter', email: 'mail' };

export const socials: Social[] = api
  ? api.redes.filter((r) => r.url && r.red in icons).map((r) => ({ name: r.red === 'x' ? 'X (Twitter)' : r.nombre, href: r.url, icon: icons[r.red] }))
  : socialsLocal;

export const email = api?.perfil?.email || 'hola@dgonmej.com';

const es = {
  meta: {
    title: 'Quién soy | Diego González',
    description:
      'Desarrollador frontend en Tenerife. Conoce mi trayectoria, las tecnologías con las que trabajo y lo que me gusta hacer.',
  },
  nav: {
    about: 'Sobre mí',
    stack: 'Tecnologías',
    hobbies: 'Aficiones',
    journey: 'Trayectoria',
    language: 'Idioma',
    skip: 'Saltar al contenido',
  },
  hero: {
    greeting: 'Hola, soy',
    role: 'Desarrollador frontend',
    location: 'Tenerife, España',
    bio: 'Hago interfaces que se entienden a la primera y webs que cargan antes de que te dé tiempo a aburrirte. Lo demás lo aprendo sobre la marcha.',
    cta: 'Escríbeme',
    avatarAlt: 'Ilustración de Diego González',
    gazeOn: 'Que la ilustración te siga con la mirada',
    gazeLabel: 'Mirada',
  },
  about: {
    title: 'Más sobre mí',
    text: 'Soy curioso por defecto: si algo funciona, quiero saber por qué; si no funciona, todavía más. Me gustan el código ordenado, las interfaces que no necesitan manual y los equipos donde preguntar no da vergüenza. Soy paciente (años de CSS curten) y me gusta echar una mano, sobre todo si hay café de por medio.',
    tags: ['Curiosidad', 'Código limpio', 'Paciencia'],
    imageAlt: 'Diego trabajando frente al ordenador en la oficina',
    photoAlt: 'Foto de Diego González',
  },
  stack: {
    title: 'Mi día a día',
    intro: 'Las herramientas con las que trabajo cada día, y alguna con la que me peleo.',
    learning: 'Siempre aprendiendo',
    groups: {
      specialty: 'Mi especialidad',
      ui: 'Interfaces y componentes',
      backend: 'Backend e integración',
      infra: 'Infraestructura y herramientas',
      also: 'También he usado (y sobrevivido)',
    },
  },
  hobbies: {
    title: 'Mis aficiones',
    intro: 'Lo que hago cuando cierro el portátil, que también pasa.',
    items: [
      {
        place: 'Tenerife',
        image: 'tenerife' as HobbyImage,
        alt: 'Diego bajo el agua en una piscina de Tenerife, saludando a la cámara',
        text: 'Lo mío es pasarlo bien y conocer gente nueva. Si hay piscina, gafas de sol y buena compañía, el plan está hecho.',
        tags: ['Piscina', 'Diversión', 'Gafas de sol'],
      },
      {
        place: 'La Palma',
        image: 'la-palma' as HobbyImage,
        alt: 'Diego en la cima de una montaña de La Palma, entre la niebla',
        text: 'Viajo para escapar de la rutina y de las notificaciones. Nieve o arena, me da igual: lo importante es que el portátil se quede en casa.',
        tags: ['Montaña', 'Frío', 'Nieve'],
      },
      {
        place: 'Fuerteventura',
        image: 'fuerteventura' as HobbyImage,
        alt: 'Pies descalzos en la orilla de una playa de Fuerteventura',
        text: 'También necesito ratos de no hacer nada: una playa, un atardecer y el móvil en la mochila.',
        tags: ['Playa', 'Océano', 'Descalzo'],
      },
    ],
  },
  journey: {
    title: 'Mi trayectoria',
    intro: 'De configurar redes en un ciclo de grado medio a llevar el frontend de una intranet, con unas cuantas versiones de Angular por el camino.',
    timelineLabel: 'Trayectoria de Diego González',
    start: { title: 'Empieza el viaje', description: 'Mi trayectoria hasta hoy' },
    end: { title: 'Y esto no acaba aquí', description: 'Continuará… (spoiler: con más JavaScript)' },
    items: [
      {
        kind: 'education',
        period: '2013 – 2015',
        title: 'Sistemas Microinformáticos y Redes',
        description:
          'Ciclo de grado medio en el que aprendí a instalar, configurar y mantener sistemas microinformáticos, aislados o en red, y redes locales en entornos pequeños.',
        highlights: ['DNS y DHCP', 'Windows Server', 'Linux', 'Scripting'],
      },
      {
        kind: 'work',
        period: '2015',
        title: 'Prácticas en Inerza',
        description: 'Prácticas en empresa del ciclo de Sistemas Microinformáticos y Redes en Inerza S.A.',
        highlights: ['Asistencia técnica', 'Configuración y mantenimiento de hardware'],
      },
      {
        kind: 'travel',
        period: '2015',
        title: 'Erasmus+ en Italia',
        description:
          'Beca del programa europeo Erasmus+ para hacer parte de las prácticas en Italia, en la empresa Vegan Solutions S.R.L.',
        highlights: ['Asistencia técnica', 'Diseño de componentes web', 'Testing de aplicaciones'],
      },
      {
        kind: 'education',
        period: '2016 – 2018',
        title: 'Desarrollo de Aplicaciones Web',
        description:
          'Ciclo de grado superior centrado en el diseño, desarrollo, implantación y mantenimiento de sitios web.',
        highlights: ['Bases de datos', 'Maquetación web', 'Java, C#, .NET y PHP', 'JavaScript, jQuery y React', 'Despliegue'],
      },
      {
        kind: 'work',
        period: '2018 – 2020',
        title: 'Desarrollador en Open Data Security',
        description: 'Desarrollador web en proyectos de ciberseguridad, con metodologías Kanban y Scrum.',
        highlights: ['Backend', 'App móvil', 'Frontend', 'Bases de datos y pasarelas de pago', 'Infraestructura y despliegue', 'Documentación'],
        links: [
          { label: 'secureaccess.com', href: 'https://secureaccess.com' },
          { label: 'metacleaner.com', href: 'https://metacleaner.com' },
        ],
      },
      {
        kind: 'work',
        period: '2020 – 2021',
        title: 'Desarrollador en Transformación Digital',
        description: 'Desarrollador web en proyectos de marketing para empresas, proyectos de gestión y aplicaciones móviles.',
        highlights: ['Backend', 'App móvil', 'Frontend', 'Documentación'],
      },
      {
        kind: 'work',
        period: '2021',
        current: true,
        title: 'TECH Education Rights & Technologies',
        description:
          'Desarrollador web y responsable del frontend de la intranet de la empresa, con módulos en Angular (v12–v17) y una librería privada de web components. También he conectado y mejorado las APIs en .NET, supervisado al equipo y dado formación interna en frontend, arquitectura web y onboarding.',
        highlights: ['Angular', 'Web components', 'APIs .NET', 'Liderazgo técnico', 'Formación'],
      },
    ] as TimelineItem[],
  },
  contact: {
    title: '¿Hablamos?',
    text: '¿Tienes un proyecto, una duda o te apetece hablar de tecnología? Escríbeme. Contesto yo, no un bot (de momento).',
    cta: 'Escríbeme un correo',
  },
  now: {
    title: 'En qué ando',
    description: 'Lo que Diego González tiene entre manos ahora mismo: en qué trabaja, qué aprende y qué lee.',
    intro: 'Lo que tengo entre manos ahora mismo. Si me preguntas dentro de un mes, seguramente sea otra cosa.',
    updated: 'Actualizado el',
    empty: 'Ahora mismo no hay nada apuntado. O estoy de vacaciones o se me ha olvidado actualizarlo.',
    groups: { trabajando: 'Trabajando en', aprendiendo: 'Aprendiendo', leyendo: 'Leyendo', escuchando: 'Escuchando', otros: 'Y además' },
    about: 'Es una página «now», una idea de Derek Sivers:',
    aboutLink: 'qué es esto',
  },
  uses: {
    title: 'Qué uso',
    description: 'El equipo, el editor y las apps con las que trabaja Diego González cada día.',
    intro: 'El equipo, el editor y las apps con las que trabajo. Nadie me paga por recomendarlas (ojalá).',
    empty: 'Todavía estoy haciendo inventario. Vuelve dentro de unos días.',
    groups: { equipo: 'Equipo', desarrollo: 'Desarrollo', apps: 'Apps', servicios: 'Servicios' },
  },
  more: {
    title: 'Y fuera del currículum',
    intro: 'Dos páginas que cambian más a menudo que el resto.',
    nowText: 'Lo que tengo entre manos ahora mismo: trabajo, aprendizaje y lecturas.',
    usesText: 'El equipo, el editor y las apps con las que trabajo cada día.',
  },
  page: {
    back: 'Volver al inicio',
  },
  footer: {
    madeWith: 'Hecho con',
    love: 'amor',
    by: 'por',
    top: 'Volver arriba',
  },
};

type Content = typeof es;

const en: Content = {
  meta: {
    title: 'About me | Diego González',
    description:
      'Frontend developer in Tenerife. Learn about my journey, the technologies I work with and what I enjoy doing.',
  },
  nav: {
    about: 'About me',
    stack: 'Stack',
    hobbies: 'Hobbies',
    journey: 'Journey',
    language: 'Language',
    skip: 'Skip to content',
  },
  hero: {
    greeting: "Hi, I'm",
    role: 'Frontend developer',
    location: 'Tenerife, Spain',
    bio: 'I build interfaces that make sense the first time and websites that load before you have time to get bored. Everything else I learn along the way.',
    cta: 'Get in touch',
    avatarAlt: 'Illustration of Diego González',
    gazeOn: 'Let the illustration follow you with its eyes',
    gazeLabel: 'Gaze',
  },
  about: {
    title: 'More about me',
    text: "I'm curious by default: if something works, I want to know why; if it doesn't, even more so. I like tidy code, interfaces that don't need a manual and teams where asking questions isn't embarrassing. I'm patient (years of CSS will do that to you) and I like to lend a hand, especially if there's coffee involved.",
    tags: ['Curiosity', 'Clean code', 'Patience'],
    imageAlt: 'Diego working at his computer in the office',
    photoAlt: 'Photo of Diego González',
  },
  stack: {
    title: 'My daily routine',
    intro: 'The tools I work with every day, and a few I wrestle with.',
    learning: 'Always learning',
    groups: {
      specialty: 'My specialty',
      ui: 'Interfaces and components',
      backend: 'Backend and integration',
      infra: 'Infrastructure and tools',
      also: 'Also used (and survived)',
    },
  },
  hobbies: {
    title: 'My hobbies',
    intro: 'What I do when I close the laptop, which does happen.',
    items: [
      {
        place: 'Tenerife',
        image: 'tenerife' as HobbyImage,
        alt: 'Diego underwater in a pool in Tenerife, waving at the camera',
        text: "I'm all about having a good time and meeting new people. Add a pool, sunglasses and good company and the plan's sorted.",
        tags: ['Pool', 'Fun', 'Sunglasses'],
      },
      {
        place: 'La Palma',
        image: 'la-palma' as HobbyImage,
        alt: 'Diego on a mountain top in La Palma, surrounded by fog',
        text: "I travel to escape the routine and the notifications. Snow or sand, I don't mind: what matters is that the laptop stays at home.",
        tags: ['Mountain', 'Cold', 'Snow'],
      },
      {
        place: 'Fuerteventura',
        image: 'fuerteventura' as HobbyImage,
        alt: 'Bare feet on the shore of a beach in Fuerteventura',
        text: 'I also need time to do nothing at all: a beach, a sunset and my phone in the backpack.',
        tags: ['Beach', 'Ocean', 'Barefoot'],
      },
    ],
  },
  journey: {
    title: 'My journey',
    intro: 'From setting up networks on a vocational course to running the frontend of an intranet, with quite a few Angular versions along the way.',
    timelineLabel: "Diego González's journey",
    start: { title: 'The journey begins', description: 'My path so far' },
    end: { title: "That's not all, folks", description: 'To be continued… (spoiler: with more JavaScript)' },
    items: [
      {
        kind: 'education',
        period: '2013 – 2015',
        title: 'Microcomputer Systems and Networks',
        description:
          'Vocational Education and Training (VET) certificate, where I learned to install, configure and maintain microcomputer systems, isolated or networked, and local networks in small environments.',
        highlights: ['DNS and DHCP', 'Windows Server', 'Linux', 'Scripting'],
      },
      {
        kind: 'work',
        period: '2015',
        title: 'Internship at Inerza',
        description: 'Company internship of the Microcomputer Systems and Networks certificate at Inerza S.A.',
        highlights: ['Technical support', 'Hardware setup and maintenance'],
      },
      {
        kind: 'travel',
        period: '2015',
        title: 'Erasmus+ in Italy',
        description:
          'Scholarship from the European Erasmus+ programme to do part of my internship in Italy, at Vegan Solutions S.R.L.',
        highlights: ['Technical support', 'Web component design', 'Application testing'],
      },
      {
        kind: 'education',
        period: '2016 – 2018',
        title: 'Web Application Development',
        description:
          'Higher National Certificate (HNC) focused on the design, development, deployment and maintenance of websites.',
        highlights: ['Databases', 'Web layout', 'Java, C#, .NET and PHP', 'JavaScript, jQuery and React', 'Deployment'],
      },
      {
        kind: 'work',
        period: '2018 – 2020',
        title: 'Developer at Open Data Security',
        description: 'Web developer on cybersecurity projects, using Kanban and Scrum.',
        highlights: ['Backend', 'Mobile app', 'Frontend', 'Databases and payment gateways', 'Infrastructure and deployment', 'Documentation'],
        links: [
          { label: 'secureaccess.com', href: 'https://secureaccess.com' },
          { label: 'metacleaner.com', href: 'https://metacleaner.com' },
        ],
      },
      {
        kind: 'work',
        period: '2020 – 2021',
        title: 'Developer at Transformación Digital',
        description: 'Web developer on marketing projects for companies, management projects and mobile applications.',
        highlights: ['Backend', 'Mobile app', 'Frontend', 'Documentation'],
      },
      {
        kind: 'work',
        period: '2021',
        current: true,
        title: 'TECH Education Rights & Technologies',
        description:
          "Web developer and head of the frontend for the company's intranet, building modules with Angular (v12–v17) and a private web component library. I've also connected and improved the .NET APIs, supervised the team and given internal training on frontend, web architecture and onboarding.",
        highlights: ['Angular', 'Web components', '.NET APIs', 'Technical leadership', 'Training'],
      },
    ],
  },
  contact: {
    title: "Let's talk",
    text: "Got a project, a question or just fancy talking tech? Drop me a line. I'm the one who answers, not a bot (for now).",
    cta: 'Send me an email',
  },
  now: {
    title: 'Now',
    description: 'What Diego González is up to right now: what he is working on, learning and reading.',
    intro: "What I'm up to right now. Ask me again in a month and it'll probably be something else.",
    updated: 'Updated on',
    empty: "Nothing written down right now. Either I'm on holiday or I forgot to update it.",
    groups: { trabajando: 'Working on', aprendiendo: 'Learning', leyendo: 'Reading', escuchando: 'Listening to', otros: 'Also' },
    about: 'This is a "now" page, an idea by Derek Sivers:',
    aboutLink: 'what is this',
  },
  uses: {
    title: 'Uses',
    description: 'The hardware, editor and apps Diego González works with every day.',
    intro: "The hardware, editor and apps I work with. Nobody pays me to recommend them (I wish).",
    empty: "I'm still taking stock. Check back in a few days.",
    groups: { equipo: 'Hardware', desarrollo: 'Development', apps: 'Apps', servicios: 'Services' },
  },
  more: {
    title: 'Beyond the CV',
    intro: 'Two pages that change more often than the rest.',
    nowText: "What I'm up to right now: work, learning and reading.",
    usesText: 'The hardware, editor and apps I work with every day.',
  },
  page: {
    back: 'Back to home',
  },
  footer: {
    madeWith: 'Made with',
    love: 'love',
    by: 'by',
    top: 'Back to top',
  },
};

// ---------- Lo de la API encima de lo local ----------

const kinds = { formacion: 'education', trabajo: 'work', viaje: 'travel' } as const;
const domainOf = (url: string) => new URL(url).hostname.replace(/^www\./, '');

function apply(t: Content, data: ApiContent, english: boolean) {
  const pick = (es: string, en: string) => (english ? en || es : es);
  const p = data.perfil;
  if (p) {
    t.hero.role = pick(p.titular, p.titularEn) || t.hero.role;
    t.hero.location = pick(p.ubicacion, p.ubicacionEn) || t.hero.location;
    t.hero.bio = pick(p.bio, p.bioEn) || t.hero.bio;
    t.about.text = pick(p.sobreMi, p.sobreMiEn) || t.about.text;
    const tags = english && p.sobreMiEtiquetasEn.length ? p.sobreMiEtiquetasEn : p.sobreMiEtiquetas;
    if (tags.length) t.about.tags = tags;
    t.contact.text = pick(p.contacto, p.contactoEn) || t.contact.text;
  }
  if (data.trayectoria.length) {
    t.journey.items = data.trayectoria.map((e) => ({
      kind: kinds[e.tipo],
      period: e.periodo,
      title: pick(e.titulo, e.tituloEn),
      description: pick(e.descripcion, e.descripcionEn),
      highlights: english && e.puntosEn.length ? e.puntosEn : e.puntos,
      ...(e.enlaces.length ? { links: e.enlaces.map((href) => ({ label: domainOf(href), href })) } : {}),
      ...(e.actual ? { current: true } : {}),
    }));
  }
  const hobbies = data.aficiones.filter((a) => a.imagen);
  if (hobbies.length) {
    t.hobbies.items = hobbies.map((a) => ({
      place: a.lugar,
      image: { src: a.imagen!.url, width: a.imagen!.ancho, height: a.imagen!.alto },
      alt: english ? a.altEn || a.imagen!.alt : a.imagen!.alt,
      text: pick(a.texto, a.textoEn),
      tags: english && a.etiquetasEn.length ? a.etiquetasEn : a.etiquetas,
    }));
  }
}

if (api) {
  apply(es, api, false);
  apply(en, api, true);
}

// ---------- Tecnologías ----------

/** Logo de una tecnología: su ruta (desde la raíz de la web) y si toma el color del texto */
export type StackItem = { name: string; logo: string; mono: boolean };
export type StackGroupContent = { id: string; title: string; featured: boolean; items: StackItem[] };

/** Logos de la API: nombre de archivo → SVG. Los publica src/pages/logos/[file].svg.ts */
export const logoFiles = new Map<string, string>();

function logoPath(svg: string) {
  // El nombre sale del contenido: si cambia el logo, cambia la dirección y no se queda el viejo en la caché
  const file = createHash('sha256').update(svg).digest('hex').slice(0, 16);
  logoFiles.set(file, svg);
  return `logos/${file}.svg`;
}

const stackFor = (locale: Locale): StackGroupContent[] =>
  api?.tecnologias?.length
    ? api.tecnologias.map((g) => ({
        id: g.id,
        title: locale === 'en' ? g.nombreEn || g.nombre : g.nombre,
        featured: g.destacado,
        items: g.tecnologias.map((x) => ({ name: x.nombre, logo: logoPath(x.logo), mono: x.logo.includes('currentColor') })),
      }))
    : stackLocal.map(({ group, items }) => ({
        id: group,
        title: (locale === 'en' ? en : es).stack.groups[group],
        featured: group === 'specialty',
        items: items.map((x) => ({ name: x.name, logo: `logos/${x.logo}`, mono: false })),
      }));

export const stack: Record<Locale, StackGroupContent[]> = { es: stackFor('es'), en: stackFor('en') };

// ---------- «En qué ando» y «Qué uso» (solo de la API: sin ella, las páginas enseñan su estado vacío) ----------

export type NowItem = { kind: (typeof nowKinds)[number]; text: string; href: string };
export type UsesItem = { category: (typeof usesCategories)[number]; name: string; description: string; href: string };
export const nowKinds = ['trabajando', 'aprendiendo', 'leyendo', 'escuchando', 'otros'] as const;
export const usesCategories = ['equipo', 'desarrollo', 'apps', 'servicios'] as const;

const nowFor = (english: boolean): NowItem[] =>
  (api?.ahora ?? []).map((a) => ({ kind: a.tipo, text: english ? a.textoEn || a.texto : a.texto, href: a.enlace }));
const usesFor = (english: boolean): UsesItem[] =>
  (api?.equipo ?? []).map((e) => ({ category: e.categoria, name: e.nombre, description: english ? e.descripcionEn || e.descripcion : e.descripcion, href: e.enlace }));

export const now: Record<Locale, NowItem[]> = { es: nowFor(false), en: nowFor(true) };
export const uses: Record<Locale, UsesItem[]> = { es: usesFor(false), en: usesFor(true) };
/** Fecha del último cambio de «En qué ando» (ISO), o null */
export const nowUpdated = api?.ahoraActualizado ?? null;

/** Rutas de cada página en los dos idiomas (sin la barra inicial; '' es el inicio) */
export const routes = {
  home: { es: '', en: '' },
  now: { es: 'ahora/', en: 'now/' },
  uses: { es: 'que-uso/', en: 'uses/' },
} satisfies Record<string, Record<Locale, string>>;

export const content: Record<Locale, Content> = { es, en };

/** Texto de la etiqueta "Actualidad" del timeline segun el idioma. */
export const currentLabel: Record<Locale, string> = { es: 'Actualidad', en: 'Present' };
