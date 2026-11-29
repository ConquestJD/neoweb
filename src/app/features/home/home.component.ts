import { Component, OnInit, HostListener, AfterViewInit, OnDestroy, ViewChild, ElementRef, NgZone, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { initHomeGsapAnimations } from './home-gsap-animations';
import { SERVICIOS } from '../servicios/servicios.data';

type HomeService = {
  slug: string;
  name: string;
  route: string;
  summary: string;
  shot: string;
  shotAlt: string;
  caption: string;
  plans: { name: string; price: string; tagline: string }[];
};

const HOME_SERVICES: Omit<HomeService, 'route' | 'plans'>[] = [
  {
    slug: 'pagina-web',
    name: 'Página web',
    summary: 'Una página para que te escriban o un sitio completo con menú. Hecha a medida, con el nombre de tu web y el alojamiento por 6 meses.',
    shot: '/assets/portfolio/omed-inicio.webp',
    shotAlt: 'Página de inicio de la web de OMED en laptop y celular',
    caption: 'OMED, clínica oncológica con sedes en Cusco y Tacna'
  },
  {
    slug: 'rediseno-paginas-web',
    name: 'Rediseño web',
    summary: 'Ya tienes web y no te trae clientes. La pongo al día, cambio el camino para que te escriban o la hago de nuevo sin perder tu dirección.',
    shot: '/assets/portfolio/hombre-universal-inicio.webp',
    shotAlt: 'Página de inicio de la revista Hombre Universal en laptop y celular',
    caption: 'Hombre Universal, revista de ciencia, arte y filosofía'
  },
  {
    slug: 'digitalizacion-procesos',
    name: 'Software a medida',
    summary: 'Un sistema interno para tu equipo: registran el día a día y tú ves ingresos y gastos. Empieza con un diagnóstico de S/ 600.',
    shot: '/assets/portfolio/gestion-financiera-omed-login.webp',
    shotAlt: 'Acceso al sistema de gestión financiera de OMED en laptop y celular',
    caption: 'Sistema de gestión financiera de OMED'
  }
];

type HomePortfolioProject = {
  id: string;
  title: string;
  category: string;
  scrollUrl: string;
  result: string;
};

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  @HostBinding('class.gsap-enabled') gsapEnabled = false;

  @ViewChild('heroVideo') heroVideo?: ElementRef<HTMLVideoElement>;
  @ViewChild('portfolioGrid') portfolioGrid?: ElementRef<HTMLElement>;
  @ViewChild('whyStory') whyStory?: ElementRef<HTMLElement>;
  @ViewChild('processStory') processStory?: ElementRef<HTMLElement>;

  private readonly pageTitle =
    'Agencia Digital en Perú | Desarrollo Web y Software a Medida | NeoWeb';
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
  activeServiceIndex = 0;
  activeDiferencialIndex = 0;
  servicesVisible = false;
  servicesIntroDone = false;
  whyShowcaseEntered = false;
  whyTitleRevealed = false;
  whyRevealedListCount = 0;
  whyBgRevealed = false;
  whyDetailRevealed = false;
  whyCopyNonce = 0;
  processCopyNonce = 0;
  ctaVisible = false;
  portfolioVisible = false;
  portfolioIntroDone = false;
  portfolioMarqueeCopies = [
    'PROYECTOS · CASOS REALES · PERÚ · NEO WEB · ',
    'PROYECTOS · CASOS REALES · PERÚ · NEO WEB · ',
    'PROYECTOS · CASOS REALES · PERÚ · NEO WEB · ',
    'PROYECTOS · CASOS REALES · PERÚ · NEO WEB · '
  ];
  activeProcessIndex = 0;
  faqVisible = false;
  faqIntroDone = false;
  activeFaqIndex = -1;
  ctaMagnetX = 0;
  ctaMagnetY = 0;
  ctaMagnetActive = false;

  // Portafolio preview - Proyectos reales
  portfolioProjects: HomePortfolioProject[] = [
    {
      id: 'omed',
      title: 'OMED',
      category: 'Sitio Web Profesional',
      scrollUrl: '/assets/portfolio/scrolls/omed-scroll.webp',
      result: 'Web para 2 sedes (Cusco y Tacna) con mejor posicionamiento local'
    },
    {
      id: 'sml-web',
      title: 'Santa María Laura',
      category: 'Colegio Privado',
      scrollUrl: '/assets/portfolio/scrolls/sml-scroll.webp',
      result: 'Presencia institucional con admisión 2026 activa y blog educativo'
    },
    {
      id: 'hombre-universal',
      title: 'Hombre Universal',
      category: 'Publicación Editorial',
      scrollUrl: '/assets/portfolio/scrolls/hombreuniversal-scroll.webp',
      result: 'Plataforma editorial premium para difundir pensamiento y filosofía'
    },
    {
      id: 'yachaytambo',
      title: 'Yachay Tambo',
      category: 'Retiro Vivencial',
      scrollUrl: '/assets/portfolio/scrolls/yachaytambo-scroll.webp',
      result: 'Presencia digital para retiros en Urubamba y Tacna'
    }
  ];

  // Diferenciales para showcase interactivo
  diferenciales = [
    {
      title: 'Diseño web a tu medida',
      description: 'Cada sección, color y estructura está pensada estratégicamente para tu marca: identidad visual propia y una experiencia que guía al usuario hacia la conversión.',
      icon: 'palette',
      points: ['Identidad visual propia', 'UX pensado para convertir'],
      image: '/assets/home/por que neoweb/diseño web.webp'
    },
    {
      title: 'Código real, no plantillas',
      description: 'Construyo tu página desde cero con código personalizado, sin plantillas, sin Wix, sin WordPress. Esto garantiza rendimiento, seguridad y un diseño único para tu negocio.',
      icon: 'code',
      points: ['Sin Wix ni WordPress', 'Mejor rendimiento y seguridad'],
      image: '/assets/home/por que neoweb/codigo real.webp'
    },
    {
      title: 'Correo empresarial profesional',
      description: 'Configuro tu correo corporativo con el dominio de tu negocio, para que tu marca se vea más seria y confiable en cada comunicación.',
      icon: 'alternate_email',
      points: ['nombre@tuempresa.com', 'Mayor credibilidad'],
      image: '/assets/home/por que neoweb/correo empresarial.webp'
    },
    {
      title: 'Optimización SEO desde la base',
      description: 'Estructuro el sitio para que los buscadores lo entiendan desde el día uno: metadatos, velocidad y contenido pensado para posicionar.',
      icon: 'travel_explore',
      points: ['Estructura indexable', 'Mejor posicionamiento'],
      image: '/assets/home/por que neoweb/seo.webp'
    },
    {
      title: 'Velocidad y rendimiento',
      description: 'Optimizo cada recurso para que tu página cargue rápido en cualquier dispositivo, mejorando la experiencia y el posicionamiento.',
      icon: 'speed',
      points: ['Carga rápida', 'Optimizado para móvil'],
      image: '/assets/home/por que neoweb/velocidad.webp'
    },
    {
      title: 'Soporte y acompañamiento',
      description: 'Te acompaño en todo el proceso: mejoras, recomendaciones, actualizaciones y soporte técnico rápido cuando lo necesites.',
      icon: 'support_agent',
      points: ['Comunicación directa', 'Mejoras continuas'],
      image: '/assets/home/por que neoweb/soporte.webp'
    }
  ];

  processSteps = [
    {
      title: 'Discovery',
      description: 'Objetivos, alcance y priorización para entender el reto de negocio. Analizo tu mercado y competencia.',
      deliverables: ['Kickoff meeting', 'Brief completo'],
      image: '/assets/home/proceso/discovery.webp'
    },
    {
      title: 'UX & UI',
      description: 'Wireframes, diseño visual y microcopys orientados a conversión. Cada elemento pensado para generar resultados.',
      deliverables: ['Prototipo navegable', 'Design system'],
      image: '/assets/home/proceso/uxui.webp'
    },
    {
      title: 'Desarrollo',
      description: 'Código a medida, performance optimizado, SEO técnico y QA continuo. Desarrollo limpio y escalable.',
      deliverables: ['Entregables parciales', 'Code review'],
      image: '/assets/home/proceso/desarrollo.webp'
    },
    {
      title: 'Lanzamiento',
      description: 'Go-live, optimización, analítica configurada y handoff con soporte cercano. Tu proyecto listo para crecer.',
      deliverables: ['Checklist completo', 'Métricas y reportes'],
      image: '/assets/home/proceso/lanzamiento.webp'
    }
  ];

  homeFaqs = [
    {
      question: '¿Cuánto cuesta un proyecto?',
      answer: 'Depende de qué te entrego, no de “más grande”. Referencias:',
      details: [
        'Página web: desde S/ 900 (Landing)',
        'Rediseño web: desde S/ 900 (Actualiza)',
        'Software a medida: desde S/ 6,000 (Diario), con diagnóstico previo de S/ 600',
        'Mantenimiento mensual: desde S/ 150'
      ]
    },
    {
      question: '¿Qué diferencia hay entre los planes de páginas web?',
      answer: 'Cada uno te entrega una web distinta. No es la misma un poco más grande:',
      details: [
        'Landing (S/ 900): una sola página. Quien abre el link baja y te escribe. Para un anuncio o WhatsApp.',
        'Sitio (S/ 1,800): 5 páginas con menú (Inicio, Nosotros, Servicios, Preguntas, Contacto).',
        'Sitio Pro (S/ 2,800): el Sitio más hasta 4 páginas extra (un servicio, el equipo, una sede…) y ves cuánta gente entra.'
      ]
    },
    {
      question: '¿Qué diferencia hay entre los planes de rediseño web?',
      answer: 'Cada uno hace un trabajo distinto con la web que ya tienes. Si no tienes web, el servicio es Páginas web:',
      details: [
        'Actualiza (S/ 900): misma web, cara nueva. Conservas páginas y textos.',
        'Evoluciona (S/ 1,500): eso, y además cambio qué ven primero para que te escriban.',
        'Transforma (S/ 2,500): la armo de nuevo, paso textos y fotos, y conservo tu dirección.'
      ]
    },
    {
      question: '¿Qué diferencia hay entre los planes de software a medida?',
      answer: 'Es el mismo sistema, en tres fases. No es “más pantallas”:',
      details: [
        'Diario (S/ 6,000): el equipo registra el trabajo del día y lo consulta. Sin ingresos ni gastos.',
        'Control (S/ 9,000): eso, más ingresos, gastos y un reporte de las finanzas.',
        'Amplía (desde S/ 12,000): una extra cotizada: otra sede, otro módulo, o copiar datos a otro programa.'
      ]
    },
    {
      question: '¿Cómo empieza un software a medida?',
      answer: 'Con un diagnóstico de S/ 600. Reviso cómo trabajan hoy y te entrego por escrito el alcance, la fase que te toca, el precio y el tiempo. Si contratas el sistema, esos S/ 600 se descuentan.'
    },
    {
      question: '¿Cuánto cuesta el mantenimiento mensual?',
      answer: 'Los primeros 30 días después de publicar corrijo fallas sin costo. Después puedes elegir un plan:',
      details: [
        'Básico (S/ 150/mes): alojamiento y nombre de tu web, copias de seguridad, actualizaciones de seguridad y corrección de fallas.',
        'Estándar (S/ 300/mes): lo de Básico más hasta 2 horas de cambios al mes y respuesta en 48 horas hábiles.',
        'Prioritario (S/ 450/mes): lo de Estándar más hasta 5 horas de cambios al mes, respuesta en 24 horas hábiles y un reporte mensual.'
      ]
    },
    {
      question: '¿Cómo se paga?',
      answer: 'Por partes, según avanza el proyecto:',
      details: [
        'Página web y rediseño: 50% para empezar y 50% antes de publicar.',
        'Software a medida: el diagnóstico por adelantado; luego 40% al empezar, 30% cuando ves el sistema funcionando y 30% al entregar.',
        'Mantenimiento: cada mes por adelantado.'
      ]
    },
    {
      question: '¿Cuánto tarda un proyecto?',
      answer: 'Los tiempos varían según el plan:',
      details: [
        'Landing o Actualiza: 1 semana',
        'Sitio, Sitio Pro, Evoluciona o Transforma: 1 a 3 semanas',
        'Software Diario: 4 a 6 semanas',
        'Software Control o Amplía: 2 a 3 meses'
      ]
    },
    {
      question: '¿Quién hace el trabajo?',
      answer: 'Yo. NeoWeb es mi agencia y, por ahora, trabajo sin equipo: el diseño, el código y el soporte los hago yo, y hablas directo conmigo. Si algún proyecto necesita a alguien más, te lo digo antes de empezar.'
    },
    {
      question: '¿Usas WordPress, Wix o plantillas?',
      answer: 'No. Lo programo desde cero, a la medida de tu negocio. No uso plantillas de Wix ni WordPress.'
    },
    {
      question: '¿El nombre de la web y el alojamiento van incluidos?',
      answer: 'En página o rediseño va el nombre de tu web y el alojamiento los primeros 6 meses. Después puedes seguir con un mantenimiento mensual (desde S/ 150) o pasarlo a tu propio proveedor.'
    },
    {
      question: '¿Incluye soporte?',
      answer: 'Sí. Los primeros 30 días después de publicar corrijo fallas y ajustes chicos sin costo. Para cambios y prioridad después, está el mantenimiento mensual desde S/ 150.'
    },
    {
      question: '¿Trabajas remoto?',
      answer: 'Sí. Trabajo remoto con clientes en todo el Perú. Nos vemos por videollamada y te voy entregando cada etapa por escrito.'
    }
  ];

  // Servicios: cada uno con un proyecto real entregado y sus planes publicados
  readonly services: HomeService[] = HOME_SERVICES.map((service) => ({
    ...service,
    route: `/servicios/${service.slug}`,
    plans: SERVICIOS[service.slug].plans.map((plan) => ({
      name: plan.name.charAt(0) + plan.name.slice(1).toLowerCase(),
      price: plan.price,
      tagline: plan.tagline ?? ''
    }))
  }));

  isStoryLayerReady(index: number, active: number): boolean {
    return Math.abs(index - active) <= 1;
  }

  private portfolioScrollEnabled = false;
  private portfolioActiveCard: HTMLElement | null = null;
  private portfolioStepTimer: ReturnType<typeof setInterval> | null = null;
  private portfolioStepTimeout: ReturnType<typeof setTimeout> | null = null;
  private readonly portfolioCycles = new WeakMap<HTMLElement, { step: number; maxSteps: number; stepPx: number }>();
  private readonly portfolioSectionStepPx = 1080;
  private readonly portfolioStepIntervalMs = 3200;
  private readonly portfolioStepDurationMs = 1100;
  private readonly portfolioStepEasing = 'cubic-bezier(0.22, 1, 0.36, 1)';

  private readonly portfolioCardEnterHandlers = new WeakMap<HTMLElement, () => void>();
  private readonly portfolioCardLeaveHandlers = new WeakMap<HTMLElement, () => void>();

  private bindPortfolioCard(card: HTMLElement) {
    if (this.portfolioCardEnterHandlers.has(card)) {
      return;
    }

    const onEnter = () => {
      if (this.portfolioActiveCard && this.portfolioActiveCard !== card) {
        this.stopPortfolioScroll(true, this.portfolioActiveCard);
      }

      this.portfolioActiveCard = card;
      this.startPortfolioScrollCycle(card);
    };

    const onLeave = () => {
      if (this.portfolioActiveCard !== card) {
        return;
      }

      this.stopPortfolioScroll(true, card);
      this.portfolioActiveCard = null;
    };

    this.portfolioCardEnterHandlers.set(card, onEnter);
    this.portfolioCardLeaveHandlers.set(card, onLeave);
    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mouseleave', onLeave);
  }

  private unbindPortfolioCards() {
    const grid = this.portfolioGrid?.nativeElement;
    if (!grid) {
      return;
    }

    grid.querySelectorAll('.portfolio-card--scroll').forEach((node) => {
      const card = node as HTMLElement;
      const onEnter = this.portfolioCardEnterHandlers.get(card);
      const onLeave = this.portfolioCardLeaveHandlers.get(card);

      if (onEnter) {
        card.removeEventListener('mouseenter', onEnter);
      }

      if (onLeave) {
        card.removeEventListener('mouseleave', onLeave);
      }
    });

  }

  private getPortfolioStepPx(img: HTMLImageElement, media: HTMLElement): number {
    if (!img.naturalWidth) {
      return this.portfolioSectionStepPx;
    }

    return this.portfolioSectionStepPx * (media.clientWidth / img.naturalWidth);
  }

  private getPortfolioMaxSteps(img: HTMLImageElement, media: HTMLElement, stepPx: number): number {
    const displayedHeight = (img.naturalHeight / img.naturalWidth) * media.clientWidth;
    const maxScroll = Math.max(0, displayedHeight - media.clientHeight);
    if (maxScroll <= 0 || stepPx <= 0) {
      return 0;
    }

    return Math.max(1, Math.floor(maxScroll / stepPx));
  }

  private setPortfolioImageY(img: HTMLImageElement, y: number, animate: boolean) {
    img.style.transition = animate
      ? `transform ${this.portfolioStepDurationMs}ms ${this.portfolioStepEasing}`
      : 'none';
    img.style.transform = `translate3d(0, ${y}px, 0)`;
  }

  private startPortfolioScrollCycle(card: HTMLElement) {
    const img = card.querySelector('.portfolio-card-image--scroll') as HTMLImageElement | null;
    const media = card.querySelector('.portfolio-card-media') as HTMLElement | null;
    if (!img || !media) {
      return;
    }

    const begin = () => {
      if (this.destroyed || this.portfolioActiveCard !== card) {
        return;
      }

      if (!img.naturalWidth) {
        return;
      }

      const stepPx = this.getPortfolioStepPx(img, media);
      const maxSteps = this.getPortfolioMaxSteps(img, media, stepPx);
      if (maxSteps <= 0) {
        return;
      }

      this.stopPortfolioScroll(false, card);
      card.classList.add('is-scrolling');
      this.portfolioCycles.set(card, { step: 0, maxSteps, stepPx });
      this.setPortfolioImageY(img, 0, false);

      const advance = () => {
        if (this.destroyed || this.portfolioActiveCard !== card) {
          return;
        }

        const state = this.portfolioCycles.get(card);
        if (!state) {
          return;
        }

        state.step = state.step >= state.maxSteps ? 0 : state.step + 1;
        this.setPortfolioImageY(img, -state.step * state.stepPx, true);
      };

      this.portfolioStepTimeout = setTimeout(() => {
        if (this.destroyed || this.portfolioActiveCard !== card) {
          return;
        }

        advance();
        this.portfolioStepTimer = setInterval(advance, this.portfolioStepIntervalMs);
      }, 700);
    };

    if (img.complete && img.naturalWidth) {
      begin();
    } else {
      img.addEventListener('load', begin, { once: true });
    }
  }

  private stopPortfolioScroll(reset = false, card?: HTMLElement | null) {
    if (this.portfolioStepTimer) {
      clearInterval(this.portfolioStepTimer);
      this.portfolioStepTimer = null;
    }

    if (this.portfolioStepTimeout) {
      clearTimeout(this.portfolioStepTimeout);
      this.portfolioStepTimeout = null;
    }

    const target = card ?? this.portfolioActiveCard;
    if (!target) {
      return;
    }

    target.classList.remove('is-scrolling');

    if (reset) {
      const img = target.querySelector('.portfolio-card-image--scroll') as HTMLImageElement | null;
      const state = this.portfolioCycles.get(target);
      if (state) {
        state.step = 0;
      }

      if (img) {
        this.setPortfolioImageY(img, 0, true);
      }
    }
  }

  private preloadPortfolioScrollImages() {
    for (const project of this.portfolioProjects) {
      const img = new Image();
      img.decoding = 'async';
      img.src = project.scrollUrl;
    }
  }

  private setupPortfolioScrollImages() {
    const grid = this.portfolioGrid?.nativeElement;
    if (!grid) {
      return;
    }

    this.portfolioScrollEnabled = typeof window !== 'undefined'
      && window.matchMedia('(hover: hover) and (pointer: fine)').matches
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.preloadPortfolioScrollImages();

    if (!this.portfolioScrollEnabled) {
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      grid.querySelectorAll('.portfolio-card--scroll').forEach((node) => {
        this.bindPortfolioCard(node as HTMLElement);
      });
    });
  }

  private teardownPortfolioScrollListeners() {
    this.stopPortfolioScroll(true);
    this.portfolioActiveCard = null;
    this.unbindPortfolioCards();
  }

  ngOnInit() {
    this.title.setTitle(this.pageTitle);
    this.meta.updateTag({ name: 'description', content: this.metaDescription });
    this.meta.updateTag({ property: 'og:title', content: this.pageTitle });
    this.meta.updateTag({ property: 'og:description', content: this.metaDescription });
  }

  selectService(index: number) {
    this.activeServiceIndex = index;
  }

  onServiceTabKeydown(event: KeyboardEvent, index: number) {
    const count = this.services.length;
    const keys: Record<string, number> = {
      ArrowDown: (index + 1) % count,
      ArrowRight: (index + 1) % count,
      ArrowUp: (index - 1 + count) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1
    };
    const next = keys[event.key];
    if (next === undefined) {
      return;
    }

    event.preventDefault();
    this.selectService(next);
    const tab = this.host.nativeElement.querySelector<HTMLElement>(`#service-tab-${next}`);
    tab?.focus();
  }

  private scrollTimeout: ReturnType<typeof setTimeout> | null = null;
  private initTimeout: ReturnType<typeof setTimeout> | null = null;
  private servicesIntroTimeout: ReturnType<typeof setTimeout> | null = null;
  private portfolioIntroTimeout: ReturnType<typeof setTimeout> | null = null;
  private faqIntroTimeout: ReturnType<typeof setTimeout> | null = null;
  private whyIntroTimeouts: ReturnType<typeof setTimeout>[] = [];
  private destroyed = false;
  private lastScrollTime = 0;
  private readonly scrollThrottle = 100;
  private gsapCleanup: (() => void) | null = null;
  private whyScrollUnbind: (() => void) | null = null;
  private processScrollUnbind: (() => void) | null = null;
  private ctaMagnetRect: DOMRect | null = null;
  private storyRangeByEl = new WeakMap<HTMLElement, number>();
  private storyScrollRaf = 0;

  ngAfterViewInit() {
    this.initHeroVideo();
    this.setupPortfolioScrollImages();

    if (!this.prefersReducedMotion()) {
      // Desactiva keyframes CSS antes de montar timelines GSAP
      this.gsapEnabled = true;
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
        onWhyComplete: () => this.ngZone.run(() => this.markWhyIntroDone()),
        onPortfolioComplete: () => this.ngZone.run(() => this.markPortfolioIntroDone()),
        onFaqComplete: () => this.ngZone.run(() => this.markFaqIntroDone()),
        onCtaComplete: () => this.ngZone.run(() => {
          this.ctaVisible = true;
        })
      });
    });

    this.bindHomeStoryScroll();
    if (this.isCompactHome()) {
      this.markWhyIntroDone();
    }
  }

  private revealAllSectionsInstant() {
    this.servicesVisible = true;
    this.servicesIntroDone = true;
    this.whyShowcaseEntered = true;
    this.whyTitleRevealed = true;
    this.whyRevealedListCount = this.diferenciales.length;
    this.whyBgRevealed = true;
    this.whyDetailRevealed = true;
    this.portfolioVisible = true;
    this.portfolioIntroDone = true;
    this.faqVisible = true;
    this.faqIntroDone = true;
    this.ctaVisible = true;
    this.bindHomeStoryScroll();
  }

  private markServicesIntroDone() {
    this.servicesVisible = true;
    this.servicesIntroDone = true;
  }

  private markWhyIntroDone() {
    this.whyShowcaseEntered = true;
    this.whyTitleRevealed = true;
    this.whyRevealedListCount = this.diferenciales.length;
    this.whyBgRevealed = true;
    this.whyDetailRevealed = true;
  }

  private markPortfolioIntroDone() {
    this.portfolioVisible = true;
    this.portfolioIntroDone = true;
  }

  private markFaqIntroDone() {
    this.faqVisible = true;
    this.faqIntroDone = true;
  }

  private initHeroVideo() {
    const video = this.heroVideo?.nativeElement;
    if (!video || !this.shouldLoadHeroVideo()) {
      return;
    }

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = '/assets/home/hero.mp4';

    const tryPlay = () => {
      if (this.destroyed) {
        return;
      }
      video.play().catch(() => {});
    };

    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      tryPlay();
      return;
    }

    video.addEventListener('canplay', tryPlay, { once: true });
    video.load();
  }

  private shouldLoadHeroVideo(): boolean {
    if (typeof window === 'undefined' || this.prefersReducedMotion()) {
      return false;
    }

    if (window.matchMedia('(max-width: 768px)').matches) {
      return false;
    }

    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;

    if (connection?.saveData) {
      return false;
    }

    return true;
  }

  private stopHeroVideo() {
    const video = this.heroVideo?.nativeElement;
    if (!video) {
      return;
    }

    video.pause();
    video.removeAttribute('src');
    video.load();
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

    if (!this.whyShowcaseEntered) {
      this.animateOnScroll('why-showcase', () => {
        this.playWhyShowcaseIntro();
      });
    }

    if (!this.servicesVisible) {
      this.animateOnScroll('services-section', () => {
        this.playServicesIntro();
      });
    }

    if (!this.portfolioVisible) {
      this.animateOnScroll('portfolio-section', () => {
        this.playPortfolioIntro();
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

  private playPortfolioIntro() {
    if (this.portfolioVisible || this.destroyed) {
      return;
    }

    this.portfolioVisible = true;

    const prefersReducedMotion = typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      this.portfolioIntroDone = true;
      return;
    }

    if (this.portfolioIntroTimeout) {
      clearTimeout(this.portfolioIntroTimeout);
    }

    this.portfolioIntroTimeout = setTimeout(() => {
      if (!this.destroyed) {
        this.portfolioIntroDone = true;
      }
      this.portfolioIntroTimeout = null;
    }, 1800);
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

  private playWhyShowcaseIntro() {
    if (this.whyShowcaseEntered || this.destroyed) {
      return;
    }

    this.whyShowcaseEntered = true;

    const prefersReducedMotion = typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      this.whyTitleRevealed = true;
      this.whyRevealedListCount = this.diferenciales.length;
      this.whyBgRevealed = true;
      this.whyDetailRevealed = true;
      return;
    }

    this.scheduleWhyIntro(120, () => {
      this.whyTitleRevealed = true;
    });

    const listStart = 520;
    const listStagger = 110;

    this.diferenciales.forEach((_, index) => {
      this.scheduleWhyIntro(listStart + index * listStagger, () => {
        this.whyRevealedListCount = index + 1;
      });
    });

    const bgDelay = listStart + this.diferenciales.length * listStagger + 320;
    this.scheduleWhyIntro(bgDelay, () => {
      this.whyBgRevealed = true;
      this.whyDetailRevealed = true;
    });
  }

  private scheduleWhyIntro(delayMs: number, callback: () => void) {
    const timeoutId = setTimeout(() => {
      if (!this.destroyed) {
        callback();
      }
    }, delayMs);

    this.whyIntroTimeouts.push(timeoutId);
  }

  private clearWhyIntroTimeouts() {
    this.whyIntroTimeouts.forEach(clearTimeout);
    this.whyIntroTimeouts = [];
  }

  @HostListener('window:resize')
  onResize() {
    if (this.destroyed) {
      return;
    }
    this.storyRangeByEl = new WeakMap();
    this.ctaMagnetRect = null;
    this.bindHomeStoryScroll();
  }

  private isCompactHome(): boolean {
    return typeof window !== 'undefined'
      && window.matchMedia('(max-width: 768px)').matches;
  }

  storyImage(path: string): string {
    return `url("${encodeURI(path)}")`;
  }

  private bindHomeStoryScroll() {
    this.unbindHomeStoryScroll();
    if (this.destroyed || !this.isCompactHome()) {
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      const onScroll = () => {
        if (this.storyScrollRaf) {
          return;
        }
        this.storyScrollRaf = requestAnimationFrame(() => {
          this.storyScrollRaf = 0;
          this.syncStoryIndex(
            this.whyStory?.nativeElement,
            this.diferenciales.length,
            'activeDiferencialIndex',
            'whyCopyNonce'
          );
          this.syncStoryIndex(
            this.processStory?.nativeElement,
            this.processSteps.length,
            'activeProcessIndex',
            'processCopyNonce'
          );
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      this.whyScrollUnbind = () => {
        window.removeEventListener('scroll', onScroll);
        if (this.storyScrollRaf) {
          cancelAnimationFrame(this.storyScrollRaf);
          this.storyScrollRaf = 0;
        }
      };
      onScroll();
    });
  }

  private unbindHomeStoryScroll() {
    this.whyScrollUnbind?.();
    this.whyScrollUnbind = null;
    this.processScrollUnbind?.();
    this.processScrollUnbind = null;
  }

  private syncStoryIndex(
    el: HTMLElement | undefined,
    steps: number,
    indexKey: 'activeDiferencialIndex' | 'activeProcessIndex',
    nonceKey: 'whyCopyNonce' | 'processCopyNonce'
  ) {
    if (!el || steps < 1) {
      return;
    }

    const spacer = el.querySelector('.pin-spacer') as HTMLElement | null;
    const track = spacer ?? el;
    let range = this.storyRangeByEl.get(track);
    if (range == null) {
      range = track.offsetHeight - window.innerHeight;
      this.storyRangeByEl.set(track, range);
    }
    if (range <= 0) {
      return;
    }

    const t = Math.min(1, Math.max(0, -track.getBoundingClientRect().top / range));
    const raw = t * steps;
    const next = Math.min(steps - 1, Math.floor(raw + 1e-4));
    const stepProgress = Math.min(1, Math.max(0, raw - next));
    el.style.setProperty('--story-step-p', stepProgress.toFixed(4));

    if (next === this[indexKey]) {
      return;
    }

    this.ngZone.run(() => {
      this[indexKey] = next;
      this[nonceKey] += 1;
    });
  }

  setActiveDiferencial(index: number) {
    this.activeDiferencialIndex = index;
  }

  setActiveProcess(index: number) {
    this.activeProcessIndex = index;
  }

  toggleFaq(index: number) {
    this.activeFaqIndex = this.activeFaqIndex === index ? -1 : index;
  }

  onCtaMouseMove(event: MouseEvent) {
    const wrap = event.currentTarget as HTMLElement;
    if (!this.ctaMagnetRect) {
      this.ctaMagnetRect = wrap.getBoundingClientRect();
    }
    const rect = this.ctaMagnetRect;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxOffset = window.innerWidth <= 768 ? 12 : 24;
    const deltaX = (event.clientX - centerX) * 0.18;
    const deltaY = (event.clientY - centerY) * 0.18;

    this.ctaMagnetX = Math.max(-maxOffset, Math.min(maxOffset, deltaX));
    this.ctaMagnetY = Math.max(-maxOffset, Math.min(maxOffset, deltaY));
    this.ctaMagnetActive = true;
  }

  onCtaMouseLeave() {
    this.ctaMagnetRect = null;
    this.ctaMagnetX = 0;
    this.ctaMagnetY = 0;
    this.ctaMagnetActive = false;
  }

  ngOnDestroy() {
    this.destroyed = true;
    this.teardownPortfolioScrollListeners();
    this.clearWhyIntroTimeouts();
    this.unbindHomeStoryScroll();

    if (this.gsapCleanup) {
      this.gsapCleanup();
      this.gsapCleanup = null;
    }

    if (this.servicesIntroTimeout) {
      clearTimeout(this.servicesIntroTimeout);
      this.servicesIntroTimeout = null;
    }

    if (this.portfolioIntroTimeout) {
      clearTimeout(this.portfolioIntroTimeout);
      this.portfolioIntroTimeout = null;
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

    this.stopHeroVideo();
  }
}
