import { Component, OnInit, HostListener, AfterViewInit, OnDestroy, ViewChild, ElementRef, NgZone, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { initHomeGsapAnimations } from './home-gsap-animations';
import { SITE_PHONE } from '../../core/seo/site.config';

type HomeService = {
  slug: string;
  name: string;
  route: string;
  summary: string;
  project: string;
  image: string;
  imageAlt: string;
  imageHeight: number;
  imageMobile: string;
};

const HOME_SERVICES: Omit<HomeService, 'route'>[] = [
  {
    slug: 'pagina-web',
    name: 'Página web',
    summary: 'Tu página o tu sitio hecho desde cero, rápido y pensado para que te escriban. Incluye dominio, hosting y SSL por 1 año.',
    project: 'LICEUM, cursos de cirugía en Cusco',
    image: '/assets/home/servicios/liceum-v2.webp',
    imageAlt: 'Página de inicio de liceum.pe: cursos de cirugía laparoscópica, endoscópica y robótica en Cusco',
    imageHeight: 3600,
    imageMobile: '/assets/home/servicios/liceum-movil-v2.webp'
  },
  {
    slug: 'rediseno-paginas-web',
    name: 'Rediseño web',
    summary: 'Ya tienes web y no te trae clientes. La pongo al día, cambio el camino para que te escriban o la hago de nuevo sin perder tu dirección.',
    project: 'Yachay Tambo, retiros vivenciales en el Valle Sagrado y Tacna',
    image: '/assets/home/servicios/yachaytambo.webp',
    imageAlt: 'Página de inicio de yachaytambo.pe con el retiro, las montañas del Valle Sagrado y el botón para reservar',
    imageHeight: 3600,
    imageMobile: '/assets/home/servicios/yachaytambo-movil.webp'
  },
  {
    slug: 'digitalizacion-procesos',
    name: 'Software a medida',
    summary: 'Un sistema interno para tu equipo: registran el día a día desde cualquier sede y tú ves cómo va el negocio, sin hojas de Excel sueltas.',
    project: 'Gestión OMED, sistema clínico y financiero de las sedes Cusco y Tacna',
    image: '/assets/home/servicios/gestion-omed.webp',
    imageAlt: 'Pantalla de acceso del sistema Gestión OMED',
    imageHeight: 900,
    imageMobile: '/assets/home/servicios/gestion-omed-movil.webp'
  }
];

type HomePortfolioProject = {
  id: string;
  title: string;
  category: string;
  place: string;
  result: string;
  image: string;
  imageAlt: string;
  imageHeight: number;
};

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  /** Clase directa en el host: cambiarla tras revisar la vista no dispara NG0100 */
  private readonly gsapHost = inject(ElementRef<HTMLElement>);
  private gsapOn = false;
  get gsapEnabled() { return this.gsapOn; }
  set gsapEnabled(value: boolean) {
    this.gsapOn = value;
    this.gsapHost.nativeElement.classList.toggle('gsap-enabled', value);
  }


  private readonly pageTitle =
    'Agencia Digital en Perú: Webs y Software a Medida | NeoWeb';
  private readonly metaDescription =
    'Agencia digital en Perú: páginas web, rediseño web y software a medida. Sitios rápidos, optimizados para SEO y pensados para vender más. Cotiza con NeoWeb.';

  constructor(
    private router: Router,
    private ngZone: NgZone,
    private host: ElementRef<HTMLElement>,
    private title: Title,
    private meta: Meta
  ) {}

  scrollY = 0;
  servicesVisible = false;
  servicesIntroDone = false;
  ctaVisible = false;
  faqVisible = false;
  faqIntroDone = false;
  activeFaqIndex = 0;

  // Hero: la palabra final del titular va cambiando
  readonly heroWords = ['clínicas', 'colegios', 'academias', 'tu negocio']
    .map((word) => Array.from(word).map((char) => (char === ' ' ? ' ' : char)));

  // Copias del nombre en la franja de abajo (dos mitades iguales para que el bucle no se note)
  readonly heroBandCopies = [0, 1, 2, 3, 4, 5];

  // Tarjetas del hero: proyectos publicados con el color de su marca
  readonly heroProjects = [
    { name: 'LICEUM', type: 'Cursos de cirugía', place: 'Cusco', result: 'Cursos, inscripción y pago en línea para alumnos de todo el país.', image: '/assets/home/servicios/liceum-v2.webp', imageHeight: 3600, ground: '#0c2235' },
    { name: 'OMED', type: 'Clínica oncológica', place: 'Cusco y Tacna', result: 'Especialidades, médicos y citas por WhatsApp para sus dos sedes.', image: '/assets/portfolio/scrolls/omed-scroll.webp', imageHeight: 1835, ground: '#073a37' },
    { name: 'Santa María Laura', type: 'Colegio privado', place: 'Abancay', result: 'Niveles, blog y la admisión 2026 siempre a la vista.', image: '/assets/home/proyectos/santa-maria-laura.webp', imageHeight: 900, ground: '#540b1d' },
    { name: 'Hombre Universal', type: 'Revista digital', place: 'Ciencia, arte y filosofía', result: 'Artículos, ensayos y acceso para sus lectores.', image: '/assets/home/proyectos/hombre-universal.webp', imageHeight: 3600, ground: '#16143c' },
    { name: 'Yachay Tambo', type: 'Retiros vivenciales', place: 'Valle Sagrado y Tacna', result: 'Experiencia, sedes, calendario y tarifas para reservar su lugar.', image: '/assets/home/servicios/yachaytambo.webp', imageHeight: 3600, ground: '#1b2a14' }
  ];

  // Proyectos publicados, cada uno con la captura de su web real
  portfolioProjects: HomePortfolioProject[] = [
    {
      id: 'liceum',
      title: 'LICEUM',
      category: 'Cursos de cirugía',
      place: 'Cusco',
      result: 'Web con cursos, inscripción y pago en línea para alumnos de todo el país y del extranjero.',
      image: '/assets/home/servicios/liceum-v2.webp',
      imageAlt: 'Página de inicio de liceum.pe',
      imageHeight: 3600
    },
    {
      id: 'omed',
      title: 'OMED',
      category: 'Clínica oncológica',
      place: 'Cusco y Tacna',
      result: 'Web para sus dos sedes, con especialidades, médicos y citas por WhatsApp.',
      image: '/assets/portfolio/scrolls/omed-scroll.webp',
      imageAlt: 'Página de inicio de la clínica OMED',
      imageHeight: 1835
    },
    {
      id: 'sml-web',
      title: 'Santa María Laura',
      category: 'Colegio privado',
      place: 'Abancay',
      result: 'Web institucional con niveles, blog y la admisión 2026 siempre a la vista.',
      image: '/assets/home/proyectos/santa-maria-laura.webp',
      imageAlt: 'Página de inicio del colegio Santa María Laura',
      imageHeight: 900
    },
    {
      id: 'hombre-universal',
      title: 'Hombre Universal',
      category: 'Revista digital',
      place: 'Ciencia, arte y filosofía',
      result: 'Publicación editorial con artículos, ensayos y acceso para lectores.',
      image: '/assets/home/proyectos/hombre-universal.webp',
      imageAlt: 'Página de inicio de hombreuniversal.com',
      imageHeight: 3600
    },
    {
      id: 'yachaytambo',
      title: 'Yachay Tambo',
      category: 'Retiros vivenciales',
      place: 'Valle Sagrado y Tacna',
      result: 'Experiencia, sedes, calendario y tarifas en una sola página para reservar.',
      image: '/assets/home/servicios/yachaytambo.webp',
      imageAlt: 'Página de inicio de yachaytambo.pe',
      imageHeight: 3600
    }
  ];

  // Diferenciales para showcase interactivo
  // Por qué trabajar conmigo: cada razón tiene su propia escena
  readonly reasons: { title: string; description: string; points: string[]; visual: 'direct' | 'custom' | 'search' | 'mail' }[] = [
    {
      title: 'Hablas directo conmigo',
      description: 'Sin vendedores ni intermediarios. Me escribes por WhatsApp o correo y te responde quien hace tu web. Los primeros 60 días después de publicar, los ajustes chicos van sin costo.',
      points: ['Te responde quien hace tu web', '60 días de ajustes incluidos'],
      visual: 'direct'
    },
    {
      title: 'Hecha a tu medida, sin plantillas',
      description: 'Hago tu web desde cero, sin Wix ni WordPress. Así carga rápido en el celular, no depende de plugins y se ve como tu marca, no como una plantilla más.',
      points: ['Sin Wix ni WordPress', 'Rápida en el celular'],
      visual: 'custom'
    },
    {
      title: 'Hecha para que te encuentren',
      description: 'Desde el inicio la armo para que Google la entienda: títulos, descripciones, velocidad y textos que responden lo que tu cliente busca.',
      points: ['Estructura que los buscadores entienden', 'Textos pensados en lo que buscan tus clientes'],
      visual: 'search'
    },
    {
      title: 'Tu correo con tu nombre',
      description: 'Configuro tu correo con el dominio de tu negocio, para que tus clientes reciban mensajes de contacto@tunegocio.pe y no de una cuenta gratuita.',
      points: ['contacto@tunegocio.pe', 'Más confianza en cada mensaje'],
      visual: 'mail'
    }
  ];

  // Cómo trabajamos: en cada etapa recibes algo concreto
  readonly processSteps: { title: string; description: string; receive: string; payment?: string; art: 'doc' | 'design' | 'dev' | 'launch' }[] = [
    {
      title: 'Conversamos',
      description: 'Me cuentas qué vendes y a quién quieres llegar, por videollamada o WhatsApp. Con eso te preparo la propuesta.',
      receive: 'Una propuesta por escrito con páginas, plazo y precio',
      payment: '50% para empezar',
      art: 'doc'
    },
    {
      title: 'Diseño',
      description: 'Te muestro cómo se verá tu web antes de construirla. Me dices qué cambiar y lo ajusto hasta que te guste.',
      receive: 'El diseño de tus páginas principales para revisarlo',
      art: 'design'
    },
    {
      title: 'Desarrollo',
      description: 'Construyo tu web tal como la aprobaste. No esperas al final: te paso un enlace para ver el avance desde tu celular.',
      receive: 'Un enlace para revisar cada página mientras la hago',
      art: 'dev'
    },
    {
      title: 'Publicación',
      description: 'Conecto tu dominio, publico la web y la revisamos juntos. Los 60 días siguientes, los ajustes chicos van sin costo.',
      receive: 'Tu web en línea y 60 días de ajustes incluidos',
      payment: '50% antes de publicar',
      art: 'launch'
    }
  ];

  // WhatsApp con un saludo ya escrito
  readonly whatsappUrl = `https://wa.me/${SITE_PHONE.replace(/\D/g, '')}?text=${encodeURIComponent('Hola Juan Diego, tengo una duda sobre mi web.')}`;

  // Solo las dudas que deciden si alguien te escribe; precios y planes están en cada servicio
  readonly homeFaqs: { question: string; answer: string; links?: { label: string; route: string }[] }[] = [
    {
      question: '¿Cuánto cuesta?',
      answer: 'Depende del servicio y del plan. Cada servicio tiene sus planes con precio cerrado y lo que incluye cada uno, para que sepas cuánto pagas antes de escribirme.',
      links: [
        { label: 'Página web', route: '/servicios/pagina-web' },
        { label: 'Rediseño web', route: '/servicios/rediseno-paginas-web' },
        { label: 'Software a medida', route: '/servicios/digitalizacion-procesos' }
      ]
    },
    {
      question: '¿Cuánto tarda?',
      answer: 'Una página web o un rediseño, de 1 a 3 semanas según el plan. Un software a medida, de 4 semanas a 3 meses según la fase. Te doy la fecha por escrito antes de empezar.'
    },
    {
      question: '¿Cómo se paga?',
      answer: 'Por partes. En una web o un rediseño, 50% para empezar y 50% antes de publicar. En un software, primero el diagnóstico y luego en tres partes: al empezar, cuando ves el sistema funcionando y al entregar.'
    },
    {
      question: '¿Qué pasa después de publicar?',
      answer: 'Una página web nueva incluye dominio, hosting y SSL por 1 año, y 60 días de ajustes sin costo. Desde el segundo año, el mantenimiento anual es S/ 450, o puedes llevarla a tu propio proveedor: la web es tuya.'
    },
    {
      question: '¿Usas WordPress, Wix o plantillas?',
      answer: 'No. La hago desde cero, a la medida de tu negocio. Por eso carga rápido, no depende de plugins y se ve como tu marca.'
    },
    {
      question: '¿Trabajas con clientes de otras ciudades?',
      answer: 'Sí. Trabajo remoto con clientes de todo el Perú. Nos vemos por videollamada o WhatsApp y te entrego cada etapa por escrito.'
    }
  ];

  // Servicios: cada uno con un proyecto real entregado
  readonly services: HomeService[] = HOME_SERVICES.map((service) => ({
    ...service,
    route: `/servicios/${service.slug}`
  }));

  ngOnInit() {
    this.title.setTitle(this.pageTitle);
    this.meta.updateTag({ name: 'description', content: this.metaDescription });
    this.meta.updateTag({ property: 'og:title', content: this.pageTitle });
    this.meta.updateTag({ property: 'og:description', content: this.metaDescription });
  }

  private scrollTimeout: ReturnType<typeof setTimeout> | null = null;
  private initTimeout: ReturnType<typeof setTimeout> | null = null;
  private servicesIntroTimeout: ReturnType<typeof setTimeout> | null = null;
  private faqIntroTimeout: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;
  private lastScrollTime = 0;
  private readonly scrollThrottle = 100;
  private gsapCleanup: (() => void) | null = null;

  private readonly platformId = inject(PLATFORM_ID);

  ngAfterViewInit() {
    if (!this.prefersReducedMotion()) {
      // Desactiva keyframes CSS antes de montar timelines GSAP (también en el HTML prerenderizado)
      this.gsapEnabled = true;
    }

    // En el prerender no hay navegador: si este temporizador llega a correr ahí, GSAP rompe el build
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.initTimeout = setTimeout(() => {
      if (this.destroyed) {
        return;
      }
      this.initMotionSystem();
    }, 50);
  }

  private prefersReducedMotion(): boolean {
    return typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private initMotionSystem() {
    if (this.prefersReducedMotion()) {
      this.gsapEnabled = false;
      this.revealAllSectionsInstant();
      return;
    }

    this.gsapEnabled = true;

    this.ngZone.runOutsideAngular(() => {
      this.gsapCleanup = initHomeGsapAnimations(this.host.nativeElement, {
        onServicesStart: () => this.ngZone.run(() => {
          this.servicesVisible = true;
        }),
        onServicesComplete: () => this.ngZone.run(() => {
          this.servicesIntroDone = true;
        }),
        onFaqComplete: () => this.ngZone.run(() => this.markFaqIntroDone()),
        onCtaComplete: () => this.ngZone.run(() => {
          this.ctaVisible = true;
        })
      });
    });
  }

  private revealAllSectionsInstant() {
    this.servicesVisible = true;
    this.servicesIntroDone = true;
    this.faqVisible = true;
    this.faqIntroDone = true;
    this.ctaVisible = true;
  }

  private markServicesIntroDone() {
    this.servicesVisible = true;
    this.servicesIntroDone = true;
  }

  private markFaqIntroDone() {
    this.faqVisible = true;
    this.faqIntroDone = true;
  }

  @HostListener('window:scroll', [])
  onScroll() {
    const now = Date.now();
    if (now - this.lastScrollTime < this.scrollThrottle) {
      return;
    }
    this.lastScrollTime = now;

    this.scrollY = window.scrollY;

    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
    }

    this.scrollTimeout = setTimeout(() => {
      this.checkScroll();
    }, 50);
  }

  // Cache de elementos para no buscar en el DOM repetidamente
  private elementCache: { [key: string]: Element | null } = {};

  checkScroll() {
    if (this.destroyed || this.gsapEnabled) {
      return;
    }

    if (!this.servicesVisible) {
      this.animateOnScroll('services-section', () => {
        this.playServicesIntro();
      });
    }

    if (!this.faqVisible) {
      this.animateOnScroll('faq-section', () => {
        this.playFaqIntro();
      });
    }

    if (!this.ctaVisible) {
      this.animateOnScroll('cta-section', () => {
        this.ctaVisible = true;
      });
    }
  }

  animateOnScroll(elementId: string, callback: () => void) {
    if (!this.elementCache[elementId]) {
      this.elementCache[elementId] = document.getElementById(elementId);
    }

    const element = this.elementCache[elementId];
    if (element) {
      const rect = element.getBoundingClientRect();
      const isVisible = rect.top < window.innerHeight * 0.75;

      if (isVisible) {
        callback();
      }
    }
  }

  private playFaqIntro() {
    if (this.faqVisible || this.destroyed) {
      return;
    }

    this.faqVisible = true;

    const prefersReducedMotion = typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      this.faqIntroDone = true;
      return;
    }

    if (this.faqIntroTimeout) {
      clearTimeout(this.faqIntroTimeout);
    }

    this.faqIntroTimeout = setTimeout(() => {
      if (!this.destroyed) {
        this.faqIntroDone = true;
      }
      this.faqIntroTimeout = null;
    }, 1900);
  }

  private playServicesIntro() {
    if (this.servicesVisible || this.destroyed) {
      return;
    }

    this.servicesVisible = true;

    const prefersReducedMotion = typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      this.servicesIntroDone = true;
      return;
    }

    if (this.servicesIntroTimeout) {
      clearTimeout(this.servicesIntroTimeout);
    }

    this.servicesIntroTimeout = setTimeout(() => {
      if (!this.destroyed) {
        this.servicesIntroDone = true;
      }
      this.servicesIntroTimeout = null;
    }, 1300);
  }

  @HostListener('window:resize')
  onResize() {
    if (this.destroyed) {
      return;
    }
  }

  toggleFaq(index: number) {
    this.activeFaqIndex = this.activeFaqIndex === index ? -1 : index;
  }

  /** Flechas, Inicio y Fin para pasar de una pregunta a otra */
  onFaqKeydown(event: KeyboardEvent, index: number) {
    const last = this.homeFaqs.length - 1;
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = Math.min(last, Math.max(0, next));
    (this.host.nativeElement.querySelector('#faq-q-' + target) as HTMLElement | null)?.focus();
  }

  ngOnDestroy() {
    this.destroyed = true;

    if (this.gsapCleanup) {
      this.gsapCleanup();
      this.gsapCleanup = null;
    }

    if (this.servicesIntroTimeout) {
      clearTimeout(this.servicesIntroTimeout);
      this.servicesIntroTimeout = null;
    }

    if (this.faqIntroTimeout) {
      clearTimeout(this.faqIntroTimeout);
      this.faqIntroTimeout = null;
    }

    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
      this.scrollTimeout = null;
    }

    if (this.initTimeout) {
      clearTimeout(this.initTimeout);
      this.initTimeout = null;
    }

  }
}
