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

  /** Las tres capas del hero: lo que se ve, el código y el servidor */
  readonly layers = [
    { kind: 'design', name: 'Diseño', file: 'liceum.pe' },
    { kind: 'code', name: 'Código', file: 'nosotros.component.ts' },
    { kind: 'server', name: 'Servidor', file: 'deploy' }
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
      points: ['Código propio, sin plantillas', 'Entregas por etapas', 'Avances por escrito']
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
      title: 'Código a medida',
      description: 'Desarrollo desde cero, sin plantillas ni WordPress. Mejor rendimiento, más seguridad y un diseño que es solo tuyo.',
      practice: 'Angular, React o Python, según lo que pida tu proyecto.'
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

  /** Tecnologías: la capa de código es un editor con un ejemplo corto por lenguaje */
  readonly codeTabs = [
    { name: 'Angular', file: 'hero.component.ts', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angular/angular-original.svg',
      code: '@Component({ selector: "app-hero", standalone: true })\nexport class HeroComponent {\n  readonly title = signal("Hola, soy Juan Diego");\n}' },
    { name: 'React', file: 'Contacto.tsx', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg',
      code: 'export function Contacto() {\n  const [enviado, setEnviado] = useState(false);\n  return <button onClick={() => setEnviado(true)}>Escríbeme</button>;\n}' },
    { name: 'TypeScript', file: 'proyectos.ts', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
      code: 'type Proyecto = { cliente: string; pais: "PE" | "SV" | "BO" };\n\nconst activos: Proyecto[] = proyectos.filter(p => p.activo);' },
    { name: 'JavaScript', file: 'cotizar.js', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg',
      code: 'const form = document.querySelector("form");\n\nform.addEventListener("submit", enviarCotizacion);' },
    { name: 'Python', file: 'main.py', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg',
      code: '@app.post("/cotizaciones")\nasync def crear(cotizacion: Cotizacion):\n    return await db.guardar(cotizacion)' }
  ];
  readonly activeCode = signal(0);
  codePaused = false;

  readonly designTools = [
    { name: 'Figma', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg' },
    { name: 'Tailwind CSS', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg' },
    { name: 'Angular Material', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angularmaterial/angularmaterial-original.svg' }
  ];

  readonly serverTools = [
    { name: 'Node.js', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg' },
    { name: 'FastAPI', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg' },
    { name: 'MySQL', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg' },
    { name: 'PostgreSQL', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg' },
    { name: 'MongoDB', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg' },
    { name: 'Firebase', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/firebase/firebase-plain.svg' },
    { name: 'Git', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg' }
  ];

  /** La barra de progreso del editor avisa cuando termina y pasa a la siguiente pestaña */
  nextCode() {
    this.activeCode.set((this.activeCode() + 1) % this.codeTabs.length);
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
