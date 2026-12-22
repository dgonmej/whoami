/* Logos of the technologies that come from the API (DG-77), as the site's own files */
import type { APIRoute } from 'astro';
import { logoFiles } from '../../i18n/content';

export const getStaticPaths = () => [...logoFiles].map(([file, svg]) => ({ params: { file }, props: { svg } }));

export const GET: APIRoute = ({ props }) => new Response(props.svg as string, { headers: { 'content-type': 'image/svg+xml' } });
