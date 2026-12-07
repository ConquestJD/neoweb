import { Component, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, NgZone, ElementRef, HostBinding, signal, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { initContactoGsapAnimations } from './contacto-gsap-animations';

type ContactFaq = {
  question: string;
  answer: string;
  details?: string[];
};

@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './contacto.component.html',
  styleUrl: './contacto.component.css'
})
export class ContactoComponent implements AfterViewInit, OnDestroy {
  @HostBinding('class.gsap-enabled') gsapEnabled = false;

  private readonly whatsappNumber = '51942820836';

  form = {
    nombre: '',
    contacto: '',
    servicio: '',
    mensaje: ''
  };

  servicios = [
    'Página web (landing o sitio)',
    'Rediseño de web',
    'Software a medida',
    'Otro'
  ];

  /** Hero: lo que el visitante elige en el chat arma su primer mensaje de WhatsApp */
  readonly topics = [
    { label: 'Una página web', service: 'Página web (landing o sitio)', draft: 'Hola Juan Diego. Tengo un negocio y quiero una página web para que me encuentren en Google y me escriban.' },
    { label: 'Renovar mi web', service: 'Rediseño de web', draft: 'Hola Juan Diego. Ya tengo una web, pero está desactualizada y no me trae clientes. Quiero renovarla.' },
    { label: 'Un sistema a medida', service: 'Software a medida', draft: 'Hola Juan Diego. Llevo mi negocio entre Excel y WhatsApp, y necesito un sistema hecho para cómo trabajamos.' },
    { label: 'Otra cosa', service: 'Otro', draft: 'Hola Juan Diego. Tengo una idea para mi negocio y me gustaría conversarla contigo.' }
  ];
  readonly topic = signal(0);
  readonly draftUrl = computed(() =>
    `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(this.topics[this.topic()].draft)}`);

  /** Estado según la hora de Lima y el horario de atención */
  readonly availability = signal(this.readAvailability());
  private availabilityTimer?: ReturnType<typeof setInterval>;

  sectionVisible = {
    form: false,
    channels: false,
    schedule: false,
    faq: false
  };

  faqIntroDone = false;
  activeFaqIndex = -1;

  schedule = [
    { day: 'Lunes a Viernes', time: '9:00 AM – 8:00 PM', badge: 'Disponible', badgeClass: 'is-open' },
    { day: 'Sábados', time: '10:00 AM – 4:00 PM', badge: 'Horario reducido', badgeClass: 'is-limited' },
    { day: 'Domingos', time: 'Cerrado', badge: 'No disponible', badgeClass: 'is-closed' }
  ];

  faqs: ContactFaq[] = [
    {
      question: '¿Cuánto tarda un proyecto?',
      answer: 'Los tiempos varían según el tipo y alcance del proyecto:',
      details: [
        'Landing o Actualiza: 1 semana',
        'Sitio, Sitio Pro, Evoluciona o Transforma: 1 a 3 semanas',
        'Software Diario: 4 a 6 semanas',
        'Software Control o Amplía: 2 a 3 meses'
      ]
    },
    {
      question: '¿Qué diferencia hay entre los planes de páginas web?',
      answer: 'Cada uno te entrega una web distinta. No es “la misma un poco más grande”:',
      details: [
        'Landing (S/ 900): una sola página. Quien abre el link te escribe. Sirve para un anuncio o WhatsApp.',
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
      question: '¿Incluye soporte?',
      answer: 'Sí. Los primeros 30 días después de publicar corrijo fallas y ajustes chicos sin costo. Después puedes seguir con un mantenimiento mensual desde S/ 150.'
    },
    {
      question: '¿Trabajas remoto?',
      answer: 'Sí, trabajo completamente de forma remota con clientes en todo el Perú y Latinoamérica, usando herramientas modernas de comunicación y gestión de proyectos.'
    }
  ];

  private sectionObserver?: IntersectionObserver;
  private faqIntroTimeout: ReturnType<typeof setTimeout> | null = null;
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

    this.availability.set(this.readAvailability());
    this.availabilityTimer = setInterval(() => this.availability.set(this.readAvailability()), 30000);

    if (this.prefersReducedMotion()) {
      this.revealAllInstant();
      return;
    }

    this.gsapEnabled = true;
    this.ngZone.runOutsideAngular(() => {
      this.gsapCleanup = initContactoGsapAnimations(this.host.nativeElement, {
        onFormComplete: () => this.ngZone.run(() => {
          this.sectionVisible.form = true;
        }),
        onChannelsComplete: () => this.ngZone.run(() => {
          this.sectionVisible.channels = true;
        }),
        onScheduleComplete: () => this.ngZone.run(() => {
          this.sectionVisible.schedule = true;
        }),
        onFaqComplete: () => this.ngZone.run(() => {
          this.sectionVisible.faq = true;
          this.faqIntroDone = true;
        })
      });
    });
  }

