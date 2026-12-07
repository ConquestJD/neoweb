import { Component, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, NgZone, ElementRef, HostBinding } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { initNosotrosGsapAnimations } from './nosotros-gsap-animations';
import { SITE_OWNER } from '../../core/seo/site.config';

type StoryWork = { name: string; where: string; text: string; image: string; link: string };
type StoryChapter = { year: string; place: string; title: string; text: string; work: StoryWork[]; sites: string[] };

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

  /** Mi historia: tres capítulos tomados del CV */
  readonly story: StoryChapter[] = [
    {
      year: '2023',
      place: 'Lima',
      title: 'Empiezo Ingeniería de Software',
      text: 'Entro a la Universidad Peruana de Ciencias Aplicadas (UPC). Hoy curso el 8.º ciclo y egreso en 2027.',
      work: [],
      sites: []
    },
    {
      year: '2025',
      place: 'Cusco, Tacna y Abancay',
      title: 'Abro NeoWeb',
      text: 'En diciembre empiezo a hacer webs y sistemas con código real, sin plantillas ni WordPress. Llevo cada proyecto solo: requerimientos con el cliente, diseño, frontend, backend, despliegue y soporte.',
      work: [
        {
          name: 'Gestión OMED',
          where: 'Clínica en Cusco y Tacna',
          text: 'El sitio web de la clínica y un sistema interno para consultas, cirugías, pagos y recursos humanos.',
          image: '/assets/portfolio/scrolls-hd/gestion-financiera.webp',
          link: '/portafolio/omed-financial'
        },
        {
          name: 'Santa María Laura',
          where: 'Colegio en Abancay',
          text: 'Sitio institucional y portal académico con cuentas para administradores, docentes, alumnos y padres. La asistencia se marca con un código de barras propio de cada alumno.',
          image: '/assets/portfolio/scrolls-hd/portal-sml.webp',
          link: '/portafolio/sml-portal'
        },
        {
          name: 'LICEUM',
          where: 'Instituto de cirugía laparoscópica, Cusco',
          text: 'El sitio web del instituto. Ahora construyo su panel de administración y el portal de alumnos.',
          image: '/assets/portfolio/scrolls-hd/liceum.webp',
          link: '/portafolio/liceum'
        },
        {
          name: 'Prospección comercial',
          where: 'Herramienta propia',
          text: 'Una app con Google Places que encuentra negocios sin página web en el Perú, filtra por departamento, provincia y distrito, quita duplicados y exporta la lista a CSV.',
          image: '',
          link: ''
        }
      ],
      sites: []
    },
    {
      year: 'Hoy',
      place: 'Lima, remoto a todo el Perú',
      title: '8 proyectos en producción',
      text: 'Sigo estudiando y sigo trabajando solo: hablas directo conmigo desde la primera reunión hasta el soporte. Estos sitios están en línea; los sistemas internos de OMED y del colegio son privados para cada cliente.',
      work: [],
      sites: ['oncomed.pe', 'liceum.pe', 'santamarialaura.edu.pe', 'iac.pe', 'yachaytambo.pe', 'hombreuniversal.com']
    }
  ];

  missionVision = [
    {
      title: 'Misión',
      description: 'Darle a cada negocio una presencia digital profesional, rápida y clara, con código a medida y un trato cercano que entienda sus objetivos reales.',
      points: ['Desarrollo accesible y a medida', 'Enfoque en conversión']
    },
    {
      title: 'Visión',
      description: 'Convertirme en el desarrollador de confianza de pymes y emprendedores que buscan resultados medibles y un sitio que de verdad trabaje por su negocio.',
      points: ['Relaciones a largo plazo', 'Resultados reales']
    }
  ];

  values = [
    {
      icon: 'handshake',
      title: 'Trato directo',
      description: 'Hablas conmigo, no con un intermediario. Comunicación clara y decisiones rápidas en todo el proyecto.'
    },
    {
      icon: 'code',
      title: 'Código a medida',
      description: 'Desarrollo desde cero con código real, sin plantillas ni WordPress. Mejor rendimiento, seguridad y diseño único.'
    },
    {
      icon: 'speed',
      title: 'Rapidez y eficiencia',
      description: 'Entrego proyectos de calidad en tiempos razonables, manteniendo siempre la atención al detalle.'
    },
    {
      icon: 'support',
      title: 'Soporte cercano',
      description: 'Te acompaño después de la entrega con mejoras, ajustes y soporte técnico cuando lo necesites.'
    }
  ];

  technologies = [
    { name: 'Angular', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angularjs/angularjs-original.svg', icon: 'code' },
    { name: 'React', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg', icon: 'code' },
    { name: 'TypeScript', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg', icon: 'code' },
    { name: 'JavaScript', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg', icon: 'code' },
    { name: 'Node.js', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg', icon: 'code' },
    { name: 'Python', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg', icon: 'code' },
    { name: 'FastAPI', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg', icon: 'code' },
    { name: 'MySQL', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg', icon: 'code' },
    { name: 'PostgreSQL', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg', icon: 'code' },
    { name: 'MongoDB', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg', icon: 'code' },
    { name: 'TailwindCSS', image: 'https://api.iconify.design/devicon:tailwindcss.svg?color=%2306b6d4', icon: 'code' },
    { name: 'Angular Material', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/materialui/materialui-original.svg', icon: 'code' },
    { name: 'Firebase', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/firebase/firebase-plain.svg', icon: 'code' },
    { name: 'Git', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg', icon: 'code' },
    { name: 'Figma', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg', icon: 'code' }
  ];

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
    if (this.gsapCleanup) {
      this.gsapCleanup();
      this.gsapCleanup = null;
    }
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
