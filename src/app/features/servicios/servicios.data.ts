export interface ServicioItem {
  icon: string;
  title: string;
  description: string;
}

export interface ServicioPlan {
  name: string;
  price: string;
  period?: string;
  icon: string;
  color: string;
  featured?: boolean;
  tagline?: string;
  benefit?: string;
  features: string[];
  note?: string;
}

export interface ServicioPlanComparisonRow {
  label: string;
  start: string | boolean;
  pro: string | boolean;
  premium: string | boolean;
}

export interface ServicioPlanComparisonHeaders {
  start: string;
  pro: string;
  premium: string;
}

export interface ServicioStep {
  step: string;
  title: string;
  description: string;
  icon: string;
}

export interface ServicioSectionCopy {
  badgeIcon?: string;
  badgeText: string;
  titleLine1: string;
  titleHighlight: string;
  subtitle: string;
}

export interface ServicioConfig {
  slug: string;
  heroImage: string;
  pageTitle: string;
  /** Meta description SEO (~150–160 caracteres) */
  metaDescription: string;
  hero: {
    badgeIcon: string;
    badgeText: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
  };
  plansSubtitle: string;
  includesSection: ServicioSectionCopy;
  includes: ServicioItem[];
  showBenefitsSection: boolean;
  benefits?: ServicioItem[];
  processSection: Omit<ServicioSectionCopy, 'badgeIcon' | 'badgeText'>;
  fullcodeSection: Omit<ServicioSectionCopy, 'badgeIcon'>;
  ctaSection: {
    theme: 'dark' | 'light';
    titleLine1: string;
    titleHighlight: string;
    description: string;
  };
  features: ServicioItem[];
  methodology: ServicioStep[];
  fullCodeBenefits: ServicioItem[];
  plans: ServicioPlan[];
  plansHighlights?: string[];
  plansHighlightsTitle?: string;
  plansBenefits?: string[];
  plansBenefitsTitle?: string;
  plansGuarantee?: string;
  plansGuaranteeLabel?: string;
  plansComparison?: ServicioPlanComparisonRow[];
  plansComparisonHeaders?: ServicioPlanComparisonHeaders;
  plansComparisonIntro?: string;
}

