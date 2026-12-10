export const SITE_URL = 'https://neoweb.website';
export const SITE_NAME = 'NeoWeb';
export const SITE_PHONE = '+51942820836';
export const SITE_PHONE_DISPLAY = '+51 942 820 836';
export const SITE_EMAIL = 'contacto@neoweb.website';
export const SITE_LOGO = `${SITE_URL}/icon-512.png`;

/** Redes sociales reales usadas en el sitio */
export const SITE_SAME_AS = [
  'https://www.facebook.com/profile.php?id=61583086977279',
  'https://www.instagram.com/neoweb.agency/',
  'https://wa.me/51942820836'
] as const;

/**
 * Quién está detrás de NeoWeb. Se muestra en "Sobre mí" y en los datos estructurados.
 * `photo`: ruta en /public (ej. '/assets/nosotros/juan-diego.webp'). Vacío = muestra iniciales.
 */
export const SITE_OWNER = {
  name: 'Juan Diego Huamán Monzón',
  initials: 'JD',
  role: 'Desarrollador full-stack',
  study: 'Ingeniería de Software',
  university: 'Universidad Peruana de Ciencias Aplicadas (UPC)',
  universityShort: 'UPC',
  city: 'Lima, Perú',
  linkedin: 'https://www.linkedin.com/in/juandiegohuaman/',
  github: 'https://github.com/ConquestJD',
  photo: ''
} as const;

/**
 * hreflang: el sitio solo tiene versión en español.
 * Cuando existan otras lenguas, agregar aquí las URLs alternativas.
 */
export const SITE_HREFLANG: ReadonlyArray<{ lang: string; pathPrefix: string }> = [
  // Ejemplo futuro:
  // { lang: 'en', pathPrefix: '/en' },
];

export const SITE_SERVICES = [
  {
    slug: 'pagina-web',
    name: 'Desarrollo de Páginas Web',
    description: 'Una sola página para que te escriban, o un sitio de 5 páginas con menú. Hecho a medida, sin plantillas.'
  },
  {
    slug: 'rediseno-paginas-web',
    name: 'Rediseño de Páginas Web',
    description: 'Ya tienes web: cara nueva, otro camino para que te escriban, o la armo de nuevo y conservo tu dirección.'
  },
  {
    slug: 'digitalizacion-procesos',
    name: 'Software a Medida / Digitalización',
    description: 'Sistema interno: el equipo registra el día a día, ves ingresos y gastos, o ampliamos lo que falte (otra sede, módulo o programa).'
  }
] as const;

export const PORTFOLIO_PROJECTS: Record<string, string> = {
  liceum: 'LICEUM',
  omed: 'OMED',
  'omed-financial': 'Gestión Financiera OMED',
  'sml-web': 'Santa María Laura',
  'sml-portal': 'Portal SML',
  'hombre-universal': 'Hombre Universal',
  yachaytambo: 'Yachay Tambo'
};

export const ROUTE_LABELS: Record<string, string> = {
  'libro-de-reclamaciones': 'Libro de Reclamaciones',
  inicio: 'Inicio',
  servicios: 'Servicios',
  portafolio: 'Portafolio',
  nosotros: 'Sobre mí',
  contacto: 'Contacto',
  'politica-privacidad': 'Política de Privacidad',
  'terminos-condiciones': 'Términos y Condiciones'
};

/**
 * Datos legales que se muestran en Términos y en Privacidad.
 * `ruc`: si NeoWeb tiene RUC, ponerlo aquí y aparece solo en ambas páginas. Vacío = no se muestra.
 */
export const SITE_LEGAL = {
  holder: SITE_OWNER.name,
  tradeName: SITE_NAME,
  ruc: '',
  city: SITE_OWNER.city,
  updated: '10 de diciembre de 2026'
} as const;

/**
 * Medición de visitas con Umami (sin cookies, sin datos personales).
 * `websiteId`: el ID que da Umami al registrar el sitio. Vacío = no se carga nada.
 * Solo cuenta visitas en `domains`, así las pruebas en localhost no ensucian los números.
 */
export const SITE_ANALYTICS = {
  websiteId: '4131c625-8e36-4833-b1cd-680f921858a4',
  script: 'https://cloud.umami.is/script.js',
  domains: 'neoweb.website'
} as const;
