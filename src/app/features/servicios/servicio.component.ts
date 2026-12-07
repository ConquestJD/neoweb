import {
  Component,
  OnInit,
  AfterViewInit,
  Inject,
  PLATFORM_ID,
  ChangeDetectorRef,
  NgZone,
  OnDestroy,
  HostListener,
  HostBinding,
  ElementRef,
  ViewChild
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { getServicioBySlug, ServicioConfig, ServicioPlanComparisonRow } from './servicios.data';
import { initServicioGsapAnimations } from './servicio-gsap-animations';
import { StepSceneComponent, StepSceneKind } from '../../shared/components/step-scene/step-scene.component';

/**
 * ============================================================
 * CONVENCIÓN DE IMÁGENES — reemplaza los archivos en estas rutas
 * (mismo slug del servicio, numeración empezando en 1)
 * ============================================================
 *  Hero:        heroImage en servicios.data.ts → /assets/services/*.webp
 *  Planes:      /assets/services/planes/{slug}-{n}.webp       n = índice del plan (1, 2, 3...)
 * ============================================================
 */

@Component({
  selector: 'app-servicio',
  standalone: true,
  imports: [CommonModule, RouterModule, StepSceneComponent],
  templateUrl: './servicio.component.html',
  styleUrl: './servicio.component.css'
})
export class ServicioComponent implements OnInit, AfterViewInit, OnDestroy {
  @HostBinding('class.gsap-enabled') gsapEnabled = false;
  @ViewChild('processStory') processStory?: ElementRef<HTMLElement>;

  service?: ServicioConfig;
  showPage = true;
  sectionsVisible: Record<string, boolean> = {};
  activeProcessIndex = 0;
  /** Plan elegido en «Así se entiende» */
  activeIncludeIndex = 1;
  /** Plan visible en la comparación cuando la pantalla es angosta */
  comparePlan = 1;
  ctaMagnetX = 0;
  ctaMagnetY = 0;
  ctaMagnetActive = false;
  ctaVisible = false;

  private routeSub?: Subscription;
  private observer?: IntersectionObserver;
  private destroyed = false;
  private isFirstServiceLoad = true;
  private gsapCleanup: (() => void) | null = null;
  private processScrollUnbind: (() => void) | null = null;
  private ctaMagnetRect: DOMRect | null = null;
  private storyScrollRaf = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private title: Title,
    private meta: Meta,
    @Inject(PLATFORM_ID) private platformId: Object,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private host: ElementRef<HTMLElement>
  ) {}

  ngOnInit() {
    this.routeSub = this.route.paramMap.subscribe(params => {
      this.loadService(params.get('slug'));
    });
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId) && this.service) {
      if (!this.prefersReducedMotion()) {
        this.gsapEnabled = true;
      }
      setTimeout(() => this.setupScrollAnimations(), 150);
    }
  }

  ngOnDestroy() {
    this.destroyed = true;
    this.routeSub?.unsubscribe();
    this.teardownMotion();
  }

  private prefersReducedMotion(): boolean {
    return typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private teardownMotion() {
    this.observer?.disconnect();
    this.observer = undefined;
    this.unbindProcessStoryScroll();
    if (this.gsapCleanup) {
      this.gsapCleanup();
      this.gsapCleanup = null;
    }
  }

  private loadService(slug: string | null) {
    const service = getServicioBySlug(slug);

    if (!service) {
      void this.router.navigate(['/404']);
      return;
    }

    const shouldRemount = !this.isFirstServiceLoad;
    this.isFirstServiceLoad = false;

    if (shouldRemount && isPlatformBrowser(this.platformId)) {
      this.showPage = false;
      this.teardownMotion();
      window.scrollTo({ top: 0, behavior: 'auto' });
      this.cdr.detectChanges();
    }

    this.resetPageState(service);

    if (!shouldRemount) {
      if (isPlatformBrowser(this.platformId)) {
        setTimeout(() => this.setupScrollAnimations(), 150);
      }
      return;
    }

    requestAnimationFrame(() => {
      if (this.destroyed) {
        return;
      }

      this.showPage = true;
      this.cdr.detectChanges();

      if (isPlatformBrowser(this.platformId)) {
        if (!this.prefersReducedMotion()) {
          this.gsapEnabled = true;
        }
        setTimeout(() => this.setupScrollAnimations(), 150);
      }
    });
  }

  private resetPageState(service: ServicioConfig) {
    this.service = service;
    this.title.setTitle(service.pageTitle);
    this.meta.updateTag({ name: 'description', content: service.metaDescription });
    this.meta.updateTag({ property: 'og:title', content: service.pageTitle });
    this.meta.updateTag({ property: 'og:description', content: service.metaDescription });
    this.activeProcessIndex = 0;
    this.activeIncludeIndex = 1;
    this.comparePlan = 1;
    this.sectionsVisible = {};
    this.ctaVisible = false;
    this.ctaMagnetX = 0;
    this.ctaMagnetY = 0;
    this.ctaMagnetActive = false;
  }

  @HostListener('window:resize')
  onResize() {
    if (!isPlatformBrowser(this.platformId) || this.destroyed) {
      return;
    }
    this.ctaMagnetRect = null;
    this.bindProcessStoryScroll();
  }

  @HostListener('window:scroll')
  onScroll() {
    if (!isPlatformBrowser(this.platformId) || this.ctaVisible || this.gsapEnabled) {
      return;
    }

    const cta = document.getElementById('svc-cta');
    if (cta) {
      const rect = cta.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85) {
        this.ctaVisible = true;
        this.cdr.markForCheck();
      }
    }
  }

  setupScrollAnimations() {
    if (!isPlatformBrowser(this.platformId) || this.destroyed || !this.service) {
      return;
    }

    this.teardownMotion();

    if (this.prefersReducedMotion()) {
      this.gsapEnabled = false;
      this.revealAllSectionsInstant();
      return;
    }

    this.gsapEnabled = true;

    this.ngZone.runOutsideAngular(() => {
      this.gsapCleanup = initServicioGsapAnimations(this.host.nativeElement, {
        onSectionVisible: (sectionId) => {
          this.ngZone.run(() => {
            this.sectionsVisible[sectionId] = true;
            if (sectionId === 'cta') {
              this.ctaVisible = true;
            }
            this.cdr.markForCheck();
          });
        },
        onCtaComplete: () => {
          this.ngZone.run(() => {
            this.ctaVisible = true;
            this.cdr.markForCheck();
          });
        }
      });
    });

    this.bindProcessStoryScroll();
  }

  private revealAllSectionsInstant() {
    ['plans', 'includes', 'process', 'cta'].forEach((id) => {
      this.sectionsVisible[id] = true;
    });
    this.ctaVisible = true;
    this.cdr.markForCheck();
    this.bindProcessStoryScroll();
  }

  private bindProcessStoryScroll() {
    this.unbindProcessStoryScroll();
    if (!isPlatformBrowser(this.platformId) || this.destroyed) {
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      const onScroll = () => {
        if (this.storyScrollRaf) {
          return;
        }
        this.storyScrollRaf = requestAnimationFrame(() => {
          this.storyScrollRaf = 0;
          this.syncProcessStep();
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      this.processScrollUnbind = () => {
        window.removeEventListener('scroll', onScroll);
        if (this.storyScrollRaf) {
          cancelAnimationFrame(this.storyScrollRaf);
          this.storyScrollRaf = 0;
        }
      };
      this.syncProcessStep();
    });
  }

  private unbindProcessStoryScroll() {
    this.processScrollUnbind?.();
    this.processScrollUnbind = null;
  }

  /** El paso activo es el último cuyo inicio ya pasó la mitad de la pantalla */
  private syncProcessStep() {
    const items = this.processStory?.nativeElement.querySelectorAll<HTMLElement>('.svc-steps-item');
    if (!items?.length) {
      return;
    }

    const line = window.innerHeight * 0.5;
    let next = 0;
    items.forEach((item, i) => {
      if (item.getBoundingClientRect().top <= line) {
        next = i;
      }
    });

    if (next === this.activeProcessIndex) {
      return;
    }

    this.ngZone.run(() => {
      this.activeProcessIndex = next;
      this.cdr.markForCheck();
      this.cdr.detectChanges();
    });
  }

  /** Clic en la lista de pasos: lleva a ese paso */
  goToProcessStep(index: number) {
    const item = this.processStory?.nativeElement.querySelectorAll<HTMLElement>('.svc-steps-item')[index];
    if (!item) {
      return;
    }
    const top = item.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.2;
    window.scrollTo({ top: Math.max(0, top), behavior: this.prefersReducedMotion() ? 'auto' : 'smooth' });
    this.activeProcessIndex = index;
  }

  setActiveProcess(index: number) {
    this.activeProcessIndex = index;
  }

  /* «Cómo trabajo»: qué haces tú y qué te entrego en cada paso, y cuánto toma todo */
  private readonly processDetails: Record<string, { total: string; totalNote: string; steps: { you: string; get: string }[] }> = {
    'pagina-web': {
      total: 'De 1 a 3 semanas',
      totalNote: 'en total, según el plan.',
      steps: [
        { you: 'Me cuentas de tu negocio por WhatsApp o en una llamada, y eliges el plan.', get: 'Por escrito: el plan, las páginas que entran y la fecha de entrega.' },
        { you: 'Me pasas tu logo, fotos y textos. Si no tienes textos, te ayudo a escribirlos.', get: 'Cómo se verá tu web, para que la apruebes antes de programarla.' },
        { you: 'Nada. Te aviso cómo va.', get: 'Tu web programada desde cero, sin plantillas.' },
        { you: 'La abres en tu celular y me pides los ajustes que quieras.', get: 'La web probada: celular, botón de WhatsApp y velocidad.' },
        { you: 'Pagas el 50% restante.', get: 'Tu web publicada con tu dominio y 30 días de ajustes sin costo.' }
      ]
    },
    'rediseno-paginas-web': {
      total: 'De 1 a 3 semanas',
      totalNote: 'en total, según el plan.',
      steps: [
        { you: 'Me pasas el link de tu web y me cuentas qué no te gusta.', get: 'Por escrito: qué plan te toca, por qué y la fecha de entrega.' },
        { you: 'Apruebas el diseño o me pides cambios.', get: 'Cómo va a quedar, antes de tocar tu web.' },
        { you: 'Nada. Tu web actual sigue en línea mientras trabajo.', get: 'La web nueva lista para revisar, sin tocar la actual.' },
        { you: 'Me das acceso a tu dominio. Te guío paso a paso.', get: 'La misma dirección, y tus páginas de siempre llevan a las nuevas.' },
        { you: 'Pagas el 50% restante.', get: 'Tu web nueva publicada y 30 días de ajustes sin costo.' }
      ]
    },
    'digitalizacion-procesos': {
      total: 'De 4 semanas a 3 meses',
      totalNote: 'en total, según la fase.',
      steps: [
        { you: 'Me muestras tus Excel, cuadernos o chats donde hoy llevas el trabajo.', get: 'Por escrito: la fase que te toca, el precio y el plazo.' },
        { you: 'Revisas las pantallas con tu equipo.', get: 'Las pantallas del sistema, antes de programarlo.' },
        { you: 'Respondes mis dudas cuando aparecen.', get: 'Avances que puedes abrir y probar.' },
        { you: 'Tu equipo lo usa con datos de prueba.', get: 'Ajustes hasta que el registro, la búsqueda y el reporte salgan bien.' },
        { you: 'Tu equipo empieza a usarlo de verdad.', get: 'El sistema en línea, una capacitación y 60 días de ajustes sin costo.' }
      ]
    }
  };

  /** Una escena 3D por paso, en orden */
  readonly stepSceneKinds: StepSceneKind[] = ['plan', 'design', 'build', 'test', 'live'];

  get processInfo() {
    return this.processDetails[this.service?.slug ?? ''] ?? this.processDetails['pagina-web'];
  }

  // Hero: titular, texto y el proyecto real que muestra cada servicio (con su color de marca)
  private readonly heroCopies: Record<string, {
    line1: string; line2: string; lead: string; ground: string; project: string;
    desktop: string; desktopHeight: number; phone: string; phoneHeight: number;
  }> = {
    'pagina-web': {
      line1: 'Páginas web',
      line2: 'hechas a medida',
      lead: 'Diseño y programo tu web desde cero, sin plantillas, para que más clientes te encuentren y te escriban. Una página, un sitio con menú o un sitio con una página por servicio.',
      ground: '#0c2235',
      project: 'LICEUM, cursos de cirugía en Cusco',
      desktop: '/assets/home/servicios/liceum.webp', desktopHeight: 3600,
      phone: '/assets/home/servicios/liceum-movil.webp', phoneHeight: 3400
    },
    'rediseno-paginas-web': {
      line1: 'Rediseño de',
      line2: 'tu web actual',
      lead: 'Tu web de siempre, puesta al día: una cara nueva, un camino más claro para que te escriban o hecha de nuevo conservando tu dirección.',
      ground: '#1b2a14',
      project: 'Yachay Tambo, retiros vivenciales',
      desktop: '/assets/home/servicios/yachaytambo.webp', desktopHeight: 3600,
      phone: '/assets/home/servicios/yachaytambo-movil.webp', phoneHeight: 3400
    },
    'digitalizacion-procesos': {
      line1: 'Software a medida',
      line2: 'para tu equipo',
      lead: 'El sistema con el que tu equipo trabaja cada día: registra, consulta y ve ingresos y gastos, hecho para cómo funciona tu negocio.',
      ground: '#073a37',
      project: 'Gestión OMED, sistema clínico y financiero',
      desktop: '/assets/home/servicios/gestion-omed.webp', desktopHeight: 900,
      phone: '/assets/home/servicios/gestion-omed-movil.webp', phoneHeight: 1688
    }
  };

  // Fondo del hero: bloques en % del hero. d = profundidad (cuánto se mueven con el cursor)
  private readonly heroBlockSets: Record<string, { kind: 'web' | 'redo' | 'system'; items: { x: number; y: number; w: number; h: number; d: number; dark?: boolean }[] }> = {
    // El esqueleto de una página: barra, portada, tarjetas y pie
    'pagina-web': {
      kind: 'web',
      items: [
        { x: -4, y: 12, w: 46, h: 5, d: 0.2 },
        { x: 44, y: 9, w: 62, h: 46, d: 0.5, dark: true },
        { x: -6, y: 60, w: 20, h: 26, d: 0.35 },
        { x: 16, y: 64, w: 20, h: 26, d: 0.6 },
        { x: 38, y: 68, w: 20, h: 26, d: 0.4, dark: true },
        { x: 62, y: 72, w: 42, h: 8, d: 0.25 },
        { x: 86, y: 3, w: 12, h: 4, d: 0.15 }
      ]
    },
    // Las mismas piezas, que cambian de lugar
    'rediseno-paginas-web': {
      kind: 'redo',
      items: [
        { x: -3, y: 14, w: 22, h: 22, d: 0.3 },
        { x: 21, y: 8, w: 22, h: 22, d: 0.5, dark: true },
        { x: 45, y: 12, w: 22, h: 22, d: 0.2 },
        { x: 69, y: 6, w: 22, h: 22, d: 0.45 },
        { x: 4, y: 62, w: 22, h: 22, d: 0.55, dark: true },
        { x: 28, y: 68, w: 22, h: 22, d: 0.25 },
        { x: 52, y: 64, w: 22, h: 22, d: 0.4 },
        { x: 76, y: 70, w: 22, h: 22, d: 0.35, dark: true }
      ]
    },
    // Paneles de un sistema que se encienden de a uno
    'digitalizacion-procesos': {
      kind: 'system',
      items: [
        { x: -4, y: 10, w: 14, h: 80, d: 0.2, dark: true },
        { x: 12, y: 10, w: 30, h: 16, d: 0.35 },
        { x: 44, y: 10, w: 30, h: 16, d: 0.45 },
        { x: 76, y: 10, w: 30, h: 16, d: 0.3 },
        { x: 12, y: 30, w: 46, h: 30, d: 0.5 },
        { x: 60, y: 30, w: 46, h: 30, d: 0.4, dark: true },
        { x: 12, y: 64, w: 62, h: 28, d: 0.3 },
        { x: 76, y: 64, w: 30, h: 28, d: 0.55 }
      ]
    }
  };

  get heroBlocks() {
    return this.heroBlockSets[this.service?.slug ?? ''] ?? this.heroBlockSets['pagina-web'];
  }

  get heroCopy() {
    return this.heroCopies[this.service?.slug ?? ''] ?? this.heroCopies['pagina-web'];
  }

  // Planes en pocas palabras: para qué sirve, qué recibes, tres puntos y el plazo
  private readonly planCopies: Record<string, { intro: string; plans: { forWho: string; deliver: string; items: string[]; time: string }[] }> = {
    'pagina-web': {
      intro: 'Precio final y sin pagos el primer año: dominio, hosting y SSL ya van incluidos. Pagas en 2 partes, 50% al empezar y 50% antes de publicar.',
      plans: [
        { forWho: 'Que te escriban', deliver: '1 página que se recorre al bajar', items: ['Tu oferta y un botón de WhatsApp', 'Dominio, hosting y SSL por 1 año', 'Lista para aparecer en Google'], time: 'Lista en 1 semana' },
        { forWho: 'Que te conozcan', deliver: '5 páginas con menú', items: ['Inicio, Nosotros, Servicios, Preguntas y Contacto', '3 correos con tu dominio', 'Tu ficha en Google Maps'], time: 'Lista en 1 a 2 semanas' },
        { forWho: 'Que elijan un servicio', deliver: 'Las 5 páginas + hasta 4 más', items: ['Una página por servicio, sede o equipo', '5 correos con tu dominio', 'Ves cuánta gente entra a tu web'], time: 'Lista en 2 a 3 semanas' }
      ]
    },
    'rediseno-paginas-web': {
      intro: 'Precio final. En los tres conservas tu dirección y van el hosting y el SSL por 1 año. Pagas en 2 partes, 50% al empezar y 50% antes de publicar.',
      plans: [
        { forWho: 'Verse profesional', deliver: 'Tu misma web, con cara nueva', items: ['Colores, letras y fotos nuevas', 'Se lee bien en el celular', 'Hosting y SSL por 1 año'], time: 'Lista en 1 semana' },
        { forWho: 'Que te escriban', deliver: 'Cara nueva y un camino más claro', items: ['Cambio qué ven primero y el botón para escribirte', 'No pierdes lo que ya tienes en Google', '3 correos con tu dominio'], time: 'Lista en 1 a 2 semanas' },
        { forWho: 'Cuando la actual ya no sirve', deliver: 'Tu web hecha de nuevo', items: ['Programada desde cero, con tus textos y fotos', 'No pierdes lo que ya tienes en Google', '5 correos con tu dominio'], time: 'Lista en 2 a 3 semanas' }
      ]
    },
    'digitalizacion-procesos': {
      intro: 'El mismo sistema en tres fases, con precio cerrado y sin pago por usuario. Empieza con un diagnóstico de S/ 600 que se descuenta si contratas.',
      plans: [
        { forWho: 'Dejar el Excel del día a día', deliver: 'El sistema del trabajo diario', items: ['Entra todo tu equipo, sin pago por usuario', 'Registran, buscan y ven un reporte', 'Servidor incluido el primer año'], time: 'Listo en 4 a 6 semanas' },
        { forWho: 'Ver también tus finanzas', deliver: 'Día a día + ingresos y gastos', items: ['Todo lo de Diario', 'Ingresos, gastos y reporte del dinero', 'El sistema y los datos son tuyos'], time: 'Listo en 2 a 3 meses' },
        { forWho: 'Otra sede, módulo o programa', deliver: 'Control + una extra a elegir', items: ['Todo lo de Control', 'Otra sede u otro módulo', 'O tus datos hacia un programa que ya usas'], time: 'El plazo se define al cotizar' }
      ]
    }
  };

  /** La línea de después de entregar: en Página web también dice cuánto cuesta renovar */
  get afterLine() {
    const slug = this.service?.slug;
    if (slug === 'digitalizacion-procesos') {
      return 'Después de entregar: 60 días de ajustes sin costo. Desde el segundo año, el servidor a S/ 900 al año.';
    }
    return 'Después de entregar: 30 días de ajustes sin costo. Desde el segundo año, dominio y hosting a S/ 450 al año.';
  }

  get planCopy() {
    return this.planCopies[this.service?.slug ?? ''] ?? this.planCopies['pagina-web'];
  }

  /* «Así se entiende»: un dibujo de lo que recibes. Cada bloque tiene un estado por plan:
     add = lo que suma este plan, on = ya viene incluido, off = no entra */
  private readonly explainers: Record<string, {
    legend: { add: string; on: string; off: string };
    groups: { title: string; tiles: { label: string; states: ('add' | 'on' | 'off')[] }[] }[];
    plans: { short: string; text: string }[];
  }> = {
    'pagina-web': {
      legend: { add: 'Lo que suma este plan', on: 'Ya viene incluido', off: 'No entra' },
      groups: [
        { title: 'Páginas con menú', tiles: [
          { label: 'Inicio', states: ['add', 'on', 'on'] },
          { label: 'Nosotros', states: ['off', 'add', 'on'] },
          { label: 'Servicios', states: ['off', 'add', 'on'] },
          { label: 'Preguntas', states: ['off', 'add', 'on'] },
          { label: 'Contacto', states: ['off', 'add', 'on'] }
        ] },
        { title: 'Páginas extra que tú eliges', tiles: [
          { label: 'Un servicio', states: ['off', 'off', 'add'] },
          { label: 'Otro servicio', states: ['off', 'off', 'add'] },
          { label: 'El equipo', states: ['off', 'off', 'add'] },
          { label: 'Una sede', states: ['off', 'off', 'add'] }
        ] },
        { title: 'Para que te encuentren y te escriban', tiles: [
          { label: 'Dominio, hosting y SSL por 1 año', states: ['add', 'on', 'on'] },
          { label: 'SEO básico', states: ['add', 'on', 'on'] },
          { label: 'Correos con tu dominio', states: ['off', 'add', 'on'] },
          { label: 'Ficha en Google Maps', states: ['off', 'add', 'on'] },
          { label: 'Ves cuánta gente entra', states: ['off', 'off', 'add'] }
        ] }
      ],
      plans: [
        { short: '1 página', text: 'Todo en una sola página que se recorre al bajar: tu oferta, por qué tú y un botón para escribirte.' },
        { short: '5 páginas con menú', text: 'Un menú arriba con Inicio, Nosotros, Servicios, Preguntas y Contacto, para que te conozcan.' },
        { short: '5 páginas + 4 extra', text: 'El Sitio completo y hasta 4 páginas más: un servicio, tu equipo o una sede, cada una con su propia página.' }
      ]
    },
    'rediseno-paginas-web': {
      legend: { add: 'Lo hago nuevo', on: 'Se queda igual', off: 'No se toca' },
      groups: [
        { title: 'Tu web actual', tiles: [
          { label: 'Colores, letras y fotos', states: ['add', 'add', 'add'] },
          { label: 'Se ve bien en el celular', states: ['add', 'add', 'add'] },
          { label: 'Qué se ve primero', states: ['off', 'add', 'add'] },
          { label: 'Botón para escribirte', states: ['off', 'add', 'add'] },
          { label: 'El código', states: ['off', 'off', 'add'] },
          { label: 'Tus textos y fotos', states: ['on', 'on', 'add'] },
          { label: 'Tu dirección web', states: ['on', 'on', 'on'] }
        ] },
        { title: 'Además', tiles: [
          { label: 'Hosting y SSL por 1 año', states: ['add', 'add', 'add'] },
          { label: 'Tu lugar en Google', states: ['on', 'on', 'on'] },
          { label: 'Correos con tu dominio', states: ['off', 'add', 'add'] }
        ] }
      ],
      plans: [
        { short: 'Cara nueva', text: 'Tus páginas y textos se quedan. Cambio cómo se ve para que no te dé vergüenza mandar el link.' },
        { short: 'Cara nueva + otro camino', text: 'Además de la cara nueva, ordeno lo que ven primero y dejo a la vista el botón para escribirte.' },
        { short: 'Hecha de nuevo', text: 'La programo desde cero, paso los textos y fotos que sirven y conservas tu dirección.' }
      ]
    },
    'digitalizacion-procesos': {
      legend: { add: 'Lo que suma esta fase', on: 'Ya viene incluido', off: 'No entra' },
      groups: [
        { title: 'El día a día', tiles: [
          { label: 'Usuarios del equipo', states: ['add', 'on', 'on'] },
          { label: 'Registro del trabajo', states: ['add', 'on', 'on'] },
          { label: 'Búsqueda', states: ['add', 'on', 'on'] },
          { label: 'Reporte del trabajo', states: ['add', 'on', 'on'] }
        ] },
        { title: 'Las finanzas', tiles: [
          { label: 'Ingresos', states: ['off', 'add', 'on'] },
          { label: 'Gastos', states: ['off', 'add', 'on'] },
          { label: 'Reporte del dinero', states: ['off', 'add', 'on'] }
        ] },
        { title: 'Una extra (eliges una)', tiles: [
          { label: 'Otra sede', states: ['off', 'off', 'add'] },
          { label: 'Otro módulo', states: ['off', 'off', 'add'] },
          { label: 'Conexión a otro programa', states: ['off', 'off', 'add'] }
        ] },
        { title: 'En las tres fases', tiles: [
          { label: 'Sin pago por usuario', states: ['add', 'on', 'on'] },
          { label: 'Servidor 1 año', states: ['add', 'on', 'on'] },
          { label: 'El sistema y los datos son tuyos', states: ['add', 'on', 'on'] }
        ] }
      ],
      plans: [
        { short: 'El día a día', text: 'Tu equipo entra con usuario, registra lo que hace cada día y lo encuentra después.' },
        { short: 'Día a día + finanzas', text: 'Lo de Diario, y además ingresos, gastos y un reporte para ver cómo va el dinero.' },
        { short: 'Control + una extra', text: 'Lo de Control y una extra que eliges al cotizar: otra sede, otro módulo o conectar otro programa.' }
      ]
    }
  };

  get explainer() {
    return this.explainers[this.service?.slug ?? ''] ?? this.explainers['pagina-web'];
  }

  /** "SITIO PRO" → "Sitio Pro" */
  planName(name: string): string {
    return name.toLowerCase().split(' ').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  }

  scrollToPlans(event: Event) {
    event.preventDefault();
    document.getElementById('planes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  getServiceHeroImage(): string {
    return this.service?.heroImage ?? '/assets/services/pagina web.webp';
  }

  getServiceHeroBackground(): string {
    return `url("${encodeURI(this.getServiceHeroImage())}")`;
  }

  // ----- Helpers de imágenes por sección -----
  getPlanImage(slug: string, index: number): string {
    return `/assets/services/planes/${slug}-${index + 1}.webp`;
  }

  /** El precio ya va en la cabecera, así que su fila sobra */
  get compareRows() {
    return (this.service?.plansComparison ?? []).filter(row => !/^precio/i.test(row.label.trim()));
  }

  /* La comparación, ordenada por tema para leerla en bloques */
  private readonly compareGroupLabels: Record<string, { title: string; labels: string[] }[]> = {
    'pagina-web': [
      { title: 'Lo que recibes', labels: ['Qué te entrego', 'Para qué sirve', '¿Hay menú para cambiar de página?', '¿Un servicio puede tener su propia página?', '¿Tú editas la web solo?'] },
      { title: 'Dominio, correos y Google', labels: ['Dominio, hosting y SSL', 'Correos con tu dominio', 'Aparecer en Google', '¿Ves cuánta gente entra?'] },
      { title: 'Uso y plazo', labels: ['¿Sirve para un anuncio?', 'Cuándo está lista'] }
    ],
    'rediseno-paginas-web': [
      { title: 'El trabajo', labels: ['Qué te entrego', 'Para qué sirve', '¿Se conservan tus páginas?', '¿Cambio qué ven primero?', '¿La armo de nuevo?', '¿Paso textos y fotos a código nuevo?'] },
      { title: 'Hosting, correos y Google', labels: ['Hosting y SSL', '¿Sigues apareciendo en Google?', 'Correos con tu dominio', '¿Ves cuánta gente entra?'] },
      { title: 'Antes de elegir', labels: ['Si no tienes web'] }
    ],
    'digitalizacion-procesos': [
      { title: 'El sistema', labels: ['Qué te entrego', 'Para qué sirve', '¿El equipo registra el trabajo del día?', '¿Pueden buscarlo después?', '¿Hay ingresos y gastos?', '¿Tú ves un reporte de ingresos y gastos?'] },
      { title: 'Crecer', labels: ['¿Otra sede?', '¿Otro módulo?', '¿Los datos van a otro programa?'] },
      { title: 'Costos y propiedad', labels: ['Servidor', '¿Pagas por usuario?'] }
    ]
  };

  private compareGroupsCache?: { service: ServicioConfig | null | undefined; groups: { title: string; rows: ServicioPlanComparisonRow[] }[] };

  /** Se calcula una vez por servicio, para que la tabla no se vuelva a dibujar en cada ciclo */
  get compareGroups(): { title: string; rows: ServicioPlanComparisonRow[] }[] {
    const cache = this.compareGroupsCache;
    if (cache && cache.service === this.service) return cache.groups;
    const groups = this.buildCompareGroups();
    this.compareGroupsCache = { service: this.service, groups };
    return groups;
  }

  private buildCompareGroups(): { title: string; rows: ServicioPlanComparisonRow[] }[] {
    const rows = this.compareRows;
    const plan = this.compareGroupLabels[this.service?.slug ?? ''];
    if (!plan) return [{ title: 'Detalles', rows }];
    const used = new Set<ServicioPlanComparisonRow>();
    const groups = plan.map(group => {
      const picked = group.labels
        .map(label => rows.find(row => row.label === label))
        .filter((row): row is ServicioPlanComparisonRow => !!row);
      picked.forEach(row => used.add(row));
      return { title: group.title, rows: picked };
    });
    const rest = rows.filter(row => !used.has(row));
    if (rest.length) groups[groups.length - 1].rows.push(...rest);
    return groups.filter(group => group.rows.length);
  }

  compareHeader(index: number): string {
    const headers = this.service?.plansComparisonHeaders;
    const fromHeaders = [headers?.start, headers?.pro, headers?.premium][index];
    return fromHeaders || this.planName(this.service?.plans?.[index]?.name ?? '');
  }

  /** «Sí, hasta 4» se muestra como una marca y «hasta 4»; «No» como una raya */
  compareCell(value: string | boolean): { kind: 'yes' | 'no' | 'text'; text: string } {
    if (value === true) return { kind: 'yes', text: '' };
    if (value === false) return { kind: 'no', text: '' };
    const raw = String(value ?? '').trim();
    const match = raw.match(/^(Sí|No)(?:\s*[,(]\s*(.*?)\)?)?$/);
    if (match) {
      const rest = (match[2] ?? '').trim();
      return { kind: match[1] === 'Sí' ? 'yes' : 'no', text: rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : '' };
    }
    return { kind: 'text', text: raw };
  }

  closeCompare(details: HTMLDetailsElement) {
    const top = details.getBoundingClientRect().top + window.scrollY - 140;
    details.open = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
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
}