import { Component, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, NgZone, ElementRef, HostBinding, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { initNosotrosGsapAnimations } from './nosotros-gsap-animations';
import { SITE_OWNER } from '../../core/seo/site.config';


@Component({
  selector: 'app-nosotros',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './nosotros.component.html',
  styleUrl: './nosotros.component.css'
})
export class NosotrosComponent implements AfterViewInit, OnDestroy {
  @HostBinding('class.gsap-enabled') gsapEnabled = false;

  sectionVisible = {
    historia: false,
    purpose: false,
    valores: false,
    tech: false
  };

  ctaVisible = false;
  ctaMagnetX = 0;
  ctaMagnetY = 0;
  ctaMagnetActive = false;
  private ctaMagnetRect: DOMRect | null = null;

  readonly owner = SITE_OWNER;

  /** Las tres capas del hero: escucho, propongo y entrego (pos 0 queda arriba de la pila) */
  readonly layers = [
    { kind: 'server', name: 'Escucho', file: 'WhatsApp', pos: 2 },
    { kind: 'code', name: 'Propongo', file: 'propuesta.pdf', pos: 1 },
    { kind: 'design', name: 'Entrego', file: 'liceum.pe', pos: 0 }
  ];
  activeLayer: number | null = null;

  /** Mi historia: trayectoria y certificaciones tomadas del CV */
  readonly timeline = [
    { when: '2023', title: 'Empiezo Ingeniería de Software', text: 'En la Universidad Peruana de Ciencias Aplicadas (UPC). Hoy curso el 8.º ciclo.', next: false },
    { when: 'Abr 2024', title: 'Asistente de TI en la Clínica OMED', text: 'Medio tiempo y remoto, para un centro oncológico con sedes en Cusco y Tacna.', next: false },
    { when: 'Ago 2025', title: 'Fundo NeoWeb', text: 'Mi emprendimiento de desarrollo web y marketing digital. Lo llevo solo, de los requerimientos al soporte.', next: false },
    { when: '2026', title: 'Investigo visión computacional', text: 'Mi trabajo de bachiller en la UPC: una app que detecta jugadores, balón y acciones técnicas en videos de vóley.', next: false },
    { when: '2027', title: 'Egreso de la carrera', text: 'Termino Ingeniería de Software en el ciclo 2027-2.', next: true }
  ];

  readonly certifications = [
    { name: 'Google Cybersecurity Professional Certificate', by: 'Google', year: '2025' },
    { name: 'Blockchain y Smart Contracts', by: 'University at Buffalo', year: '2025' },
    { name: 'Marketing en redes sociales de Meta', by: 'Meta', year: '2025' },
    { name: 'Doing Business in China', by: 'The Chinese University of Hong Kong', year: '2025' },
    { name: 'IA Generativa', by: 'IBM', year: '2024' },
    { name: 'Scrum Master Certification', by: 'LearnQuest', year: '2024' },
    { name: 'Python for Everybody', by: 'University of Michigan', year: '2024' }
  ];

  /** Misión y visión: cada frase va partida en palabras para encenderlas una por una al bajar */
  readonly missionVision = [
    {
      title: 'Misión',
      when: 'Lo que hago hoy',
      words: 'Darle a cada negocio una web o un sistema hecho a su medida, rápido y claro, y que hable directo conmigo de principio a fin.'.split(' '),
      points: ['Hecho a medida, sin plantillas', 'Entregas por etapas', 'Avances por escrito']
    },
    {
      title: 'Visión',
      when: 'Hacia dónde voy',
      words: 'Ser el desarrollador de confianza de las pymes del Perú y de más allá: relaciones largas y resultados que se puedan medir.'.split(' '),
      points: ['Relaciones a largo plazo', 'Resultados medibles', 'Clientes dentro y fuera del Perú']
    }
  ];

  /** Cómo trabajo: los cuatro principios, cada uno con lo que significa en la práctica */
  readonly values = [
    {
      title: 'Trato directo',
      description: 'Hablas conmigo, no con un intermediario. Quien escucha lo que necesitas es quien lo programa.',
      practice: 'Por WhatsApp, correo o videollamada, como prefieras.'
    },
    {
      title: 'Soluciones a medida',
      description: 'Primero entiendo cómo funciona tu negocio y después te propongo lo que de verdad te sirve, no un paquete genérico.',
      practice: 'Si algo no te hace falta, te lo digo antes de empezar.'
    },
    {
      title: 'Rapidez y eficiencia',
      description: 'Entrego proyectos de calidad en tiempos razonables, sin descuidar los detalles.',
      practice: 'Una web informativa está lista en 1 a 3 semanas.'
    },
    {
      title: 'Soporte cercano',
      description: 'Te acompaño después de la entrega con mejoras, ajustes y soporte técnico cuando lo necesites.',
      practice: 'Me escribes al mismo número de siempre.'
    }
  ];

  /** Reloj de Cómo trabajo: la hora de Lima y, en el navegador, la del visitante */
  readonly limaTime = signal(this.readLimaTime());
  readonly yourTime = signal('Coordinamos reuniones en tu zona horaria, estés donde estés.');
  private clockTimer?: ReturnType<typeof setInterval>;

  /** Tecnologías: cada situación sigue el orden real, preguntar, proponer y recién elegir herramientas */
  readonly needs = [
    {
      need: 'Quiero que me encuentren en Google',
      ask: ['¿Qué busca tu cliente cuando necesita lo que vendes?', '¿Por dónde te contactan hoy?'],
      title: 'Una web rápida, pensada para aparecer en Google',
      text: 'Una página a medida que carga rápido en el celular, explica bien lo que ofreces y lleva cada visita a escribirte por WhatsApp.',
      tools: ['Figma', 'Angular', 'Tailwind CSS']
    },
    {
      need: 'Los pedidos por WhatsApp se me pierden',
      ask: ['¿Cuántos pedidos recibes en un día normal?', '¿Quién los atiende y dónde los anota hoy?'],
      title: 'Un sistema de pedidos a tu medida',
      text: 'Cada pedido queda registrado con su estado, ves en un panel qué falta entregar y tu cliente recibe la confirmación sin que la escribas a mano.',
      tools: ['React', 'Node.js', 'MongoDB']
    },
    {
      need: 'Llevo el negocio en Excel y ya no me alcanza',
      ask: ['¿Qué datos anotas cada día?', '¿Qué reporte te gustaría tener sin armarlo a mano?'],
      title: 'Un sistema de gestión hecho para tu negocio',
      text: 'Inventario, ventas y clientes en un solo lugar, con los reportes que hoy armas a mano listos en un clic.',
      tools: ['Angular', 'Python', 'FastAPI', 'PostgreSQL']
    },
    {
      need: 'Mi web está vieja y no me trae clientes',
      ask: ['¿Qué es lo que más te preguntan tus clientes?', '¿Qué parte de tu web ya no te representa?'],
      title: 'Un rediseño enfocado en conseguir contactos',
      text: 'Rehago la web con tu marca de hoy y ordeno la información según lo que buscan tus clientes, para que te escriban más.',
      tools: ['Figma', 'Angular', 'Tailwind CSS', 'Firebase']
    }
  ];
  readonly activeNeed = signal(0);

  readonly allTools = ['Figma', 'Tailwind CSS', 'Angular Material', 'Angular', 'React', 'TypeScript', 'JavaScript', 'Python', 'Node.js', 'FastAPI', 'MySQL', 'PostgreSQL', 'MongoDB', 'Firebase', 'Git'];

  private readonly toolIcons: Record<string, string> = {
    'Figma': 'figma/figma-original', 'Tailwind CSS': 'tailwindcss/tailwindcss-original',
    'Angular Material': 'angularmaterial/angularmaterial-original', 'Angular': 'angular/angular-original',
    'React': 'react/react-original', 'TypeScript': 'typescript/typescript-original',
    'JavaScript': 'javascript/javascript-original', 'Python': 'python/python-original',
    'Node.js': 'nodejs/nodejs-original', 'FastAPI': 'fastapi/fastapi-original',
    'MySQL': 'mysql/mysql-original', 'PostgreSQL': 'postgresql/postgresql-original',
    'MongoDB': 'mongodb/mongodb-original', 'Firebase': 'firebase/firebase-plain', 'Git': 'git/git-original'
  };

  toolImage(name: string) {
    return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/' + this.toolIcons[name] + '.svg';
  }

  private sectionObserver?: IntersectionObserver;
  private gsapCleanup: (() => void) | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private ngZone: NgZone,
    private host: ElementRef<HTMLElement>
  ) {}

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.tickClock();
    this.clockTimer = setInterval(() => this.tickClock(), 10000);

    if (this.prefersReducedMotion()) {
      this.revealAllInstant();
      return;
    }

    this.gsapEnabled = true;
    this.ngZone.runOutsideAngular(() => {
      this.gsapCleanup = initNosotrosGsapAnimations(this.host.nativeElement, {
        onHistoriaComplete: () => this.ngZone.run(() => {
          this.sectionVisible.historia = true;
        }),
        onPurposeComplete: () => this.ngZone.run(() => {
          this.sectionVisible.purpose = true;
        }),
        onValoresComplete: () => this.ngZone.run(() => {
          this.sectionVisible.valores = true;
        }),
        onTechComplete: () => this.ngZone.run(() => {
          this.sectionVisible.tech = true;
        }),
        onCtaComplete: () => this.ngZone.run(() => {
          this.ctaVisible = true;
        })
      });
    });
  }

  ngOnDestroy() {
    this.sectionObserver?.disconnect();
    if (this.clockTimer) clearInterval(this.clockTimer);
    if (this.gsapCleanup) {
      this.gsapCleanup();
      this.gsapCleanup = null;
    }
  }

  private readLimaTime() {
    const parts = new Intl.DateTimeFormat('es-PE', {
      timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const get = (type: string) => parts.find(p => p.type === type)?.value ?? '00';
    return { hh: get('hour'), mm: get('minute') };
  }

  /** Actualiza la hora de Lima y compara con la zona horaria del visitante (Lima es GMT-5 todo el año) */
  private tickClock() {
    this.limaTime.set(this.readLimaTime());

    const now = new Date();
    const diffMin = -now.getTimezoneOffset() - (-300);
    if (diffMin === 0) {
      this.yourTime.set('Estás en mi misma zona horaria: trabajamos a la misma hora.');
      return;
    }

    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const city = zone.includes('/') ? zone.split('/').pop()!.replace(/_/g, ' ') : '';
    const yours = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const abs = Math.abs(diffMin);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    const gap = (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m ? m + ' min' : '');
    const where = city ? 'En ' + city : 'Donde estás';
    this.yourTime.set(where + ' son las ' + yours + ', ' + gap + (diffMin > 0 ? ' más' : ' menos') + ' que en Lima. Coordinamos en tu horario.');
  }

  private prefersReducedMotion(): boolean {
    return typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private revealAllInstant() {
    this.sectionVisible.historia = true;
    this.sectionVisible.purpose = true;
    this.sectionVisible.valores = true;
    this.sectionVisible.tech = true;
    this.ctaVisible = true;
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