  ngOnDestroy() {
    this.sectionObserver?.disconnect();
    if (this.availabilityTimer) clearInterval(this.availabilityTimer);

    if (this.gsapCleanup) {
      this.gsapCleanup();
      this.gsapCleanup = null;
    }

    if (this.faqIntroTimeout) {
      clearTimeout(this.faqIntroTimeout);
    }
  }

  private prefersReducedMotion(): boolean {
    return typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private revealAllInstant() {
    this.sectionVisible.form = true;
    this.sectionVisible.channels = true;
    this.sectionVisible.schedule = true;
    this.sectionVisible.faq = true;
    this.faqIntroDone = true;
  }

  pickTopic(index: number) {
    this.topic.set(index);
    this.form.servicio = this.topics[index].service;
  }

  goToForm(event: Event) {
    event.preventDefault();
    this.host.nativeElement.querySelector('#formulario')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Horario: lunes a viernes 9:00–20:00, sábados 10:00–16:00, domingos cerrado (hora de Lima) */
  private readAvailability() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Lima', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const get = (type: string) => parts.find(p => p.type === type)?.value ?? '';
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const h = Number(get('hour'));
    const now = get('hour') + ':' + get('minute');
    const mins = h * 60 + Number(get('minute'));

    const hours = (d: number) => d === 0 ? null : d === 6 ? [600, 960] : [540, 1200];
    const today = hours(day);
    if (today && mins >= today[0] && mins < today[1]) {
      return { open: true, short: 'en horario de atención', text: `En Lima son las ${now} y estoy disponible: te respondo hoy.` };
    }
    if (today && mins < today[0]) {
      const start = day === 6 ? '10:00' : '9:00';
      return { open: false, short: 'fuera de horario', text: `En Lima son las ${now}. Empiezo a las ${start} y te respondo hoy mismo.` };
    }
    const next = day === 5 ? 'el sábado desde las 10:00' : day === 6 || day === 0 ? 'el lunes desde las 9:00' : 'mañana desde las 9:00';
    return { open: false, short: 'fuera de horario', text: `En Lima son las ${now}. Escríbeme igual: te respondo ${next}.` };
  }

  toggleFaq(index: number) {
    this.activeFaqIndex = this.activeFaqIndex === index ? -1 : index;
  }

  get formValido(): boolean {
    return this.form.nombre.trim().length > 1 && this.form.contacto.trim().length > 4;
  }

  enviarPorWhatsApp() {
    if (!this.formValido) {
      return;
    }

    const lineas = [
      `Hola, soy ${this.form.nombre.trim()}.`,
      this.form.servicio ? `Me interesa: ${this.form.servicio}.` : '',
      this.form.mensaje.trim() ? `Detalle: ${this.form.mensaje.trim()}` : '',
      `Mi contacto: ${this.form.contacto.trim()}`
    ].filter(Boolean);

    const texto = encodeURIComponent(lineas.join('\n'));
    const url = `https://wa.me/${this.whatsappNumber}?text=${texto}`;

    if (isPlatformBrowser(this.platformId)) {
      window.open(url, '_blank');
    }
  }
}
