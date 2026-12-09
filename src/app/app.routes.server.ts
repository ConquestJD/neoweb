import { RenderMode, ServerRoute } from '@angular/ssr';
import { PORTFOLIO_PROJECTS, SITE_SERVICES } from './core/seo/site.config';

/**
 * Cada página se genera como HTML real al compilar (prerender).
 * Así Google recibe el contenido, el título y el canonical de cada URL
 * sin depender de ejecutar JavaScript. Hostinger sirve esos archivos tal cual.
 */
const STATIC_PAGES = [
  '',
  'inicio',
  'portafolio',
  'nosotros',
  'contacto',
  'politica-privacidad',
  'terminos-condiciones',
  'libro-de-reclamaciones',
  '404'
];

export const serverRoutes: ServerRoute[] = [
  ...STATIC_PAGES.map((path): ServerRoute => ({ path, renderMode: RenderMode.Prerender })),
  {
    path: 'servicios/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => SITE_SERVICES.map((s) => ({ slug: s.slug }))
  },
  {
    path: 'portafolio/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => Object.keys(PORTFOLIO_PROJECTS).map((id) => ({ id }))
  },
  {
    // Rutas que no existen: la app muestra la 404 en el navegador
    path: '**',
    renderMode: RenderMode.Client
  }
];
