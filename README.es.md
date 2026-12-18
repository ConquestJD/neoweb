# NeoWeb · Sitio web de la agencia

🇬🇧 [English](README.md) · 🇪🇸 Español

Sitio oficial de **[NeoWeb](https://neoweb.website)**, estudio de desarrollo web y marketing digital en Lima, Perú. Presenta los servicios, el portafolio de proyectos con casos de estudio y los canales de contacto.

🌐 **En vivo:** https://neoweb.website

## Funcionalidades

- **Inicio** con secciones animadas: propuesta de valor, proceso de trabajo, por qué NeoWeb y testimonios.
- **Servicios** con página de detalle por servicio (`/servicios/:slug`) y tabla de precios.
- **Portafolio** con listado de proyectos y caso de estudio por proyecto (`/portafolio/:id`), con enlace al código público cuando existe.
- **Nosotros**, **Contacto**, política de privacidad, términos y condiciones, y página 404.
- **SEO técnico:** título y metadatos por ruta (`SeoService`), Open Graph, `llms.txt` y renderizado del lado del servidor (SSR).
- **Rendimiento:** rutas con carga diferida (lazy loading) e imágenes en WebP.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Angular 20 (standalone components) + Angular SSR |
| Estilos | TailwindCSS, Angular Material |
| Animaciones | GSAP |
| Servidor | Express (SSR) |
| Despliegue | GitHub Actions → FTP a Hostinger |

## Estructura

```text
src/app/
├── core/seo/                 # SeoService: títulos y metadatos por ruta
├── features/                 # Páginas: home, servicios, portafolio, nosotros, contacto…
└── shared/components/        # navbar, footer, card-project, card-service, pricing-table, testimonial…
public/assets/                # Imágenes de inicio, servicios y portafolio
scripts/                      # Utilidades de build y despliegue
```

## Desarrollo local

Requisitos: Node.js 20+ y npm.

```bash
npm install
npm start              # http://localhost:4200
npm run build          # build de producción con SSR
npm run serve:ssr      # sirve el build SSR en local
```

## Despliegue

Cada push a `main` ejecuta `.github/workflows/deploy.yml`: compila el proyecto y lo sube por FTP a Hostinger. El archivo `public/.htaccess` resuelve las rutas de la SPA en Apache.

---

Desarrollado por [Juan Diego Huamán](https://www.linkedin.com/in/juandiegohuaman/) · NeoWeb
