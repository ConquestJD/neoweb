import { Component, OnInit, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, ChangeDetectorRef, NgZone, ElementRef, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { initPortafolioSeleccionadoGsapAnimations } from './portafolio-seleccionado-gsap-animations';
import { SERVICIOS } from '../servicios/servicios.data';
import { SITE_PHONE } from '../../core/seo/site.config';

interface Project {
  id: string;
  title: string;
  category: string;
  heroColor: string;
  imageUrl: string;
  imageUrl2: string;
  imageUrl3?: string;
  galleryImages?: string[];
  description: string;
  technologies: string[];
  technologyImages?: string[];
  features: string[];
  serviceType: 'landing-page' | 'pagina-web' | 'full-digital' | 'digitalizacion-procesos';
  results: {
    title: string;
    metrics: Array<{ label: string; value: string; icon: string }>;
    businessImpact: string[];
    problem: string;
    solution: string;
    websiteUrl: string;
    type: string;
  };
}

type StackVisual =
  | { kind: 'screens'; src: string; mobile: string; alt: string }
  | { kind: 'shot'; src: string; alt: string }
  | { kind: 'search'; query: string; site: string; url: string; title: string; desc: string };

interface Investment {
  planName: string;
  serviceName: string;
  serviceSlug: string;
  price: string;
  fromPrice: boolean;
  summary: string;
  includes: string[];
  extras: Array<{ text: string; included: boolean }>;
  time: string;
  guaranteeLabel: string;
  guarantee: string;
  payment: string;
  team: boolean;
}

interface StackGroup {
  name: string;
  note: string;
  compact: boolean;
  visual: StackVisual | null;
  items: Array<{ name: string; purpose: string }>;
}

interface RelatedCase {
  id: string;
  title: string;
  category: string;
  type: string;
  color: string;
  shot: string;
  mobile: string | null;
}

@Component({
  selector: 'app-portafolio-seleccionado',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './portafolio-seleccionado.component.html',
  styleUrl: './portafolio-seleccionado.component.css'
})
export class PortafolioSeleccionadoComponent implements OnInit, AfterViewInit, OnDestroy {
  /** Clase directa en el host: cambiarla tras revisar la vista no dispara NG0100 */
  private readonly gsapHost = inject(ElementRef<HTMLElement>);
  private gsapOn = false;
  get gsapEnabled() { return this.gsapOn; }
  set gsapEnabled(value: boolean) {
    this.gsapOn = value;
    this.gsapHost.nativeElement.classList.toggle('gsap-enabled', value);
  }

  project: Project | null = null;
  showPage = true;
  /** Más casos: el resto del portafolio, empezando por el siguiente proyecto */
  relatedCases: RelatedCase[] = [];
  activeCase = 0;
  readonly whatsappUrl = `https://wa.me/${SITE_PHONE.replace(/\D/g, '')}?text=${encodeURIComponent('Hola Juan Diego, tengo una duda sobre mi web.')}`;
  sectionVisible: Record<string, boolean> = {};
  ctaVisible = false;

  private routeSub?: Subscription;
  private sectionObserver?: IntersectionObserver;
  private destroyed = false;
  private isFirstProjectLoad = true;
  private gsapCleanup: (() => void) | null = null;

  allProjects: Project[] = [
    {
      id: 'liceum',
      title: 'LICEUM',
      category: 'Centro de Investigación Médica',
      heroColor: '#0B2748',
      imageUrl: 'assets/portfolio/liceum-inicio-v2.webp',
      imageUrl2: 'assets/portfolio/liceum-cursos-v2.webp',
      imageUrl3: 'assets/portfolio/liceum-curso-seleccionado-v2.webp',
      galleryImages: [
        'assets/portfolio/galeria/liceum-inicio-v2.webp',
        'assets/portfolio/galeria/liceum-cursos-v2.webp',
        'assets/portfolio/galeria/liceum-agenda-v2.webp',
        'assets/portfolio/galeria/liceum-curso-seleccionado-v2.webp',
        'assets/portfolio/galeria/liceum-quienes-somos-v2.webp'
      ],
      description: 'Plataforma institucional y comercial para cursos médicos, inscripciones y comunicación académica.',
      technologies: ['Angular 19', 'TypeScript', 'Angular Material', 'FastAPI', 'Python', 'MySQL', 'Izipay API'],
      technologyImages: [
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angularjs/angularjs-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg'
      ],
      features: [
        'Sistema de inscripciones online',
        'Pasarela de pagos integrada',
        'Panel administrativo completo',
        'Gestión de cursos y eventos',
        'Multi-idioma (Español/Inglés)',
        'Optimización SEO avanzada',
        'Diseño responsive completo',
        'Integración con redes sociales'
      ],
      serviceType: 'full-digital',
      results: {
        title: 'Transformación Digital en Medicina',
        metrics: [
          { label: 'Aumento en Consultas', value: '+100%', icon: 'trending_up' },
          { label: 'Alcance Internacional', value: 'Multi-país', icon: 'public' },
          { label: 'Inscripciones Online', value: '100%', icon: 'online_prediction' },
          { label: 'Dominio Profesional', value: 'liceum.pe', icon: 'domain' }
        ],
        businessImpact: [
          'Digitalización completa del proceso de inscripción',
          'Mayor alcance internacional (El Salvador, Bolivia)',
          'Fortalecimiento institucional como centro de referencia',
          'Optimización del flujo administrativo con automatización'
        ],
        problem: 'LICEUM necesitaba presencia digital profesional para promocionar sus cursos de cirugía mínimamente invasiva y facilitar las inscripciones online.',
        solution: 'Desarrollé una plataforma web completa con sistema de pagos integrado, permitiendo inscripciones online y mayor alcance internacional.',
        websiteUrl: 'https://www.liceum.pe',
        type: 'Plataforma Web'
      }
    },
    {
      id: 'omed',
      title: 'OMED',
      category: 'Clínica Especializada',
      heroColor: '#0A5C63',
      imageUrl: 'assets/portfolio/omed-inicio.webp',
      imageUrl2: 'assets/portfolio/omed-especialidades-medicas.webp',
      imageUrl3: 'assets/portfolio/omed-sobre-nosotros.webp',
      galleryImages: [
        'assets/portfolio/galeria/omed-inicio.webp',
        'assets/portfolio/galeria/omed-trayectoria.webp',
        'assets/portfolio/galeria/omed-especialidades-medicas.webp',
        'assets/portfolio/galeria/omed-sede-cusco.webp',
        'assets/portfolio/galeria/omed-staff-medico.webp'
      ],
      description: 'Sitio web médico para presentar sedes, especialidades y rutas claras de contacto para pacientes.',
      technologies: ['Angular', 'TypeScript', 'HTML5', 'CSS3', 'Angular Material', 'SEO On-Page'],
      technologyImages: [
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angularjs/angularjs-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg'
      ],
      features: [
        '15+ páginas personalizadas',
        'Diseño moderno y profesional',
        'Optimización SEO completa',
        'Formularios de contacto avanzados',
        'Galería de imágenes',
        'Perfiles del equipo médico',
        'Información de servicios detallada',
        'Diseño responsive'
      ],
      serviceType: 'pagina-web',
      results: {
        title: 'Presencia Digital Profesional',
        metrics: [
          { label: 'Visibilidad Google', value: 'Mejorada', icon: 'search' },
          { label: 'Posicionamiento Local', value: 'Cusco/Tacna', icon: 'location_on' },
          { label: 'Vistas del Sitio', value: '15+', icon: 'visibility' },
          { label: 'Web Médica', value: 'OMED', icon: 'domain' }
        ],
        businessImpact: [
          'Mayor visibilidad en Google y mejor posicionamiento local',
          'Refuerzo de imagen institucional con diseño moderno y confiable',
          'Mayor captación de pacientes con canales de contacto accesibles',
          'Transparencia y confianza al mostrar perfiles del staff médico'
        ],
        problem: 'Oncomed necesitaba modernizar su presencia digital y mejorar la comunicación con pacientes mediante una interfaz profesional.',
        solution: 'Desarrollé un sitio web moderno, optimizado para buscadores y responsive, consolidando la presencia digital profesional.',
        websiteUrl: '#',
        type: 'Sitio Web Profesional'
      }
    },
    {
      id: 'omed-financial',
      title: 'Gestión Financiera OMED',
      category: 'Clínica OMED · Cusco y Tacna',
      heroColor: '#0B3D45',
      imageUrl: 'assets/portfolio/scrolls-hd/gestion-financiera.webp',
      imageUrl2: 'assets/portfolio/scrolls-hd/gestion-financiera.webp',
      imageUrl3: 'assets/portfolio/scrolls-hd/gestion-financiera.webp',
      galleryImages: [
        'assets/portfolio/scrolls-hd/gestion-financiera.webp'
      ],
      description: 'Sistema web interno para la administración financiera, médica y operativa de la Clínica OMED.',
      technologies: ['Angular 19', 'TypeScript', 'RxJS', 'Chart.js', 'Angular Material', 'REST API', 'JWT Auth', 'MySQL', 'jsPDF', 'xlsx'],
      technologyImages: [
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angularjs/angularjs-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg'
      ],
      features: [
        'Dashboard interactivo con gráficos',
        'Gestión financiera completa',
        'Control de caja chica',
        'Gestión de pacientes',
        'Reportes automáticos',
        'Múltiples sedes conectadas',
        'Sistema de autenticación seguro',
        'Exportación de reportes (PDF/Excel)'
      ],
      serviceType: 'digitalizacion-procesos',
      results: {
        title: 'Automatización Total de Procesos',
        metrics: [
          { label: 'Procesos Automatizados', value: '100%', icon: 'auto_awesome' },
          { label: 'Sedes Conectadas', value: 'Cusco/Tacna', icon: 'business' },
          { label: 'Módulos Integrados', value: '8+', icon: 'view_module' },
          { label: 'Control Financiero', value: 'Tiempo Real', icon: 'account_balance' }
        ],
        businessImpact: [
          'Automatización total de procesos internos eliminando registros manuales',
          'Control de caja chica y flujo de efectivo en tiempo real',
          'Gestión de pacientes unificada con seguimiento completo',
          'Dashboard con gráficos avanzados y reportes inteligentes'
        ],
        problem: 'La Clínica OMED necesitaba centralizar la administración financiera, médica y operativa de sus sedes eliminando procesos manuales.',
        solution: 'Desarrollé un sistema integral con módulos de gestión, dashboard interactivo y reportes automáticos para control total.',
        websiteUrl: '#',
        type: 'Software a Medida'
      }
    },
    {
      id: 'sml-web',
      title: 'Santa María Laura',
      category: 'Colegio Privado · Abancay',
      heroColor: '#7A0E2C',
      imageUrl: 'assets/portfolio/sml-inicio.webp',
      imageUrl2: 'assets/portfolio/sml-educacion-formativa.webp',
      imageUrl3: 'assets/portfolio/sml-infraestructura.webp',
      galleryImages: [
        'assets/portfolio/galeria/sml-inicio.webp',
        'assets/portfolio/galeria/sml-educacion-formativa.webp',
        'assets/portfolio/galeria/sml-infraestructura.webp',
        'assets/portfolio/galeria/sml-nivel-primaria.webp',
        'assets/portfolio/galeria/sml-admision.webp'
      ],
      description: 'Sitio institucional para el colegio privado Santa María Laura: comunica su propuesta educativa, niveles, infraestructura y proceso de admisión 2026.',
      technologies: ['Angular', 'TypeScript', 'HTML5', 'CSS3', 'SEO On-Page'],
      technologyImages: [
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angularjs/angularjs-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg'
      ],
      features: [
        'Inicio institucional con propuesta de valor',
        'Sección "Institución" con misión y visión',
        'Niveles: Inicial, Primaria y Secundaria',
        'Servicios y propuesta educativa formativa',
        'Galería de infraestructura del colegio',
        'Blog institucional con noticias',
        'Módulo destacado de Admisión 2026',
        'Diseño responsive completo'
      ],
      serviceType: 'pagina-web',
      results: {
        title: 'Imagen Educativa Profesional',
        metrics: [
          { label: 'Niveles educativos', value: 'Inicial · Primaria · Secundaria', icon: 'school' },
          { label: 'Admisión 2026', value: 'Activa', icon: 'how_to_reg' },
          { label: 'Contenido editorial', value: 'Blog institucional', icon: 'article' },
          { label: 'Experiencia', value: 'Responsive', icon: 'devices' }
        ],
        businessImpact: [
          'Presentación clara de la propuesta educativa "sólida, humana y de excelencia"',
          'Información ordenada de niveles, infraestructura y servicios',
          'Canal directo para padres interesados en la admisión 2026',
          'Refuerzo de la imagen institucional como colegio de referencia'
        ],
        problem: 'Santa María Laura necesitaba una presencia digital profesional para mostrar su propuesta educativa y captar familias interesadas en el proceso de admisión.',
        solution: 'Diseñé una web institucional con jerarquía clara, secciones por nivel, blog y un módulo destacado de admisión 2026.',
        websiteUrl: 'https://www.santamarialaura.edu.pe',
        type: 'Sitio Web Institucional'
      }
    },
    {
      id: 'sml-portal',
      title: 'Portal SML',
      category: 'Colegio Santa María Laura',
      heroColor: '#6B1230',
      imageUrl: 'assets/portfolio/scrolls-hd/portal-sml.webp',
      imageUrl2: 'assets/portfolio/scrolls-hd/portal-sml.webp',
      imageUrl3: 'assets/portfolio/scrolls-hd/portal-sml.webp',
      galleryImages: [
        'assets/portfolio/scrolls-hd/portal-sml.webp'
      ],
      description: 'Plataforma educativa integral del colegio Santa María Laura: gestión académica, comunicación profesores‑padres y acceso privado por rol.',
      technologies: ['Angular', 'TypeScript', 'JWT Auth', 'REST API', 'Responsive UI'],
      technologyImages: [
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angularjs/angularjs-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg'
      ],
      features: [
        'Inicio de sesión seguro con credenciales del colegio',
        'Gestión académica: notas, asistencia y cursos',
        'Comunicación directa profesores ↔ padres',
        'Datos siempre actualizados en tiempo real',
        'Roles diferenciados (alumno, profesor, padre, admin)',
        'Recuperación de contraseña asistida',
        'Interfaz responsive para móvil y desktop',
        'Base preparada para nuevos módulos'
      ],
      serviceType: 'full-digital',
      results: {
        title: 'Plataforma Educativa Integral',
        metrics: [
          { label: 'Gestión académica', value: 'Notas · Asistencia · Cursos', icon: 'menu_book' },
          { label: 'Comunicación', value: 'Profesores ↔ Padres', icon: 'forum' },
          { label: 'Acceso', value: 'Privado por rol', icon: 'lock' },
          { label: 'Datos', value: 'Tiempo real', icon: 'bolt' }
        ],
        businessImpact: [
          'Centraliza notas, asistencia y cursos en un solo lugar',
          'Comunicación directa entre profesores y padres al instante',
          'Información siempre actualizada en tiempo real',
          'Credenciales gestionadas por administración del colegio'
        ],
        problem: 'El colegio necesitaba ordenar la información académica y abrir un canal de comunicación directo con padres y alumnos sin depender de canales informales.',
        solution: 'Implementé un portal privado con autenticación, módulos de gestión académica y comunicación, accesible para toda la comunidad escolar.',
        websiteUrl: '#',
        type: 'Plataforma Educativa'
      }
    },
    {
      id: 'hombre-universal',
      title: 'Hombre Universal',
      category: 'Publicación Editorial · Cultura',
      heroColor: '#1A1840',
      imageUrl: 'assets/portfolio/hombre-universal-inicio.webp',
      imageUrl2: 'assets/portfolio/hombre-universal-articulos.webp',
      imageUrl3: 'assets/portfolio/hombre-universal-acerca-de.webp',
      galleryImages: [
        'assets/portfolio/galeria/hombre-universal-inicio.webp',
        'assets/portfolio/galeria/hombre-universal-acerca-del-autor.webp',
        'assets/portfolio/galeria/hombre-universal-articulos.webp',
        'assets/portfolio/galeria/hombre-universal-lectura.webp',
        'assets/portfolio/galeria/hombre-universal-paramitas.webp'
      ],
      description: 'Publicación digital orientada al descubrimiento del Hombre Trascendental: una síntesis de ciencia, arte, filosofía y educación para personas en búsqueda de sentido y crecimiento interior.',
      technologies: ['Angular', 'TypeScript', 'HTML5', 'CSS3', 'SEO On-Page'],
      technologyImages: [
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angularjs/angularjs-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg'
      ],
      features: [
        'Inicio editorial con identidad sobria',
        'Página "Acerca de" con la propuesta del proyecto',
        'Artículos del autor sobre trascendencia',
        'Ensayos y libretos como formatos diferenciados',
        'Acceso de lectores registrados',
        'Tipografía editorial premium',
        'Estructura SEO orientada a contenido',
        'Diseño responsive para lectura en móvil'
      ],
      serviceType: 'pagina-web',
      results: {
        title: 'Plataforma Editorial de Pensamiento',
        metrics: [
          { label: 'Ejes', value: 'Ciencia · Arte · Filosofía', icon: 'auto_stories' },
          { label: 'Formatos', value: 'Artículos · Ensayos · Libretos', icon: 'article' },
          { label: 'Acceso', value: 'Lectores registrados', icon: 'login' },
          { label: 'Identidad', value: 'Editorial premium', icon: 'workspace_premium' }
        ],
        businessImpact: [
          'Espacio digital para que el autor publique sus escritos sobre trascendencia',
          'Audiencia segmentada de lectores en búsqueda de sentido y crecimiento',
          'Identidad editorial sobria que transmite profundidad y autoridad',
          'Base preparada para suscripciones, comentarios y comunidad'
        ],
        problem: 'El proyecto Hombre Universal necesitaba una plataforma digital seria, sobria y editorial para publicar escritos sobre ciencia, arte, filosofía y espiritualidad, dirigida a personas en búsqueda de trascendencia.',
        solution: 'Construí una publicación digital con tipografía editorial, secciones por formato (artículos, ensayos, libretos), acceso de lectores y una estética sobria coherente con el tono del contenido.',
        websiteUrl: 'https://hombreuniversal.com',
        type: 'Plataforma Editorial'
      }
    },
    {
      id: 'yachaytambo',
      title: 'Yachay Tambo',
      category: 'Retiro Vivencial · Bienestar',
      heroColor: '#2F4A1C',
      imageUrl: 'assets/portfolio/yachaytambo-inicio.webp',
      imageUrl2: 'assets/portfolio/yachaytambo-experiencia.webp',
      imageUrl3: 'assets/portfolio/yachaytambo-sedes.webp',
      galleryImages: [
        'assets/portfolio/galeria/yachaytambo-inicio.webp',
        'assets/portfolio/galeria/yachaytambo-experiencia.webp',
        'assets/portfolio/galeria/yachaytambo-sedes.webp',
        'assets/portfolio/galeria/yachaytambo-calendarios.webp',
        'assets/portfolio/galeria/yachaytambo-tarifas.webp'
      ],
      description: 'Sitio web para retiros vivenciales “Mente que Sana”: experiencia, sedes en Urubamba y Tacna, calendario, tarifas y reserva.',
      technologies: ['Angular', 'TypeScript', 'HTML5', 'CSS3', 'SEO On-Page'],
      technologyImages: [
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angularjs/angularjs-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg',
        'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg'
      ],
      features: [
        'Inicio con propuesta del retiro vivencial',
        'Sección de experiencia y programa del retiro',
        'Presentación de 2 sedes: Urubamba y Tacna',
        'Calendario de próximas fechas',
        'Tarifas y llamados a la reserva',
        'Diseño responsive orientado a conversión',
        'Estructura SEO para presencia digital',
        'Identidad visual alineada al concepto andino y bienestar'
      ],
      serviceType: 'pagina-web',
      results: {
        title: 'Presencia Digital para Retiros',
        metrics: [
          { label: 'Retiros', value: '+ Retiros', icon: 'self_improvement' },
          { label: 'Sedes', value: '2 sedes', icon: 'location_on' },
          { label: 'Presencia', value: 'Digital activa', icon: 'public' },
          { label: 'Dominio', value: 'yachaytambo.pe', icon: 'domain' }
        ],
        businessImpact: [
          'Presencia digital profesional para comunicar la propuesta del retiro',
          'Presentación clara de ambas sedes: Urubamba y Tacna',
          'Calendario y tarifas visibles para facilitar la reserva',
          'Base lista para seguir agregando contenido y nuevas cohortes'
        ],
        problem: 'El cliente no sabía cómo tener presencia en la red ni cómo mostrar sus servicios de retiros vivenciales.',
        solution: 'Creé una página web donde puede presentar todos sus retiros en ambas sedes, con experiencia, calendario, tarifas y llamada a la reserva.',
        websiteUrl: 'https://yachaytambo.pe/',
        type: 'Sitio Web · Retiro Vivencial'
      }
    }
  ];

  // Planes por tipo de servicio
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private host: ElementRef<HTMLElement>
  ) {}

  formatNumber(num: number): string {
    return num.toString().padStart(2, '0');
  }

  getFeatureIcon(featureText: string): string {
    const text = featureText.toLowerCase();
    
    // Mapeo de palabras clave a iconos
    const iconMap: { [key: string]: string } = {
      // Pagos y transacciones
      'pago': 'payment',
      'pasarela': 'payment',
      'transacción': 'payment',
      'checkout': 'shopping_cart',
      'carrito': 'shopping_cart',
      'compra': 'shopping_cart',
      
      // Inscripciones y registros
      'inscripción': 'how_to_reg',
      'inscripciones': 'how_to_reg',
      'registro': 'app_registration',
      'registros': 'app_registration',
      
      // Panel y administración
      'panel': 'dashboard',
      'administrativo': 'admin_panel_settings',
      'administración': 'admin_panel_settings',
      'gestión': 'manage_accounts',
      'control': 'settings',
      
      // Cursos y eventos
      'curso': 'school',
      'cursos': 'school',
      'evento': 'event',
      'eventos': 'event',
      'capacitación': 'menu_book',
      
      // Idiomas y localización
      'idioma': 'language',
      'multi-idioma': 'language',
      'español': 'language',
      'inglés': 'language',
      'localización': 'public',
      
      // SEO y optimización
      'seo': 'search',
      'optimización': 'trending_up',
      'posicionamiento': 'trending_up',
      'buscador': 'search',
      'google': 'search',
      
      // Diseño y UI
      'diseño': 'palette',
      'responsive': 'devices',
      'interfaz': 'palette',
      'ui': 'palette',
      'ux': 'design_services',
      'moderno': 'auto_awesome',
      
      // Redes sociales
      'redes sociales': 'share',
      'social': 'share',
      'facebook': 'share',
      'instagram': 'share',
      'twitter': 'share',
      
      // Páginas y secciones
      'página': 'description',
      'páginas': 'description',
      'sección': 'view_module',
      'secciones': 'view_module',
      
      // Formularios
      'formulario': 'description',
      'formularios': 'description',
      'contacto': 'mail',
      
      // Galería y medios
      'galería': 'photo_library',
      'imagen': 'image',
      'imágenes': 'image',
      'video': 'videocam',
      'foto': 'photo',
      
      // Equipo y perfiles
      'equipo': 'people',
      'perfil': 'person',
      'perfiles': 'people',
      'médico': 'medical_services',
      'staff': 'people',
      
      // Servicios
      'servicio': 'room_service',
      'servicios': 'room_service',
      'información': 'info',
      
      // Dashboard y gráficos
      'dashboard': 'dashboard',
      'gráfico': 'bar_chart',
      'gráficos': 'bar_chart',
      'reporte': 'assessment',
      'reportes': 'assessment',
      'métrica': 'analytics',
      'métricas': 'analytics',
      
      // Financiero
      'financiero': 'account_balance',
      'financiera': 'account_balance',
      'caja': 'account_balance_wallet',
      'efectivo': 'payments',
      
      // Pacientes
      'paciente': 'personal_injury',
      'pacientes': 'personal_injury',
      'historial': 'history',
      
      // Sede y ubicación
      'sede': 'business',
      'sedes': 'business',
      'ubicación': 'location_on',
      'local': 'location_on',
      
      // Autenticación y seguridad
      'autenticación': 'lock',
      'seguro': 'security',
      'seguridad': 'security',
      'login': 'login',
      
      // Exportación
      'exportación': 'file_download',
      'exportar': 'file_download',
      'pdf': 'picture_as_pdf',
      'excel': 'table_chart',
      
      // Automatización
      'automatización': 'auto_awesome',
      'automático': 'auto_awesome',
      'automatizado': 'auto_awesome',
      
      // Integración
      'integración': 'link',
      'integrado': 'link',
      'api': 'api',
      
      // Sistema
      'sistema': 'settings',
      'módulo': 'view_module',
      'módulos': 'view_module',
      
      // Blog
      'blog': 'article',
      'noticia': 'article',
      'publicación': 'article',
      
      // Testimonios
      'testimonio': 'format_quote',
      'testimonios': 'format_quote',
      'reseña': 'rate_review',
      
      // FAQ
      'faq': 'help',
      'pregunta': 'help',
      'preguntas': 'help',
      
      // WhatsApp
      'whatsapp': 'chat',
      'chat': 'chat',
      'mensaje': 'message',
      
      // Velocidad y rendimiento
      'velocidad': 'speed',
      'rendimiento': 'speed',
      'optimizado': 'flash_on',
      'rápido': 'bolt',
      
      // Hosting y dominio
      'hosting': 'cloud',
      'dominio': 'domain',
      'ssl': 'lock',
      
      // Analytics
      'analytics': 'analytics',
      'google analytics': 'analytics',
      'estadística': 'bar_chart',
    };
    
    // Buscar coincidencias en el texto
    for (const [keyword, icon] of Object.entries(iconMap)) {
      if (text.includes(keyword)) {
        return icon;
      }
    }
    
    // Iconos por defecto si no hay coincidencia
    const defaultIcons = [
      'auto_awesome',
      'star',
      'rocket_launch',
      'bolt',
      'workspace_premium'
    ];
    
    // Usar un hash simple del texto para seleccionar un icono por defecto
    const hash = featureText.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return defaultIcons[hash % defaultIcons.length];
  }

  getProjectImages(): string[] {
    if (!this.project) return [];
    if (this.project.galleryImages?.length) return this.project.galleryImages;
    const images: string[] = [
      this.project.imageUrl,
      this.project.imageUrl2,
      this.project.imageUrl3
    ].filter(img => img !== undefined && img !== null) as string[];
    return images;
  }

  /** Captura de página completa por proyecto: la usa el hero en vez de un mockup */
  private readonly heroShots: Record<string, { src: string; tall: boolean }> = {
    'liceum': { src: 'assets/portfolio/scrolls-hd/liceum-v2.webp', tall: true },
    'omed': { src: 'assets/portfolio/scrolls/omed-scroll.webp', tall: true },
    'omed-financial': { src: 'assets/portfolio/scrolls-hd/gestion-financiera.webp', tall: false },
    'sml-web': { src: 'assets/portfolio/scrolls-hd/sml.webp', tall: true },
    'sml-portal': { src: 'assets/portfolio/scrolls-hd/portal-sml.webp', tall: false },
    'hombre-universal': { src: 'assets/portfolio/scrolls-hd/hombreuniversal.webp', tall: true },
    'yachaytambo': { src: 'assets/portfolio/scrolls-hd/yachaytambo.webp', tall: true }
  };

  shotPaused = false;

  get heroShot(): { src: string; tall: boolean } {
    const id = this.project?.id ?? '';
    return this.heroShots[id] ?? { src: this.project?.imageUrl ?? '', tall: false };
  }

  get projectIndex(): number {
    return this.project ? this.allProjects.findIndex(p => p.id === this.project!.id) : 0;
  }

  get nextProject(): Project | null {
    if (!this.project) return null;
    return this.allProjects[(this.projectIndex + 1) % this.allProjects.length] ?? null;
  }

  /** "https://www.liceum.pe/" -> "liceum.pe"; vacío si el proyecto no tiene sitio público */
  /** Código público en GitHub de cada caso (si existe). */
  private readonly codeRepos: Record<string, Array<{ label: string; url: string }>> = {
    'liceum': [{ label: 'API de ejemplo en GitHub', url: 'https://github.com/ConquestJD/course-enrollment-api' }],
    'sml-portal': [
      { label: 'Frontend en GitHub', url: 'https://github.com/ConquestJD/portal-SML' },
      { label: 'API en GitHub', url: 'https://github.com/ConquestJD/sml-portal-api' }
    ],
    'sml-web': [{ label: 'Código en GitHub', url: 'https://github.com/ConquestJD/Colegio-Santa-Maria-Laura' }],
    'hombre-universal': [{ label: 'API en GitHub', url: 'https://github.com/ConquestJD/Hombre-Universal-backend' }],
    'yachaytambo': [{ label: 'Código en GitHub', url: 'https://github.com/ConquestJD/mente-que-sana' }]
  };

  get repos(): Array<{ label: string; url: string }> {
    return this.project ? this.codeRepos[this.project.id] ?? [] : [];
  }

  get siteDomain(): string {
    const url = this.project?.results.websiteUrl ?? '#';
    if (url === '#') return '';
    return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
  }

  /** Impacto: cómo trabajaba cada cliente antes y cómo trabaja ahora */
  private readonly impactRows: Record<string, Array<{ before: string; after: string }>> = {
    'liceum': [
      { before: 'Sus cursos solo se difundían por redes sociales.', after: 'Un catálogo propio con fechas, sedes y detalle de cada curso.' },
      { before: 'Cada inscripción se coordinaba por mensaje y transferencia.', after: 'Inscripción y pago con tarjeta en línea, en un solo paso.' },
      { before: 'Los alumnos llegaban sobre todo de Cusco.', after: 'También se inscriben alumnos de El Salvador y Bolivia.' },
      { before: 'Los registros de alumnos se llevaban a mano.', after: 'Un panel para gestionar cursos, alumnos y pagos.' }
    ],
    'omed': [
      { before: 'Una presencia digital que se veía desactualizada.', after: 'Una web moderna con sus especialidades y sedes.' },
      { before: 'Era difícil encontrarla en Google.', after: 'Optimizada para aparecer en búsquedas de Cusco y Tacna.' },
      { before: 'Los pacientes llamaban para pedir información básica.', after: 'Especialidades, sedes y contacto a la vista desde el celular.' }
    ],
    'omed-financial': [
      { before: 'Cada sede llevaba sus registros por separado.', after: 'Un solo sistema para las sedes de Cusco y Tacna.' },
      { before: 'Los reportes se armaban a mano cada mes.', after: 'Reportes automáticos y un panel con datos al día.' },
      { before: 'Lo financiero, lo médico y lo operativo no se cruzaban.', after: 'Módulos conectados entre sí, con acceso por usuario.' }
    ],
    'sml-web': [
      { before: 'Su propuesta educativa no tenía dónde mostrarse.', after: 'Una web institucional con cada nivel explicado.' },
      { before: 'La admisión se atendía solo en persona.', after: 'La admisión 2026 visible desde la página de inicio.' },
      { before: 'Las noticias del colegio vivían solo en redes.', after: 'Un blog institucional propio.' }
    ],
    'sml-portal': [
      { before: 'Notas y asistencia se comunicaban por canales informales.', after: 'Notas, asistencia y cursos en un portal privado.' },
      { before: 'Los avisos a padres se perdían en grupos de chat.', after: 'Comunicación directa entre profesores y padres.' },
      { before: 'Todos veían la misma información, o ninguna.', after: 'Cada alumno, padre y profesor entra con su propio acceso.' }
    ],
    'hombre-universal': [
      { before: 'Los escritos no tenían un lugar propio.', after: 'Una publicación digital con identidad editorial.' },
      { before: 'Artículos, ensayos y libretos sin orden.', after: 'Secciones claras por formato y por tema.' },
      { before: 'Ningún contacto directo con los lectores.', after: 'Acceso para lectores registrados.' }
    ],
    'yachaytambo': [
      { before: 'No tenía presencia en internet.', after: 'Su propia web en yachaytambo.pe.' },
      { before: 'Cada retiro se explicaba por mensaje, uno por uno.', after: 'Los retiros de sus dos sedes en un solo lugar.' },
      { before: 'Fechas y tarifas se enviaban cuando alguien preguntaba.', after: 'Calendario y tarifas publicados, con botón para reservar.' }
    ]
  };

  /** Nombre de cada pantalla de la galería, a partir del archivo */
  private readonly screenNames: Record<string, string> = {
    'inicio': 'Inicio',
    'cursos': 'Cursos',
    'agenda': 'Agenda de cursos',
    'curso-seleccionado': 'Detalle de un curso',
    'quienes-somos': 'Quiénes somos',
    'trayectoria': 'Trayectoria y especialidades',
    'especialidades-medicas': 'Especialidades médicas',
    'sede-cusco': 'Sede Cusco',
    'staff-medico': 'Staff médico',
    'educacion-formativa': 'Educación formativa',
    'infraestructura': 'Infraestructura',
    'nivel-primaria': 'Nivel primaria',
    'admision': 'Admisión',
    'acerca-del-autor': 'Acerca del autor',
    'articulos': 'Artículos',
    'lectura': 'Lectura de un artículo',
    'paramitas': 'Paramitas',
    'experiencia': 'La experiencia',
    'sedes': 'Sedes',
    'calendarios': 'Calendario de retiros',
    'tarifas': 'Tarifas'
  };

  /** Cada caso con su captura real: inicio en computadora y celular; los sistemas, su pantalla de acceso */
  private buildRelatedCases(current: Project): RelatedCase[] {
    const start = this.allProjects.findIndex(p => p.id === current.id);
    const n = this.allProjects.length;
    const cases: RelatedCase[] = [];
    for (let k = 1; k < n; k++) {
      const p = this.allProjects[(start + k) % n];
      const gallery = p.galleryImages?.[0];
      const shot = gallery ?? this.heroShots[p.id]?.src ?? p.imageUrl;
      const mobile = gallery ? this.mobileShot(gallery) : null;
      cases.push({
        id: p.id,
        title: p.title,
        category: p.category,
        type: p.results.type,
        color: p.heroColor,
        shot: '/' + shot,
        mobile: mobile ? '/' + mobile : null
      });
    }
    return cases;
  }

  setActiveCase(i: number) {
    this.activeCase = i;
  }

  /** Las capturas de la galería tienen su versión de móvil al lado (sufijo -movil) */
  mobileShot(src: string): string | null {
    return src.includes('/galeria/') ? src.replace('.webp', '-movil.webp') : null;
  }

  screenName(src: string): string {
    const file = src.split('/').pop()?.replace('.webp', '') ?? '';
    const key = Object.keys(this.screenNames)
      .sort((a, b) => b.length - a.length)
      .find(k => file.endsWith(k));
    return key ? this.screenNames[key] : this.project?.title ?? '';
  }

  /** Cada tecnología explicada por lo que le da al cliente, no por cómo se programa */
  private readonly techInfo: Record<string, { group: 0 | 1 | 2; purpose: string }> = {
    'angular material': { group: 0, purpose: 'Botones, formularios y menús iguales en todas las pantallas.' },
    'html5': { group: 0, purpose: 'Una estructura clara que entienden los navegadores y los buscadores.' },
    'css3': { group: 0, purpose: 'Un diseño propio que se adapta al celular, la tablet y la computadora.' },
    'responsive ui': { group: 0, purpose: 'Se usa igual de cómodo desde el celular que desde la computadora.' },
    'chart.js': { group: 0, purpose: 'Gráficos que permiten leer los números de un vistazo.' },
    'angular': { group: 0, purpose: 'La base del sitio: carga rápido y pasa de una página a otra sin esperas.' },
    'typescript': { group: 1, purpose: 'Menos fallas: todo se revisa antes de publicarse.' },
    'rxjs': { group: 1, purpose: 'La información en pantalla se actualiza al instante.' },
    'fastapi': { group: 1, purpose: 'El servidor que atiende cada inscripción y cada pago.' },
    'python': { group: 1, purpose: 'Las reglas del negocio: cálculos, validaciones y avisos.' },
    'rest api': { group: 1, purpose: 'Conecta las pantallas con los datos de forma ordenada.' },
    'mysql': { group: 1, purpose: 'Guarda la información ordenada, respaldada y lista para consultar.' },
    'jwt auth': { group: 2, purpose: 'Cada persona entra con su cuenta y ve solo lo que le corresponde.' },
    'izipay api': { group: 2, purpose: 'Cobros con tarjeta en línea a través de una pasarela peruana.' },
    'jspdf': { group: 2, purpose: 'Reportes y comprobantes en PDF con un clic.' },
    'xlsx': { group: 2, purpose: 'La información se descarga en Excel para trabajarla aparte.' },
    'seo on-page': { group: 2, purpose: 'Preparado para que Google lo encuentre y lo muestre bien.' }
  };

  private readonly techGroups = [
    { name: 'Lo que ves', note: 'Lo que usan las personas, en cualquier pantalla.' },
    { name: 'Lo que lo hace funcionar', note: 'Datos, reglas y velocidad detrás de cada pantalla.' },
    { name: 'Seguridad y servicios', note: 'Accesos protegidos y servicios que se conectan al proyecto.' }
  ];

  /** Lo que se ve en buscadores: el título y la descripción reales de cada sitio */
  private readonly searchSnippets: Record<string, { query: string; site: string; url: string; title: string; desc: string }> = {
    'omed': {
      query: 'centro oncológico en Cusco',
      site: 'Clínica Omed', url: 'oncomed.pe',
      title: 'Clínica Omed (Oncomed) | Centro Oncológico en Cusco y Tacna · Perú',
      desc: 'Centro oncológico especializado en Cusco y Tacna. Diagnóstico, cirugía oncológica, quimioterapia, ginecología oncológica y atención integral del cáncer con especialistas certificados.'
    },
    'sml-web': {
      query: 'colegio en Abancay',
      site: 'Colegio Santa María Laura', url: 'santamarialaura.edu.pe',
      title: 'Colegio Santa María Laura | Abancay, Apurímac',
      desc: 'Colegio Santa María Laura en Abancay, Apurímac. Educación inicial, primaria y secundaria con excelencia académica y valores desde 1993.'
    },
    'hombre-universal': {
      query: 'revista de pensamiento y filosofía',
      site: 'Hombre Universal', url: 'hombreuniversal.com',
      title: 'Hombre Universal — Pensamiento, cultura y espiritualidad',
      desc: 'Publicación dedicada al pensamiento y la búsqueda de un ser humano total, cabal y completo.'
    },
    'yachaytambo': {
      query: 'retiro vivencial Valle Sagrado',
      site: 'Yachaytambo', url: 'yachaytambo.pe',
      title: 'Yachaytambo · Retiros Mente que Sana · Urubamba · Tacna',
      desc: 'Retiro vivencial Mente que Sana en Urubamba (Valle Sagrado) y Tacna. Psiconeuroinmunología, neurociencia y sabiduría andina.'
    }
  };

  private stackCache: { id: string; groups: StackGroup[] } | null = null;

  /** Se calcula una vez por proyecto para que la vista no recree los bloques en cada ciclo */
  get stackGroups(): StackGroup[] {
    const id = this.project?.id ?? '';
    if (this.stackCache?.id === id) return this.stackCache.groups;

    const groups: StackGroup[] = this.techGroups.map(g => ({ ...g, items: [], compact: false, visual: null }));
    for (const tech of this.project?.technologies ?? []) {
      // 'Angular 19' usa la misma explicación que 'Angular'
      const key = tech.toLowerCase().replace(/\s+\d+$/, '');
      const info = this.techInfo[key];
      // Solo se muestra lo que aporta, en palabras simples; sin nombres de herramientas
      if (!info?.purpose) continue;
      const group = groups[info.group];
      if (group.items.some(item => item.purpose === info.purpose)) continue;
      group.items.push({ name: tech, purpose: info.purpose });
    }

    // Una imagen real del proyecto por grupo
    const shots = (this.project?.galleryImages ?? []).filter(src => src.includes('/galeria/'));
    const alt = (what: string) => `${this.project?.title ?? ''}: ${what}`;
    if (shots.length >= 3) {
      groups[0].visual = { kind: 'screens', src: shots[0], mobile: this.mobileShot(shots[0]) ?? '', alt: alt('inicio en computadora y celular') };
      groups[1].visual = { kind: 'shot', src: shots[2], alt: alt(this.screenName(shots[2]).toLowerCase()) };
      const snippet = this.searchSnippets[id];
      const payShot = shots.find(src => src.includes('curso-seleccionado'));
      if (snippet) groups[2].visual = { kind: 'search', ...snippet };
      else if (payShot) groups[2].visual = { kind: 'shot', src: payShot, alt: alt('curso con precio e inscripción') };
    } else if (this.heroShot.src) {
      groups[0].visual = { kind: 'shot', src: this.heroShot.src, alt: alt('pantalla de acceso') };
    }

    // Los grupos sin imagen y cortos (1-2 herramientas) van de a dos, lado a lado
    const result = groups.filter(g => g.items.length);
    const compact = result.filter(g => !g.visual && g.items.length <= 2);
    if (compact.length % 2) compact.pop();
    compact.forEach(g => g.compact = true);

    this.stackCache = { id, groups: result };
    return result;
  }

  /**
   * Inversión: el plan de Servicios del que partiría un proyecto como este,
   * y lo que este proyecto sumó encima (incluido en el plan o cotizado aparte).
   */
  private readonly investmentBriefs: Record<string, { slug: string; plan: string; summary: string; extras: Array<{ text: string; included: boolean }> }> = {
    'liceum': {
      slug: 'pagina-web', plan: 'SITIO PRO',
      summary: 'Un proyecto como LICEUM parte de Sitio Pro y suma inscripciones con pago en línea y un panel propio.',
      extras: [
        { text: 'Inscripciones en línea con pago por tarjeta', included: false },
        { text: 'Panel para administrar cursos, fechas e inscritos', included: false },
        { text: 'Versión en inglés', included: false }
      ]
    },
    'omed': {
      slug: 'pagina-web', plan: 'SITIO PRO',
      summary: 'Una web como la de Clínica OMED parte de Sitio Pro: cada especialidad y cada sede con su propia página.',
      extras: [
        { text: 'Páginas de especialidades y de las sedes Cusco y Tacna', included: true },
        { text: 'Más páginas de las 9 del plan: staff médico y perfiles', included: false }
      ]
    },
    'omed-financial': {
      slug: 'digitalizacion-procesos', plan: 'AMPLÍA',
      summary: 'Un sistema como el de OMED es Amplía: ingresos, gastos y caja chica de dos sedes en un solo lugar.',
      extras: [
        { text: 'La extra de este proyecto: Cusco y Tacna en el mismo sistema', included: true },
        { text: 'Reportes que se descargan en PDF y Excel', included: false }
      ]
    },
    'sml-web': {
      slug: 'pagina-web', plan: 'SITIO PRO',
      summary: 'Una web como la del Colegio Santa María Laura parte de Sitio Pro, con una página por nivel educativo.',
      extras: [
        { text: 'Páginas de Inicial, Primaria, Secundaria y Admisión', included: true },
        { text: 'Blog para publicar las noticias del colegio', included: false }
      ]
    },
    'sml-portal': {
      slug: 'digitalizacion-procesos', plan: 'DIARIO',
      summary: 'Un portal como el del colegio parte de Diario: notas, asistencia y cursos registrados cada día.',
      extras: [
        { text: 'Acceso para alumnos y padres, además de los profesores', included: false },
        { text: 'Mensajes entre profesores y padres', included: false }
      ]
    },
    'hombre-universal': {
      slug: 'pagina-web', plan: 'SITIO PRO',
      summary: 'Una publicación como Hombre Universal parte de Sitio Pro, con una sección por cada tipo de escrito.',
      extras: [
        { text: 'Secciones de artículos, ensayos, memorias, libretos y Paramitas', included: true },
        { text: 'Acceso para lectores registrados', included: false }
      ]
    },
    'yachaytambo': {
      slug: 'pagina-web', plan: 'SITIO PRO',
      summary: 'Una web como la de Yachaytambo parte de Sitio Pro: el retiro, sus dos sedes, el calendario y las tarifas.',
      extras: [
        { text: 'Páginas de experiencia, sedes, calendario y tarifas', included: true },
        { text: 'Versión en inglés', included: false }
      ]
    }
  };

  private investmentCache: { id: string; value: Investment | null } | null = null;

  get investment(): Investment | null {
    const id = this.project?.id ?? '';
    if (this.investmentCache?.id === id) return this.investmentCache.value;

    const brief = this.investmentBriefs[id];
    const service = brief ? SERVICIOS[brief.slug] : undefined;
    const plan = service?.plans.find(p => p.name === brief?.plan);
    let value: Investment | null = null;

    if (brief && service && plan) {
      // Las líneas de plazo y de opciones a elegir se muestran aparte o no aplican a un caso ya hecho
      const time = plan.features.find(f => f.startsWith('Lista en'))?.replace('Lista en', '').trim() ?? '';
      // "Todo lo de Control" se reemplaza por lo que trae Control (y Control, por lo de Diario)
      const expand = (features: string[]): string[] => features.flatMap(f => {
        const base = /^Todo lo de (.+)$/.exec(f);
        const prev = base && service.plans.find(p => p.name.toLowerCase() === base[1].toLowerCase());
        return prev ? expand(prev.features) : [f];
      });
      const skip = /^(Lista en|Eliges|Opción \d|S\/ [\d,]+ es el piso|El equipo sigue registrando)/;
      const includes = [...new Set(expand(plan.features))].filter(f => !skip.test(f));
      const price = plan.price.replace(/^Desde\s+/i, '');
      value = {
        // 'SITIO PRO' -> 'Sitio Pro'
        planName: plan.name.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()),
        // 'Software a Medida en Perú' -> 'Software a medida'
        serviceName: ((t: string) => t.charAt(0) + t.slice(1).toLowerCase())(service.pageTitle.split('|')[0].replace(/ en Perú/i, '').trim()),
        serviceSlug: service.slug,
        price,
        fromPrice: /^Desde/i.test(plan.price) || brief.extras.some(e => !e.included),
        summary: brief.summary,
        includes,
        extras: brief.extras,
        time,
        guaranteeLabel: service.plansGuaranteeLabel ?? 'Después de entregarlo',
        guarantee: service.plansGuarantee ?? '',
        payment: service.plansHighlights?.find(h => h.includes('50%')) ?? '',
        team: service.plansHighlights?.some(h => /sin pago por usuario/i.test(h)) ?? false
      };
    }

    this.investmentCache = { id, value };
    return value;
  }

  get impact(): Array<{ before: string; after: string }> {
    return this.impactRows[this.project?.id ?? ''] ?? [];
  }

  getHeroColor(): string {
    return this.project?.heroColor ?? '#1f150c';
  }

  ngOnInit() {
    this.routeSub = this.route.paramMap.subscribe(params => {
      this.loadProject(params.get('id'));
    });
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId) && this.project) {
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
    this.sectionObserver?.disconnect();
    this.sectionObserver = undefined;
    if (this.gsapCleanup) {
      this.gsapCleanup();
      this.gsapCleanup = null;
    }
  }

  private loadProject(projectId: string | null) {
    if (!projectId) {
      void this.router.navigate(['/portafolio']);
      return;
    }

    const found = this.allProjects.find(p => p.id === projectId) || null;
    if (!found) {
      void this.router.navigate(['/portafolio']);
      return;
    }

    const shouldRemount = !this.isFirstProjectLoad;
    this.isFirstProjectLoad = false;

    if (shouldRemount && isPlatformBrowser(this.platformId)) {
      this.showPage = false;
      this.teardownMotion();
      window.scrollTo({ top: 0, behavior: 'auto' });
      this.cdr.detectChanges();
    }

    this.project = found;
    this.sectionVisible = {};
    this.ctaVisible = false;

    this.relatedCases = this.buildRelatedCases(found);
    this.activeCase = 0;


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

  setupScrollAnimations() {
    if (!isPlatformBrowser(this.platformId) || this.destroyed || !this.project) {
      return;
    }

    this.teardownMotion();

    if (this.prefersReducedMotion()) {
      this.gsapEnabled = false;
      this.revealAllInstant();
      return;
    }

    this.gsapEnabled = true;

    this.ngZone.runOutsideAngular(() => {
      this.gsapCleanup = initPortafolioSeleccionadoGsapAnimations(this.host.nativeElement, {
        onSectionVisible: (sectionId) => {
          this.ngZone.run(() => {
            if (sectionId === 'cta') {
              this.ctaVisible = true;
            } else {
              this.sectionVisible[sectionId] = true;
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
  }

  private revealAllInstant() {
    [
      'overview', 'impact', 'story', 'features', 'business',
      'gallery', 'stack', 'plans', 'related', 'cta'
    ].forEach((id) => {
      this.sectionVisible[id] = true;
    });
    this.ctaVisible = true;
    this.cdr.markForCheck();
  }
}
