# whoami

Web personal. Astro estático con dgonmej-ui. Detalle en `README.md`.

- Local: `npm run dev` (:4321). Comprobar: `npm run check`, `npm run build`, `npm run test:e2e`.
- El contenido sale de dgonmej-api al compilar (`src/lib/api.ts`); `src/i18n/content.ts` es el respaldo y tiene los textos de la interfaz.
- Español en `/` e inglés en `/en/`: misma estructura en los dos.
- Despliegue: automático al fusionar en `main`.
