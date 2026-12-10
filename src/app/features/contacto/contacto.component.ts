import { Component, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, NgZone, ElementRef, signal, computed, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { initContactoGsapAnimations } from './contacto-gsap-animations';
import { AnalyticsService } from '../../core/analytics/analytics.service';

type ContactFaq = {
  topic: string;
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
  /** Clase directa en el host: cambiarla tras revisar la vista no dispara NG0100 */
  private readonly gsapHost = inject(ElementRef<HTMLElement>);
  private readonly analytics = inject(AnalyticsService);
  private gsapOn = false;
  get gsapEnabled() { return this.gsapOn; }
  set gsapEnabled(value: boolean) {
    this.gsapOn = value;
    this.gsapHost.nativeElement.classList.toggle('gsap-enabled', value);
  }

  private readonly whatsappNumber = '51942820836';

  /** Hero: lo que el visitante elige en el chat arma su primer mensaje de WhatsApp */
  readonly topics = [
    { label: 'Una página web', draft: 'Hola Juan Diego. Tengo un negocio y quiero una página web para que me encuentren en Google y me escriban.' },
    { label: 'Renovar mi web', draft: 'Hola Juan Diego. Ya tengo una web, pero está desactualizada y no me trae clientes. Quiero renovarla.' },
    { label: 'Un sistema a medida', draft: 'Hola Juan Diego. Llevo mi negocio entre Excel y WhatsApp, y necesito un sistema hecho para cómo trabajamos.' },
    { label: 'Otra cosa', draft: 'Hola Juan Diego. Tengo una idea para mi negocio y me gustaría conversarla contigo.' }
  ];
  readonly topic = signal(0);
  readonly draftUrl = computed(() =>
    `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(this.topics[this.topic()].draft)}`);

  /** Formulario: cuatro preguntas, una a la vez, que arman el mensaje de WhatsApp */
  readonly services = [
    {
      label: 'Una página web', hint: 'Para que te encuentren y te escriban.', name: 'una página web',
      goals: ['Que me encuentren en Google', 'Que me escriban por WhatsApp', 'Mostrar mis productos o servicios', 'Verme más profesional']
    },
    {
      label: 'Renovar mi web', hint: 'Ya tienes una y no te trae clientes.', name: 'renovar mi web',
      goals: ['Que se vea actual', 'Que me escriban más', 'Que cargue rápido en el celular', 'Cambiar textos y fotos']
    },
    {
      label: 'Un sistema a medida', hint: 'Para ordenar pedidos, ventas o inventario.', name: 'un sistema a medida',
      goals: ['Ordenar los pedidos', 'Controlar ventas e inventario', 'Dejar de depender del Excel', 'Ver reportes sin armarlos a mano']
    },
    {
      label: 'Otra cosa', hint: 'Cuéntamela y vemos cómo ayudarte.', name: 'otra cosa',
      goals: [] as string[]
    }
  ];
  readonly whenOptions = ['Lo antes posible', 'En las próximas semanas', 'En uno o dos meses', 'Aún no lo sé'];

  readonly stepCount = 4;
  readonly stepIndexes = [0, 1, 2, 3];
  readonly step = signal(0);
  readonly sent = signal(false);
  stepDir: 'fwd' | 'back' = 'fwd';

  brief = { service: -1, goals: [] as string[], detail: '', when: '', nombre: '', contacto: '' };
  touched = { nombre: false, contacto: false };
  private advanceTimer: ReturnType<typeof setTimeout> | null = null;

  /** Canales: cada uno con para qué sirve. WhatsApp primero porque es lo más rápido. */
  readonly channels: { name: string; for: string; handle: string; action: string; url: string; external: boolean; main?: boolean; copy?: string }[] = [
    { name: 'WhatsApp', for: 'Lo más rápido. Te respondo en menos de 24 horas.', handle: 'Abrir el chat', action: 'abrir el chat', url: 'https://wa.me/51942820836', external: true, main: true },
    { name: 'Correo', for: 'Para enviarme un brief, fotos o archivos.', handle: 'contacto@neoweb.website', action: 'escribir un correo', url: 'mailto:contacto@neoweb.website', external: false, copy: 'contacto@neoweb.website' },
    { name: 'Instagram', for: 'Para ver mis proyectos y escribirme por mensaje.', handle: '@neoweb.agency', action: 'ver el perfil', url: 'https://instagram.com/neoweb.agency', external: true },
    { name: 'Facebook', for: 'Para escribirme por Messenger.', handle: 'NeoWeb', action: 'ver la página', url: 'https://www.facebook.com/profile.php?id=61583086977279', external: true },
    { name: 'LinkedIn', for: 'Para hablar de trabajo o alianzas.', handle: 'Juan Diego Huamán', action: 'ver el perfil', url: 'https://www.linkedin.com/in/juandiegohuaman/', external: true }
  ];
  readonly copied = signal(false);
  private copiedTimer: ReturnType<typeof setTimeout> | null = null;

  sectionVisible = {
    form: false,
    channels: false,
    schedule: false,
    faq: false
  };


  /** Horario: la semana sobre una escala de 8:00 a 21:00. Sin end = cerrado. */
  readonly week: { day: string; start: number; end?: number }[] = [
    { day: 'Lunes', start: 9, end: 20 },
    { day: 'Martes', start: 9, end: 20 },
    { day: 'Miércoles', start: 9, end: 20 },
    { day: 'Jueves', start: 9, end: 20 },
    { day: 'Viernes', start: 9, end: 20 },
    { day: 'Sábado', start: 10, end: 16 },
    { day: 'Domingo', start: 0 }
  ];
  readonly weekScale = [8, 12, 16, 20];

  hourPos(h: number) {
    return ((h - 8) / (21 - 8)) * 100;
  }

  private readonly faqData: ContactFaq[] = [
    {
      topic: 'Tiempos',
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
      topic: 'Precios',
      question: '¿Qué diferencia hay entre los planes de páginas web?',
      answer: 'Cada uno te entrega una web distinta. No es “la misma un poco más grande”:',
      details: [
        'Landing (S/ 900): una sola página. Quien abre el link te escribe. Sirve para un anuncio o WhatsApp.',
        'Sitio (S/ 1,800): 5 páginas con menú (Inicio, Nosotros, Servicios, Preguntas, Contacto).',
        'Sitio Pro (S/ 2,800): el Sitio más hasta 4 páginas extra (un servicio, el equipo, una sede…) y ves cuánta gente entra.'
      ]
    },
    {
      topic: 'Precios',
      question: '¿Qué diferencia hay entre los planes de rediseño web?',
      answer: 'Cada uno hace un trabajo distinto con la web que ya tienes. Si no tienes web, el servicio es Páginas web:',
      details: [
        'Actualiza (S/ 900): misma web, cara nueva. Conservas páginas y textos.',
        'Evoluciona (S/ 1,500): eso, y además cambio qué ven primero para que te escriban.',
        'Transforma (S/ 2,500): la armo de nuevo, paso textos y fotos, y conservo tu dirección.'
      ]
    },
    {
      topic: 'Precios',
      question: '¿Qué diferencia hay entre los planes de software a medida?',
      answer: 'Es el mismo sistema, en tres fases. No es “más pantallas”:',
      details: [
        'Diario (S/ 6,000): el equipo registra el trabajo del día y lo consulta. Sin ingresos ni gastos.',
        'Control (S/ 9,000): eso, más ingresos, gastos y un reporte de las finanzas.',
        'Amplía (desde S/ 12,000): una extra cotizada: otra sede, otro módulo, o copiar datos a otro programa.'
      ]
    },
    {
      topic: 'Forma de trabajo',
      question: '¿Cómo empieza un software a medida?',
      answer: 'Con un diagnóstico de S/ 600. Reviso cómo trabajan hoy y te entrego por escrito el alcance, la fase que te toca, el precio y el tiempo. Si contratas el sistema, esos S/ 600 se descuentan.'
    },
    {
      topic: 'Soporte',
      question: '¿Cuánto cuesta el mantenimiento?',
      answer: 'Los primeros 60 días después de publicar corrijo fallas sin costo. Después, el mantenimiento se paga una vez al año y depende de lo que hice para ti:',
      details: [
        'Página web (S/ 450 al año): dominio, hosting y SSL, copias de seguridad, actualizaciones de seguridad y corrección de fallas.',
        'Software a medida (S/ 900 al año): el servidor, copias de seguridad de tus datos, actualizaciones de seguridad y corrección de fallas.'
      ]
    },
    {
      topic: 'Pagos',
      question: '¿Cómo se paga?',
      answer: 'Por partes, según avanza el proyecto:',
      details: [
        'Página web y rediseño: 50% para empezar y 50% antes de publicar.',
        'Software a medida: el diagnóstico por adelantado; luego 40% al empezar, 30% cuando ves el sistema funcionando y 30% al entregar.',
        'Mantenimiento: una vez al año, por adelantado.'
      ]
    },
    {
      topic: 'Soporte',
      question: '¿Incluye soporte?',
      answer: 'Sí. Los primeros 60 días después de publicar corrijo fallas y ajustes chicos sin costo. Después sigues con el mantenimiento anual: S/ 450 para una página web y S/ 900 para un sistema.'
    },
    {
      topic: 'Forma de trabajo',
      question: '¿Trabajas remoto?',
      answer: 'Sí, 100 % remoto desde Lima, con clientes de todo el Perú y de otros países. Conversamos por WhatsApp o videollamada y te muestro cada avance por escrito.'
    }
  ];


  /** Preguntas listas para mostrar: cada detalle separado en nombre, precio o plazo, y texto */
  readonly faqs = this.faqData.map((f, id) => ({
    ...f,
    id,
    details: (f.details ?? []).map(d => this.parseDetail(d))
  }));
  readonly faqTopics = ['Todas', 'Tiempos', 'Precios', 'Pagos', 'Soporte', 'Forma de trabajo'];
  faqTopic = 'Todas';
  activeFaqId = 0;
  readonly faqWhatsappUrl = `https://wa.me/51942820836?text=${encodeURIComponent('Hola Juan Diego, tengo una pregunta sobre tu trabajo.')}`;

  get visibleFaqs() {
    return this.faqTopic === 'Todas' ? this.faqs : this.faqs.filter(f => f.topic === this.faqTopic);
  }

  trackFaq = (_: number, f: { id: number }) => f.id;

  setFaqTopic(topic: string) {
    this.faqTopic = topic;
    this.activeFaqId = this.visibleFaqs[0]?.id ?? -1;
  }

  private parseDetail(d: string): { name: string; tag?: string; text?: string } {
    const priced = d.match(/^(.+?) \(((?:desde )?S\/ [^)]+)\): (.+)$/);
    if (priced) return { name: priced[1], tag: priced[2], text: priced[3].charAt(0).toUpperCase() + priced[3].slice(1) };
    const pair = d.match(/^(.+?): (.+)$/);
    if (!pair) return { name: d };
    const value = pair[2].replace(/\.$/, '');
    const cap = value.charAt(0).toUpperCase() + value.slice(1);
    return value.length <= 28 ? { name: pair[1], tag: cap } : { name: pair[1], text: cap + '.' };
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
    if (this.advanceTimer) clearTimeout(this.advanceTimer);
    if (this.copiedTimer) clearTimeout(this.copiedTimer);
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
  }

  pickTopic(index: number) {
    this.topic.set(index);
    if (this.brief.service !== index) {
      this.brief.service = index;
      this.brief.goals = [];
    }
  }

  goToForm(event: Event) {
    event.preventDefault();
    this.host.nativeElement.querySelector('#formulario')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  copyEmail(email: string) {
    if (!isPlatformBrowser(this.platformId)) return;
    const done = () => {
      this.copied.set(true);
      if (this.copiedTimer) clearTimeout(this.copiedTimer);
      this.copiedTimer = setTimeout(() => this.copied.set(false), 2200);
    };
    // Respaldo para navegadores sin acceso al portapapeles moderno
    const fallback = () => {
      const area = document.createElement('textarea');
      area.value = email;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (ok) done();
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  toggleFaq(id: number) {
    this.activeFaqId = this.activeFaqId === id ? -1 : id;
  }

  /* ----- Formulario por pasos ----- */
  get goalOptions(): string[] {
    return this.brief.service >= 0 ? this.services[this.brief.service].goals : [];
  }

  get canContinue(): boolean {
    const s = this.step();
    if (s === 0) return this.brief.service >= 0;
    if (s === 2) return !!this.brief.when;
    return true;
  }

  get nombreError(): string {
    return this.brief.nombre.trim().length < 2 ? 'Escribe tu nombre o el de tu negocio.' : '';
  }

  get contactoError(): string {
    const v = this.brief.contacto.trim();
    if (!v) return 'Déjame un WhatsApp o un correo para responderte.';
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    const digits = v.replace(/\D/g, '').length;
    if (v.includes('@') && !isEmail) return 'Revisa el correo, parece incompleto.';
    if (!isEmail && digits < 9) return 'Escribe un número de al menos 9 dígitos o un correo.';
    return '';
  }

  get firstName(): string {
    return this.brief.nombre.trim().split(/[\s,]+/)[0] || '';
  }

  get summaryLines(): { key: string; label: string; text: string }[] {
    const b = this.brief;
    const lines: { key: string; label: string; text: string }[] = [];
    if (b.service >= 0) lines.push({ key: 'service', label: 'Necesito', text: this.services[b.service].label });
    if (b.goals.length) lines.push({ key: 'goals', label: 'Quiero', text: b.goals.map((g, i) => i ? g.charAt(0).toLowerCase() + g.slice(1) : g).join(', ') });
    if (b.detail.trim()) lines.push({ key: 'detail', label: 'Detalle', text: b.detail.trim() });
    if (b.when) lines.push({ key: 'when', label: 'Para', text: b.when });
    if (b.contacto.trim()) lines.push({ key: 'contact', label: 'Mi contacto', text: b.contacto.trim() });
    return lines;
  }

  trackLine = (_: number, l: { key: string }) => l.key;

  get whatsappUrl(): string {
    const name = this.brief.nombre.trim();
    const text = [
      `Hola Juan Diego${name ? ', soy ' + name : ''}.`,
      ...this.summaryLines.map(l => `${l.label}: ${l.text}`)
    ].join('\n');
    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(text)}`;
  }

  pickService(i: number) {
    if (this.brief.service !== i) {
      this.brief.service = i;
      this.brief.goals = [];
      this.topic.set(i);
    }
    this.autoAdvance(1);
  }

  pickWhen(w: string) {
    this.brief.when = w;
    this.autoAdvance(3);
  }

  toggleGoal(g: string) {
    const goals = this.brief.goals;
    this.brief.goals = goals.includes(g) ? goals.filter(x => x !== g) : [...goals, g];
  }

  goTo(n: number) {
    if (this.advanceTimer) clearTimeout(this.advanceTimer);
    if (n > this.step() && !this.canContinue) return;
    this.stepDir = n < this.step() ? 'back' : 'fwd';
    this.step.set(Math.max(0, Math.min(this.stepCount - 1, n)));
    this.focusQuestion();
  }

  send() {
    this.touched = { nombre: true, contacto: true };
    if (this.nombreError || this.contactoError) {
      const id = this.nombreError ? 'con-nombre' : 'con-contacto';
      this.host.nativeElement.querySelector<HTMLInputElement>('#' + id)?.focus();
      return;
    }
    if (isPlatformBrowser(this.platformId)) {
      window.open(this.whatsappUrl, '_blank', 'noopener');
    }
    this.analytics.track('formulario-enviado', {
      servicio: this.brief.service >= 0 ? this.services[this.brief.service].label : 'sin elegir',
      plazo: this.brief.when || 'sin elegir'
    });
    this.sent.set(true);
    this.focusQuestion();
  }

  restart() {
    this.brief = { service: -1, goals: [], detail: '', when: '', nombre: '', contacto: '' };
    this.touched = { nombre: false, contacto: false };
    this.stepDir = 'back';
    this.sent.set(false);
    this.step.set(0);
    this.focusQuestion();
  }

  /** Avanza solo tras elegir una opción, con una pausa corta para ver la selección */
  private autoAdvance(n: number) {
    if (this.advanceTimer) clearTimeout(this.advanceTimer);
    this.advanceTimer = setTimeout(() => this.goTo(n), 280);
  }

  /** Lleva el foco a la pregunta nueva para lectores de pantalla y teclado */
  private focusQuestion() {
    if (!isPlatformBrowser(this.platformId)) return;
    setTimeout(() => {
      this.host.nativeElement.querySelector<HTMLElement>('.con-brief-q')?.focus({ preventScroll: true });
    }, 60);
  }
}
