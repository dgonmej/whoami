/* Logos de las tecnologías que vienen de la API (DG-77), como archivos propios de la web */
import type { APIRoute } from 'astro';
import { logoFiles } from '../../i18n/content';

export const getStaticPaths = () => [...logoFiles].map(([file, svg]) => ({ params: { file }, props: { svg } }));

export const GET: APIRoute = ({ props }) => new Response(props.svg as string, { headers: { 'content-type': 'image/svg+xml' } });