export const SERVICIOS: Record<string, ServicioConfig> = {
  "pagina-web": {
    "slug": "pagina-web",
    "heroImage": "/assets/services/pagina web.webp",
    "pageTitle": "Páginas Web en Perú | Una página o un sitio con menú | NeoWeb",
    "metaDescription": "Elige lo que recibes: una sola página para que te escriban, un sitio de 5 páginas, o un sitio con página por servicio. Hecho a medida. Cotiza con NeoWeb.",
    "hero": {
      "badgeIcon": "web",
      "badgeText": "Desarrollo web · Perú",
      "titleLine1": "Páginas web",
      "titleHighlight": "fáciles de elegir",
      "description": "Dime qué necesita tu cliente al entrar. ¿Solo escribirte? ¿Conocer la empresa? ¿Ver un servicio en concreto? Cada plan entrega una cosa distinta, hecha a medida, sin plantillas."
    },
    "plansSubtitle": "Landing: una página. Sitio: cinco páginas con menú. Sitio Pro: eso más páginas sueltas para tus servicios. En los tres van el dominio, el hosting y el candado SSL por 1 año.",
    "includesSection": {
      "badgeIcon": "check_circle",
      "badgeText": "Qué recibes",
      "titleLine1": "Así se",
      "titleHighlight": "entiende",
      "subtitle": "Mira qué llega a tu negocio con cada plan. No es la misma web “un poco más grande”."
    },
    "includes": [
      {
        "icon": "web_asset",
        "title": "Landing: una página",
        "description": "Todo está en una sola pantalla al bajar: qué ofreces, por qué tú, y un botón para escribirte. Sirve para un anuncio o para pasar el link por WhatsApp."
      },
      {
        "icon": "menu",
        "title": "Sitio: 5 páginas",
        "description": "Arriba hay un menú: Inicio, Nosotros, Servicios, Preguntas y Contacto. Sirve para que te conozcan, no solo para un anuncio."
      },
      {
        "icon": "layers",
        "title": "Sitio Pro: páginas por servicio",
        "description": "Lo mismo que el Sitio, y además hasta 4 páginas extra (por ejemplo “Ortodoncia”, “El equipo” o “Nuestra sede”). Ves cuánta gente entra."
      },
      {
        "icon": "handyman",
        "title": "En los tres planes",
        "description": "Diseño hecho para ti, se ve bien en el celular, botón para escribirte, dominio, hosting y SSL por 1 año."
      }
    ],
    "showBenefitsSection": true,
    "benefits": [
      {
        "icon": "handyman",
        "title": "Sin plantillas",
        "description": "Cada proyecto se hace a medida. No uso Wix, WordPress ni temas genéricos."
      },
      {
        "icon": "devices",
        "title": "Se ve bien en el celular",
        "description": "Diseño adaptado a móvil, tablet y computadora."
      },
      {
        "icon": "chat",
        "title": "WhatsApp y contacto",
        "description": "El visitante puede escribirte sin adivinar cómo."
      },
      {
        "icon": "https",
        "title": "Dominio y hosting por 1 año",
        "description": "El nombre (ej. tunegocio.pe), el lugar donde se guarda la web y el candado SSL van incluidos el primer año. Después renuevas a S/ 450 al año o te la llevas a otro lado."
      },
      {
        "icon": "search",
        "title": "Google puede encontrarla",
        "description": "La web queda preparada para aparecer cuando alguien busca tu negocio. No significa salir en el puesto número 1."
      },
      {
        "icon": "support_agent",
        "title": "Soporte al lanzar",
        "description": "Acompañamiento para publicar y corregir ajustes menores después de la entrega."
      }
    ],
    "processSection": {
      "titleLine1": "Método de",
      "titleHighlight": "trabajo",
      "subtitle": "Primero cerramos qué entra. Después diseño, armado, pruebas y la subimos."
    },
    "fullcodeSection": {
      "badgeText": "Full Code",
      "titleLine1": "Código propio y",
      "titleHighlight": "optimizado",
      "subtitle": "Hecha a medida, sin plantillas, para que cargue rápido y se pueda ampliar después."
    },
    "ctaSection": {
      "theme": "dark",
      "titleLine1": "¿Una página o",
      "titleHighlight": "un sitio?",
      "description": "Si solo quieres que te escriban, Landing. Si quieren conocerte, Sitio. Si cada servicio merece su propia página, Sitio Pro."
    },
    "features": [
      {
        "icon": "handyman",
        "title": "Sin plantillas",
        "description": "Cada proyecto se hace a medida. No uso Wix, WordPress ni temas genéricos."
      },
      {
        "icon": "devices",
        "title": "Se ve bien en el celular",
        "description": "Diseño adaptado a móvil, tablet y computadora."
      },
      {
        "icon": "chat",
        "title": "WhatsApp y contacto",
        "description": "El visitante puede escribirte sin adivinar cómo."
      },
      {
        "icon": "https",
        "title": "Dominio y hosting por 1 año",
        "description": "El nombre (ej. tunegocio.pe), el lugar donde se guarda la web y el candado SSL van incluidos el primer año. Después renuevas a S/ 450 al año o te la llevas a otro lado."
      },
      {
        "icon": "search",
        "title": "Google puede encontrarla",
        "description": "La web queda preparada para aparecer cuando alguien busca tu negocio. No significa salir en el puesto número 1."
      },
      {
        "icon": "support_agent",
        "title": "Soporte al lanzar",
        "description": "Acompañamiento para publicar y corregir ajustes menores después de la entrega."
      }
    ],
    "methodology": [
      {
        "step": "01",
        "title": "Hablamos y cerramos qué entra",
        "description": "Antes de diseñar, queda claro si recibes una página, cinco páginas o páginas extra. Así no hay sorpresas a mitad de camino.",
        "icon": "assessment"
      },
      {
        "step": "02",
        "title": "Diseño",
        "description": "Te muestro cómo se va a ver: una página larga, o un sitio con menú, según el plan.",
        "icon": "palette"
      },
      {
        "step": "03",
        "title": "Armado",
        "description": "Lo construyo a la medida de tu negocio, tal como lo aprobaste. No uso plantillas de Wix ni WordPress.",
        "icon": "handyman"
      },
      {
        "step": "04",
        "title": "Revisión",
        "description": "Probamos en el celular, el botón de WhatsApp y que todo cargue bien, antes de publicarla.",
        "icon": "speed"
      },
      {
        "step": "05",
        "title": "Al aire",
        "description": "La subo con tu nombre de web. Queda lista para compartir el link o para que te busquen.",
        "icon": "launch"
      }
    ],
    "fullCodeBenefits": [
      {
        "icon": "flag",
        "title": "Sabes qué estás comprando",
        "description": "Landing, Sitio y Sitio Pro no son “más de lo mismo”. Cada uno te entrega un tipo de web distinto."
      },
      {
        "icon": "handyman",
        "title": "Hecha para ti, no con un molde",
        "description": "Se programa a medida. Se ve y funciona distinto a una web armada con plantilla."
      },
      {
        "icon": "view_agenda",
        "title": "Páginas de verdad",
        "description": "En el Sitio, Inicio y Nosotros son páginas distintas, con el menú arriba. En la Landing todo está en una sola página al bajar."
      },
      {
        "icon": "https",
        "title": "Dominio y hosting por 1 año",
        "description": "El .pe o .com, el alojamiento y el SSL van en el precio el primer año. Luego renuevas a S/ 450 al año o te la llevas."
      },
      {
        "icon": "tune",
        "title": "Se puede ampliar después",
        "description": "Puedes empezar con Landing y más adelante pasar a Sitio. Un panel para que tú edites textos se cotiza aparte."
      },
      {
        "icon": "support_agent",
        "title": "Hablas con quien la hace",
        "description": "Sin pasar por una cuenta de agencia ni cambiar de persona a mitad del proyecto."
      }
    ],

    "plans": [
      {
        "name": "LANDING",
        "price": "S/ 900",
        "icon": "star",
        "color": "from-blue-500 to-cyan-500",
        "tagline": "Recibes una sola página web. Quien abre el link baja y te escribe. No hay menú con más páginas.",
        "benefit": "Ideal para un anuncio, un lanzamiento o para pasar el link por WhatsApp.",
        "features": [
          "Una página: todo se ve al bajar, como un folleto digital",
          "Portada con tu oferta y un botón para contactarte",
          "Por qué elegirte, preguntas frecuentes y datos de contacto",
          "Se ve bien en el celular",
          "Botón de WhatsApp o formulario para que te escriban",
          "Tu dominio (ej. tunegocio.pe), hosting y SSL por 1 año",
          "Lista para aparecer en Google (SEO básico)",
          "Lista en aproximadamente 1 semana"
        ],
        "note": "No incluye páginas aparte de Nosotros o Servicios. Si la gente necesita recorrer tu empresa, elige Sitio."
      },
      {
        "name": "SITIO",
        "price": "S/ 1,800",
        "icon": "rocket_launch",
        "color": "from-gray-700 to-gray-900",
        "featured": true,
        "tagline": "Recibes un sitio con 5 páginas y un menú arriba para pasar de una a otra.",
        "benefit": "Quien llega entiende quién eres, qué ofreces y cómo escribirte.",
        "features": [
          "Página Inicio: lo esencial de tu negocio (aquí también va por qué elegirte)",
          "Página Nosotros: tu historia o tu equipo",
          "Página Servicios: todo lo que ofreces en una sola lista",
          "Página de preguntas frecuentes",
          "Página Contacto: formulario y WhatsApp",
          "Se ve bien en el celular",
          "Dominio, hosting y SSL por 1 año",
          "3 correos con tu dominio (ej. ventas@tunegocio.pe)",
          "Tu ficha en Google Maps y SEO básico",
          "Lista en 1 a 2 semanas"
        ],
        "note": "Tus servicios están juntos en una página. Si “Ortodoncia” o “Delivery” necesitan su propia página, elige Sitio Pro."
      },
      {
        "name": "SITIO PRO",
        "price": "S/ 2,800",
        "icon": "diamond",
        "color": "from-orange-500 to-red-500",
        "tagline": "Recibes el Sitio y hasta 4 páginas extra que tú eliges, por ejemplo un servicio, el equipo o una sede.",
        "benefit": "La persona puede abrir una página concreta (“Limpieza”, “Cusco”) en vez de una lista larga.",
        "features": [
          "Las 5 páginas del Sitio",
          "Hasta 4 páginas extra a tu elección (un servicio, equipo, sede, casos o cómo trabajas)",
          "Ves cuánta gente entra a tu web y desde dónde",
          "Cada página extra queda pensada para que te encuentren al buscar ese servicio",
          "Enlaces a tu Facebook o Instagram",
          "Dominio, hosting y SSL por 1 año",
          "5 correos con tu dominio",
          "Lista en 2 a 3 semanas"
        ],
        "note": "Tú no editas la web solo: cada cambio me lo pides. Un panel para publicar tú, o conectar el formulario a otra herramienta, se cotiza aparte."
      }
    ],
    "plansHighlightsTitle": "En los tres planes va incluido",
    "plansHighlights": [
      "Diseño hecho para tu negocio, no con plantilla",
      "Se ve bien en el celular",
      "Botón para escribirte (WhatsApp o formulario)",
      "Dominio, hosting y candado SSL por 1 año",
      "Lista para aparecer en Google (SEO básico)",
      "Pagas en 2 partes: 50% al empezar y 50% antes de publicar"
    ],
    "plansBenefitsTitle": "Esto no entra en el precio (se cotiza)",
    "plansBenefits": [
      "Un panel para que tú cambies textos o fotos sin pedirme un cambio",
      "Que el formulario llegue a tu sistema de clientes u otra herramienta",
      "Otra página tipo anuncio si ya tienes un Sitio conmigo"
    ],
    "plansGuaranteeLabel": "Después de publicarla",
    "plansGuarantee": "Los primeros 60 días te ayudo a corregir fallas y detalles chicos que entren en el plan, sin costo extra. Desde el segundo año, el mantenimiento anual cuesta S/ 450 e incluye dominio, hosting, copias de seguridad y corrección de fallas.",
    "plansComparisonHeaders": {
      "start": "Landing",
      "pro": "Sitio",
      "premium": "Sitio Pro"
    },
    "plansComparisonIntro": "Lee la primera fila: ahí está lo que te llevas a casa. El resto son detalles.",
    "plansComparison": [
      {
        "label": "Qué te entrego",
        "start": "1 página (bajas y listo)",
        "pro": "5 páginas con menú",
        "premium": "Esas 5 + hasta 4 más"
      },
      {
        "label": "Para qué sirve",
        "start": "Que te escriban",
        "pro": "Que te conozcan",
        "premium": "Que elijan un servicio"
      },
      {
        "label": "Dominio, hosting y SSL",
        "start": "1 año incluido",
        "pro": "1 año incluido",
        "premium": "1 año incluido"
      },
      {
        "label": "Correos con tu dominio",
        "start": false,
        "pro": "3 correos",
        "premium": "5 correos"
      },
      {
        "label": "Aparecer en Google",
        "start": "SEO básico",
        "pro": "SEO básico + Google Maps",
        "premium": "SEO por página + Google Maps"
      },
      {
        "label": "¿Hay menú para cambiar de página?",
        "start": "No",
        "pro": "Sí",
        "premium": "Sí"
      },
      {
        "label": "¿Un servicio puede tener su propia página?",
        "start": "No",
        "pro": "No (van en una lista)",
        "premium": "Sí, hasta 4"
      },
      {
        "label": "¿Ves cuánta gente entra?",
        "start": false,
        "pro": false,
        "premium": true
      },
      {
        "label": "¿Sirve para un anuncio?",
        "start": "Sí, es su uso principal",
        "pro": "Puede, pero no es el foco",
        "premium": "Puede, pero no es el foco"
      },
      {
        "label": "¿Tú editas la web solo?",
        "start": "No",
        "pro": "No",
        "premium": "No (se cotiza aparte)"
      },
      {
        "label": "Cuándo está lista",
        "start": "Unos 7 días",
        "pro": "1 a 2 semanas",
        "premium": "2 a 3 semanas"
      }
    ]
  },
  "rediseno-paginas-web": {
    "slug": "rediseno-paginas-web",
    "heroImage": "/assets/services/rediseño.webp",
    "pageTitle": "Rediseño Web en Perú | Cara nueva, otro camino o de nuevo | NeoWeb",
    "metaDescription": "Ya tienes web: la hago verse nueva, cambio el camino para que te escriban, o la armo de nuevo y muevo lo que sirve. Cotiza con NeoWeb.",
    "hero": {
      "badgeIcon": "refresh",
      "badgeText": "Rediseño web · Perú",
      "titleLine1": "Rediseño",
      "titleHighlight": "fácil de elegir",
      "description": "Tres trabajos. Actualiza: misma web, cara nueva. Evoluciona: además cambio qué ven primero para que te escriban. Transforma: la armo de nuevo y conservo tu dirección. Si no tienes web, eso es Páginas web."
    },
    "plansSubtitle": "Actualiza es si te da vergüenza mandar el link. Evoluciona es si se ve, pero nadie llama. Transforma es si la web actual ya no se puede tocar. En todos van el hosting y el SSL por 1 año.",
    "includesSection": {
      "badgeIcon": "check_circle",
      "badgeText": "Qué recibes",
      "titleLine1": "Así se",
      "titleHighlight": "entiende",
      "subtitle": "No es “más rediseño”. Cada plan hace una cosa distinta con la web que ya tienes."
    },
    "includes": [
      {
        "icon": "palette",
        "title": "Actualiza: cara nueva",
        "description": "Conservas tus páginas y textos. Cambio cómo se ve: colores, fotos y que se lea bien en el celular. Para cuando te da vergüenza mandar el link."
      },
      {
        "icon": "alt_route",
        "title": "Evoluciona: otro camino",
        "description": "Lo de Actualiza, y además cambio qué ven primero y el botón para escribirte. Para cuando se ve más o menos, pero nadie llama."
      },
      {
        "icon": "restart_alt",
        "title": "Transforma: hecha de nuevo",
        "description": "La hago de nuevo y paso textos y fotos. Conservo tu dirección (tunegocio.pe). Para web lenta, insegura o hecha en plantilla que ya no se deja tocar."
      },
      {
        "icon": "language",
        "title": "En los tres planes",
        "description": "Este servicio es si ya tienes un sitio. Se ve en el celular. Conservas tu dirección si la tienes. Hosting y SSL por 1 año."
      }
    ],
    "showBenefitsSection": false,
    "processSection": {
      "titleLine1": "Cómo",
      "titleHighlight": "trabajo",
      "subtitle": "Primero vemos qué se puede salvar de tu web. Después el plan, el diseño y la publicación."
    },
    "fullcodeSection": {
      "badgeText": "A medida",
      "titleLine1": "Según",
      "titleHighlight": "el plan",
      "subtitle": "No siempre la hago de nuevo. A veces solo cambio la cara. Otras, el recorrido. Otras, el código."
    },
    "ctaSection": {
      "theme": "dark",
      "titleLine1": "¿Qué necesita",
      "titleHighlight": "tu web?",
      "description": "Si te da vergüenza cómo se ve, Actualiza. Si no te escriben, Evoluciona. Si ya no da para más, Transforma. Si no tienes web, Páginas web."
    },
    "features": [
      {
        "icon": "palette",
        "title": "Actualiza: cara nueva",
        "description": "Conservas tus páginas y textos. Cambio cómo se ve: colores, fotos y que se lea bien en el celular. Para cuando te da vergüenza mandar el link."
      },
      {
        "icon": "alt_route",
        "title": "Evoluciona: otro camino",
        "description": "Lo de Actualiza, y además cambio qué ven primero y el botón para escribirte. Para cuando se ve más o menos, pero nadie llama."
      },
      {
        "icon": "restart_alt",
        "title": "Transforma: hecha de nuevo",
        "description": "La hago de nuevo y paso textos y fotos. Conservo tu dirección (tunegocio.pe). Para web lenta, insegura o hecha en plantilla que ya no se deja tocar."
      },
      {
        "icon": "language",
        "title": "En los tres planes",
        "description": "Este servicio es si ya tienes un sitio. Se ve en el celular. Conservas tu dirección si la tienes. Hosting y SSL por 1 año."
      }
    ],
    "methodology": [
      {
        "step": "01",
        "title": "Cómo está tu web",
        "description": "¿Solo se ve vieja? ¿Nadie te escribe? ¿Ya no se puede tocar? Con eso sale el plan. Si no tienes web, el servicio es Páginas web.",
        "icon": "assessment"
      },
      {
        "step": "02",
        "title": "Te muestro",
        "description": "Ves cómo va a quedar: misma estructura con otra cara, otro recorrido, o hecha de nuevo.",
        "icon": "palette"
      },
      {
        "step": "03",
        "title": "El trabajo",
        "description": "Según el plan: actualizo lo que hay, cambio el recorrido, o la hago de nuevo y paso tu contenido.",
        "icon": "handyman"
      },
      {
        "step": "04",
        "title": "Tu dirección se queda",
        "description": "Si ya tienes tunegocio.pe, se conserva. No partes de cero en Google por cambiar de look.",
        "icon": "language"
      },
      {
        "step": "05",
        "title": "Al aire",
        "description": "La publico y te muestro cómo quedó. Los cambios de textos después me los pides; un panel para editar tú se cotiza aparte.",
        "icon": "launch"
      }
    ],
    "fullCodeBenefits": [
      {
        "icon": "flag",
        "title": "Sabes qué estás comprando",
        "description": "Actualiza, Evoluciona y Transforma no son “más rediseño”. Cada uno hace un trabajo distinto con la web que ya tienes."
      },
      {
        "icon": "palette",
        "title": "No siempre la hago de nuevo",
        "description": "Si solo se ve vieja, cambio la cara. Si nadie escribe, cambio el camino. Si ya no se puede tocar, sí la armo de cero."
      },
      {
        "icon": "language",
        "title": "Conservas tu dirección",
        "description": "Si ya tienes tunegocio.pe, se queda. El rediseño no es “cambiar de nombre y empezar de cero”."
      },
      {
        "icon": "devices",
        "title": "Se ve bien en el celular",
        "description": "En los tres planes queda legible en el teléfono. No es un extra del plan más caro."
      },
      {
        "icon": "tune",
        "title": "Se puede ampliar después",
        "description": "Puedes empezar en Actualiza. Si más adelante nadie escribe, pasamos a Evoluciona. Si el código no da, Transforma."
      },
      {
        "icon": "support_agent",
        "title": "Hablas con quien la hace",
        "description": "Sin pasar por una secretaria de agencia ni cambiar de persona a mitad del proyecto."
      }
    ],
    "plans": [
      {
        "name": "ACTUALIZA",
        "price": "S/ 900",
        "icon": "star",
        "color": "from-gray-600 to-gray-800",
        "tagline": "Recibes la misma web con cara nueva: colores, fotos y que se lea en el celular. Conservas páginas y textos.",
        "benefit": "Para cuando te da vergüenza mandar el link, pero el contenido está bien.",
        "features": [
          "Tus páginas se quedan; cambio cómo se ven",
          "Colores, tipografía y fotos alineadas a tu negocio",
          "Se ve bien en el celular",
          "Conservas tu dirección si ya la tienes (tunegocio.pe)",
          "Hosting y SSL por 1 año",
          "Lista en aproximadamente 1 semana"
        ],
        "note": "Si nadie te escribe, o las páginas están mal armadas, el plan es Evoluciona. Si está en Wix o WordPress y ya no se deja tocar, Transforma."
      },
      {
        "name": "EVOLUCIONA",
        "price": "S/ 1,500",
        "icon": "rocket_launch",
        "color": "from-gray-700 to-gray-900",
        "featured": true,
        "tagline": "Recibes la cara nueva y un recorrido distinto: qué ven primero y un botón claro para escribirte.",
        "benefit": "Para cuando se ve más o menos, pero nadie llama.",
        "features": [
          "Todo lo de Actualiza",
          "Cambio el orden: qué ven primero y cómo te piden información",
          "Botón de WhatsApp o formulario a la vista",
          "Servicios y textos más claros, sin páginas de más",
          "Se ve bien en el celular",
          "Hosting y SSL por 1 año",
          "Lista en 1 a 2 semanas"
        ],
        "note": "Si el código o la plantilla no se puede salvar, el plan es Transforma. Si no tienes web todavía, elige Páginas web."
      },
      {
        "name": "TRANSFORMA",
        "price": "S/ 2,500",
        "icon": "diamond",
        "color": "from-orange-500 to-red-500",
        "tagline": "Recibes la web hecha de nuevo. Paso textos y fotos. Conservo tu dirección para que no arranques de cero.",
        "benefit": "Para web lenta, insegura o hecha en plantilla que ya no se deja tocar.",
        "features": [
          "Todo lo de Evoluciona",
          "La hago de nuevo, a medida, sin plantilla",
          "Paso los textos y fotos que sirven",
          "Conservas tunegocio.pe (o el nombre que ya usas)",
          "Ves cuánta gente entra a tu web",
          "Hosting y SSL por 1 año",
          "Lista en 2 a 3 semanas"
        ],
        "note": "Este plan es porque ya tienes sitio. Si partes de cero, elige Páginas web (Landing, Sitio o Sitio Pro)."
      }
    ],
    "plansHighlightsTitle": "En los tres planes va incluido",
    "plansHighlights": [
      "Este servicio es si ya tienes un sitio",
      "Se ve bien en el celular",
      "Conservas tu dirección si ya la tienes",
      "Hosting y SSL por 1 año",
      "No pierdes lo que ya tienes en Google (Evoluciona y Transforma)",
      "Pagas en 2 partes: 50% al empezar y 50% antes de publicar"
    ],
    "plansBenefitsTitle": "Esto se cotiza aparte",
    "plansBenefits": [
      "Un panel para que tú cambies textos o fotos sin pedirme un cambio",
      "Páginas que tu sitio actual no tenía",
      "Si no tienes web: eso es el servicio Páginas web, no rediseño"
    ],
    "plansGuaranteeLabel": "Después de publicarla",
    "plansGuarantee": "Los primeros 60 días te ayudo a corregir fallas y detalles chicos que entren en el plan, sin costo extra. Desde el segundo año, el mantenimiento anual cuesta S/ 450 e incluye dominio, hosting, copias de seguridad y corrección de fallas.",
    "plansComparisonHeaders": {
      "start": "Actualiza",
      "pro": "Evoluciona",
      "premium": "Transforma"
    },
    "plansComparisonIntro": "Lee la primera fila: ahí está el trabajo. Si no tienes web, este servicio no aplica.",
    "plansComparison": [
      {
        "label": "Para qué sirve",
        "start": "Verse profesional",
        "pro": "Que te escriban",
        "premium": "La actual ya no sirve"
      },
      {
        "label": "Qué te entrego",
        "start": "Misma web, cara nueva",
        "pro": "Cara nueva + otro camino",
        "premium": "Hecha de nuevo + tu contenido"
      },
      {
        "label": "¿Se conservan tus páginas?",
        "start": "Sí, las mismas",
        "pro": "Sí, las reordeno",
        "premium": "Las que sirvan"
      },
      {
        "label": "¿Cambio qué ven primero?",
        "start": "No",
        "pro": "Sí",
        "premium": "Sí"
      },
      {
        "label": "¿La armo de nuevo?",
        "start": "No",
        "pro": "No",
        "premium": "Sí"
      },
      {
        "label": "¿Paso textos y fotos a código nuevo?",
        "start": "No hace falta",
        "pro": "No hace falta",
        "premium": "Sí"
      },
      {
        "label": "Hosting y SSL",
        "start": "1 año incluido",
        "pro": "1 año incluido",
        "premium": "1 año incluido"
      },
      {
        "label": "¿Sigues apareciendo en Google?",
        "start": "Sí, no cambian tus páginas",
        "pro": "Sí, con redirecciones",
        "premium": "Sí, con redirecciones"
      },
      {
        "label": "Correos con tu dominio",
        "start": false,
        "pro": "3 correos",
        "premium": "5 correos"
      },
      {
        "label": "¿Ves cuánta gente entra?",
        "start": false,
        "pro": false,
        "premium": true
      },
      {
        "label": "Si no tienes web",
        "start": "No es este servicio",
        "pro": "No es este servicio",
        "premium": "No es este servicio"
      },
      {
        "label": "Precio",
        "start": "S/ 900",
        "pro": "S/ 1,500",
        "premium": "S/ 2,500"
      }
    ]
  },
  "digitalizacion-procesos": {
    "slug": "digitalizacion-procesos",
    "heroImage": "/assets/services/software a medida.webp",
    "pageTitle": "Software a Medida en Perú | El día a día, las finanzas o se cotiza | NeoWeb",
    "metaDescription": "Sistema interno para tu empresa: el equipo registra el día a día, ves ingresos y gastos, o ampliamos lo que falte. Cotiza con NeoWeb.",
    "hero": {
      "badgeIcon": "settings",
      "badgeText": "Software a medida · Perú",
      "titleLine1": "El mismo sistema,",
      "titleHighlight": "en tres fases",
      "description": "No es una web. Es el sistema con el que tu equipo trabaja. Diario: registran el día a día y lo consultan. Control: eso, y ves ingresos y gastos. Amplía: otra sede, otro módulo u otro programa, se cotiza."
    },
    "plansSubtitle": "Diario es el trabajo de cada día. Control suma ingresos y gastos. Amplía es una extra cotizada. En los tres el equipo entra con usuario. Todo empieza con un diagnóstico de S/ 600 que se descuenta si contratas.",
    "includesSection": {
      "badgeIcon": "check_circle",
      "badgeText": "Qué recibes",
      "titleLine1": "Así se",
      "titleHighlight": "entiende",
      "subtitle": "Tres fases del mismo sistema. No es “más pantallas”: es qué parte de la empresa ya corre adentro."
    },
    "includes": [
      {
        "icon": "event_note",
        "title": "Diario: el día a día",
        "description": "Tu equipo entra, registra lo que hacen todos los días y lo puede buscar después. Un reporte de ese trabajo. El sistema ya se usa, no es un formulario suelto."
      },
      {
        "icon": "payments",
        "title": "Control: el día a día y las finanzas",
        "description": "Lo de Diario, y además ingresos, gastos y un reporte que tú abres para ver cómo va el dinero."
      },
      {
        "icon": "tune",
        "title": "Amplía: lo que falte",
        "description": "Lo de Control, más una extra que eliges al cotizar: otra sede, otro módulo, o que los datos se copien a un programa que ya usas."
      },
      {
        "icon": "groups",
        "title": "En las tres fases",
        "description": "Sistema interno, hecho para tu negocio. El equipo entra con usuario. Te enseño a usarlo. No es una página pública ni una tienda."
      }
    ],
    "showBenefitsSection": false,
    "processSection": {
      "titleLine1": "Cómo",
      "titleHighlight": "trabajo",
      "subtitle": "Primero vemos qué registran hoy en Excel o en cuadernos. Después el sistema, las pruebas y te lo dejo andando."
    },
    "fullcodeSection": {
      "badgeText": "A medida",
      "titleLine1": "Hecho",
      "titleHighlight": "para tu operación",
      "subtitle": "Entra lo de la fase que contratas. No “cualquier sistema del mercado”."
    },
    "ctaSection": {
      "theme": "dark",
      "titleLine1": "¿En qué fase",
      "titleHighlight": "empiezas?",
      "description": "¿Que el equipo deje el Excel? Diario. ¿También ver ingresos y gastos? Control. ¿Otra sede, otro módulo u otro programa? Amplía, te armo el precio. Si es web o tienda, esos son otros servicios."
    },
    "features": [
      {
        "icon": "event_note",
        "title": "Diario: el día a día",
        "description": "Tu equipo entra, registra lo que hacen todos los días y lo puede buscar después. Un reporte de ese trabajo. El sistema ya se usa, no es un formulario suelto."
      },
      {
        "icon": "payments",
        "title": "Control: el día a día y las finanzas",
        "description": "Lo de Diario, y además ingresos, gastos y un reporte que tú abres para ver cómo va el dinero."
      },
      {
        "icon": "tune",
        "title": "Amplía: lo que falte",
        "description": "Lo de Control, más una extra que eliges al cotizar: otra sede, otro módulo, o que los datos se copien a un programa que ya usas."
      },
      {
        "icon": "groups",
        "title": "En las tres fases",
        "description": "Sistema interno, hecho para tu negocio. El equipo entra con usuario. Te enseño a usarlo. No es una página pública ni una tienda."
      }
    ],
    "methodology": [
      {
        "step": "01",
        "title": "Diagnóstico (S/ 600)",
        "description": "Reviso qué está hoy en Excel, cuadernos o WhatsApp y te entrego por escrito qué fase te toca, cuánto cuesta y en cuánto tiempo. Se descuenta si contratas el sistema.",
        "icon": "assessment"
      },
      {
        "step": "02",
        "title": "Te muestro",
        "description": "Ves cómo va a quedar: el registro del día, la consulta y, si el plan lo incluye, ingresos y gastos.",
        "icon": "design_services"
      },
      {
        "step": "03",
        "title": "Armado",
        "description": "Construyo el sistema a medida, con lo de la fase que contrataste. Sin un programa genérico de internet.",
        "icon": "handyman"
      },
      {
        "step": "04",
        "title": "Pruebas con tu equipo",
        "description": "Registro datos de prueba y reviso que se pueda buscar y que el reporte salga bien.",
        "icon": "bug_report"
      },
      {
        "step": "05",
        "title": "Lo dejan andando",
        "description": "Te lo dejo en el aire y te enseño a usarlo. Los cambios de después me los pides; un módulo extra se cotiza en Amplía.",
        "icon": "launch"
      }
    ],
    "fullCodeBenefits": [
      {
        "icon": "flag",
        "title": "Sabes qué estás comprando",
        "description": "Diario, Control y Amplía no son “más software”. Son el mismo sistema, en tres momentos."
      },
      {
        "icon": "event_note",
        "title": "El primero ya es un sistema",
        "description": "Diario no es un formulario. Tu equipo ya trabaja ahí: registra, busca y ve un reporte."
      },
      {
        "icon": "payments",
        "title": "Ingresos y gastos, cuando los pides",
        "description": "Ingresos y gastos no se inventan en Diario. Están en Control, para que el precio coincida con lo que ves."
      },
      {
        "icon": "tune",
        "title": "Se puede ampliar después",
        "description": "Puedes empezar en Diario. Ingresos y gastos van en Control. Otra sede, otro módulo u otro programa, en Amplía."
      },
      {
        "icon": "storefront",
        "title": "No es una web",
        "description": "Si tus clientes tienen que verte en internet, es Páginas web. Esto es para adentro de la empresa."
      },
      {
        "icon": "support_agent",
        "title": "Hablas con quien lo hace",
        "description": "Sin pasar por una secretaria de agencia ni cambiar de persona a mitad del proyecto."
      }
    ],
    "plans": [
      {
        "name": "DIARIO",
        "price": "S/ 6,000",
        "icon": "star",
        "color": "from-gray-600 to-gray-800",
        "tagline": "Recibes el sistema del día a día: tu equipo entra, registra el trabajo y lo puede consultar después.",
        "benefit": "Para dejar el Excel o el cuaderno en lo que hacen todos los días. No incluye ingresos ni gastos.",
        "features": [
          "El equipo entra con usuario",
          "Registran lo que hacen cada día (citas, pedidos, lo que sea tu operación)",
          "Lo pueden buscar y ver después",
          "Un reporte de ese trabajo",
          "Te enseño a usarlo",
          "Lista en 4 a 6 semanas"
        ],
        "note": "Si el dueño necesita ver ingresos y gastos, el plan es Control. Si lo que quieres es una web o una tienda, esos son otros servicios."
      },
      {
        "name": "CONTROL",
        "price": "S/ 9,000",
        "icon": "rocket_launch",
        "color": "from-blue-500 to-cyan-500",
        "featured": true,
        "tagline": "Recibes el día a día más ingresos y gastos, y un reporte para ver cómo va el dinero.",
        "benefit": "Para cuando el sistema también tiene que mostrar si el negocio está cuadrando.",
        "features": [
          "Todo lo de Diario",
          "Registro de ingresos y gastos",
          "Un reporte que tú abres para ver ingresos y gastos",
          "El equipo sigue registrando el día a día",
          "Te enseño a usarlo",
          "Lista en 2 a 3 meses"
        ],
        "note": "Si necesitas otra sede, otro módulo o que los datos vayan a un programa que ya usas, el plan es Amplía. Una app o una tienda para clientes no entran aquí."
      },
      {
        "name": "AMPLÍA",
        "price": "Desde S/ 12,000",
        "icon": "diamond",
        "color": "from-orange-500 to-red-500",
        "tagline": "Recibes lo de Control más una extra que eliges al cotizar: otra sede, otro módulo, o copiar datos a otro programa.",
        "benefit": "Para cuando el día a día y las finanzas no alcanzan: hay otra sucursal, otra parte del negocio u otro sistema.",
        "features": [
          "Todo lo de Control",
          "Eliges UNA de estas al cotizar",
          "Opción 1: otra sede en el mismo sistema",
          "Opción 2: otro módulo (otra parte de la operación)",
          "Opción 3: los datos se copian a un programa que ya usas",
          "S/ 12,000 es el piso; si pides dos cosas o algo más, se cotiza extra"
        ],
        "note": "Si con el día a día y las finanzas te alcanza, quédate en Control. Chat, app o una tienda para clientes no entran aquí."
      }
    ],
    "plansHighlightsTitle": "En las tres fases va incluido",
    "plansHighlights": [
      "Sin pago por usuario: entra todo tu equipo",
      "Servidor incluido el primer año",
      "El sistema y los datos son tuyos",
      "Sistema interno, no una web pública",
      "El equipo entra con usuario",
      "Hecho para tu negocio, no un programa genérico",
      "Te enseño a usarlo"
    ],
    "plansBenefitsTitle": "Esto se cotiza aparte",
    "plansBenefits": [
      "Una segunda extra en Amplía (la primera se acuerda al cotizar)",
      "Una web para que te encuentren: eso es Páginas web",
      "Más de una extra en Amplía, o funciones que no estén en la fase"
    ],
    "plansGuaranteeLabel": "Después de entregarlo",
    "plansGuarantee": "Los primeros 60 días te ayudo a corregir fallas y detalles chicos que entren en la fase, sin costo extra. Desde el segundo año, el mantenimiento anual cuesta S/ 900 e incluye el servidor, copias de seguridad y corrección de fallas.",
    "plansComparisonHeaders": {
      "start": "Diario",
      "pro": "Control",
      "premium": "Amplía"
    },
    "plansComparisonIntro": "Lee la primera fila: es el mismo sistema, en tres fases. Amplía no es “más de todo”: es una extra cotizada.",
    "plansComparison": [
      {
        "label": "Para qué sirve",
        "start": "Dejar el Excel del día",
        "pro": "Ver también las finanzas",
        "premium": "Otra sede, módulo o programa"
      },
      {
        "label": "Qué te entrego",
        "start": "Sistema del día a día",
        "pro": "Día a día + ingresos y gastos",
        "premium": "Eso + una extra"
      },
      {
        "label": "Servidor",
        "start": "1 año incluido",
        "pro": "1 año incluido",
        "premium": "1 año incluido"
      },
      {
        "label": "¿Pagas por usuario?",
        "start": "Sin costo extra",
        "pro": "Sin costo extra",
        "premium": "Sin costo extra"
      },
      {
        "label": "¿El equipo registra el trabajo del día?",
        "start": true,
        "pro": true,
        "premium": true
      },
      {
        "label": "¿Pueden buscarlo después?",
        "start": true,
        "pro": true,
        "premium": true
      },
      {
        "label": "¿Hay ingresos y gastos?",
        "start": false,
        "pro": true,
        "premium": true
      },
      {
        "label": "¿Tú ves un reporte de ingresos y gastos?",
        "start": false,
        "pro": true,
        "premium": true
      },
      {
        "label": "¿Otra sede?",
        "start": "No",
        "pro": "No",
        "premium": "Si lo eliges al cotizar"
      },
      {
        "label": "¿Otro módulo?",
        "start": "No",
        "pro": "No",
        "premium": "Si lo eliges al cotizar"
      },
      {
        "label": "¿Los datos van a otro programa?",
        "start": "No",
        "pro": "No",
        "premium": "Si lo eliges al cotizar"
      },
      {
        "label": "Precio",
        "start": "S/ 6,000",
        "pro": "S/ 9,000",
        "premium": "Desde S/ 12,000"
      }
    ]
  }
};

export const SERVICIO_SLUGS = [
  "pagina-web",
  "rediseno-paginas-web",
  "digitalizacion-procesos"
] as const;

export type ServicioSlug = typeof SERVICIO_SLUGS[number];

export function getServicioBySlug(slug: string | null | undefined): ServicioConfig | undefined {
  if (!slug) {
    return undefined;
  }
  return SERVICIOS[slug];
}
