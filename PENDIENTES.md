# Pendientes NeoWeb

Revisión del 2026-11-28. Build OK (`npm ci` + `ng build` sin errores).

1. **Presupuesto de bundle excedido** — el bundle inicial pesa 547.7 kB, 47.7 kB por encima del límite de 500 kB (`angular.json`).
2. **SSR sin uso en producción** — Hostinger solo sirve el CSR estático (`index.csr.html` → `index.html`), el SEO se genera en el navegador y se prerenderizan 0 rutas. Evaluar el prerenderizado (`RenderMode.Prerender` en `src/app/app.routes.server.ts`).
3. **Blog deshabilitado** — `/blog` y `/blog/:slug` redirigen a `/404`, aunque los componentes existen (`features/blog`, `features/selected-blog`).
4. **Archivos sobrantes** — `features-styles-temp.css` (raíz) y `public/test-robots.txt` (se publica en producción).
5. **Casi sin tests** — solo existe `src/app/app.spec.ts`.
6. **README desactualizado** — menciona Spline 3D, un carrusel, etc.; el código actual usa GSAP.
