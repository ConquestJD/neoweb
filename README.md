# NeoWeb · Studio website

🇬🇧 English · 🇪🇸 [Español](README.es.md)

Official website of **[NeoWeb](https://neoweb.website)**, a web development and digital marketing studio based in Lima, Peru. It presents the services, a portfolio of client projects with case studies, and contact channels.

🌐 **Live:** https://neoweb.website

## Features

- **Home page** with animated sections: value proposition, work process, why NeoWeb and testimonials.
- **Services** with a detail page per service (`/servicios/:slug`) and a pricing table.
- **Portfolio** with a project list and one case study per project (`/portafolio/:id`), linking to the public code where it exists.
- **About**, **Contact**, privacy policy, terms and conditions, and a 404 page.
- **Technical SEO:** per-route title and meta tags (`SeoService`), Open Graph, `llms.txt` and server-side rendering (SSR).
- **Performance:** lazy-loaded routes and WebP images.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Angular 20 (standalone components) + Angular SSR |
| Styles | TailwindCSS, Angular Material |
| Animations | GSAP |
| Server | Express (SSR) |
| Deployment | GitHub Actions → FTP to Hostinger |

## Project structure

```text
src/app/
├── core/seo/                 # SeoService: per-route titles and meta tags
├── features/                 # Pages: home, servicios, portafolio, nosotros, contacto…
└── shared/components/        # navbar, footer, card-project, card-service, pricing-table, testimonial…
public/assets/                # Home, services and portfolio images
scripts/                      # Build and deployment utilities
```

## Local development

Requirements: Node.js 20+ and npm.

```bash
npm install
npm start              # http://localhost:4200
npm run build          # production build with SSR
npm run serve:ssr      # serves the SSR build locally
```

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: it builds the project and uploads it to Hostinger over FTP. `public/.htaccess` handles SPA routes on Apache.

---

Built by [Juan Diego Huamán](https://www.linkedin.com/in/juandiegohuaman/) · NeoWeb
