import { Component, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, NgZone, ElementRef, HostBinding, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { initFooterGsapAnimations } from './footer-gsap-animations';
import { SITE_EMAIL, SITE_OWNER, SITE_PHONE } from '../../../core/seo/site.config';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent implements AfterViewInit, OnDestroy {
  @HostBinding('class.gsap-enabled') gsapEnabled = false;

  readonly currentYear = new Date().getFullYear();
  readonly email = SITE_EMAIL;
  readonly ownerName = SITE_OWNER.name;
  readonly wordmark = 'NeoWeb'.split('');
  readonly whatsappUrl = `https://wa.me/${SITE_PHONE.replace(/\D/g, '')}?text=${encodeURIComponent('Hola Juan Diego, quiero hablar de un proyecto.')}`;

  readonly navLinks = [
    { label: 'Inicio', route: '/inicio' },
    { label: 'Portafolio', route: '/portafolio' },
    { label: 'Sobre mí', route: '/nosotros' },
    { label: 'Contacto', route: '/contacto' }
  ];

  readonly serviceLinks = [
    { label: 'Página web', route: '/servicios/pagina-web' },
    { label: 'Rediseño web', route: '/servicios/rediseno-paginas-web' },
    { label: 'Software a medida', route: '/servicios/digitalizacion-procesos' }
  ];

  readonly socialLinks = [
    { label: 'Instagram', url: 'https://instagram.com/neoweb.agency' },
    { label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61583086977279' },
    { label: 'LinkedIn', url: SITE_OWNER.linkedin }
  ];

  /** Hora actual en Lima; vacía en el servidor */
  readonly limaTime = signal('');
  readonly copied = signal(false);

  private gsapCleanup: (() => void) | null = null;
  private clockTimer: ReturnType<typeof setInterval> | null = null;
  private copiedTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private ngZone: NgZone,
    private host: ElementRef<HTMLElement>
  ) {}

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.startClock();

    if (this.prefersReducedMotion()) {
      return;
    }

    this.gsapEnabled = true;
    this.ngZone.runOutsideAngular(() => {
      this.gsapCleanup = initFooterGsapAnimations(this.host.nativeElement);
    });
  }

  ngOnDestroy() {
    this.gsapCleanup?.();
    this.gsapCleanup = null;
    if (this.clockTimer) clearInterval(this.clockTimer);
    if (this.copiedTimer) clearTimeout(this.copiedTimer);
  }

  async copyEmail() {
    try {
      await navigator.clipboard.writeText(this.email);
    } catch {
      // Sin permiso para copiar: abre el correo como respaldo
      window.location.href = `mailto:${this.email}`;
      return;
    }
    this.copied.set(true);
    if (this.copiedTimer) clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(false), 2200);
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: this.prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  private startClock() {
    const format = new Intl.DateTimeFormat('es-PE', {
      timeZone: 'America/Lima',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
    const tick = () => this.limaTime.set(format.format(new Date()));
    tick();
    this.clockTimer = setInterval(tick, 20000);
  }

  private prefersReducedMotion(): boolean {
    return typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
