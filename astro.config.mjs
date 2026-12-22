import { defineConfig } from 'astro/config';

// Hobby photos come from dgonmej-api (src/lib/api.ts): Astro downloads and optimizes them at build time
const api = new URL(process.env.CONTENT_API && process.env.CONTENT_API !== 'off' ? process.env.CONTENT_API : 'https://dgonmej.com');

// Published at https://whoami.dgonmej.com (own server, at the domain root)
export default defineConfig({
  site: 'https://whoami.dgonmej.com',
  image: { remotePatterns: [{ protocol: api.protocol.replace(':', ''), hostname: api.hostname, ...(api.port ? { port: api.port } : {}), pathname: '/media/**' }] },
  // Without Astro's dev toolbar locally
  devToolbar: { enabled: false },
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: {
      // Spanish at / and English at /en/
      prefixDefaultLocale: false,
    },
  },
});
