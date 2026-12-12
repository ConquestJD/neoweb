import {
  Component,
  Input,
  AfterViewInit,
  OnDestroy,
  Inject,
  PLATFORM_ID,
  NgZone,
  ElementRef,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { SITE_PHONE } from '../../../core/seo/site.config';
import { initNavbarIntro, playMenuOpen, playMenuClose, PanelAnimationHandle } from './navbar-gsap-animations';

interface ServiceLink {
  name: string;
  note: string;
  route: string;
  /** Captura real del proyecto que mejor muestra el servicio */
  image: string;
}

interface PageLink {
  name: string;
  route: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements AfterViewInit, OnDestroy {
  /** true cuando la página bajó (viene de App): la barra toma fondo sólido */
  @Input() isScrolled = false;

  isMenuOpen = false;
  isHidden = false;
  isServicesRoute = false;

  readonly whatsappUrl = `https://wa.me/${SITE_PHONE.replace(/\D/g, '')}?text=${encodeURIComponent('Hola Juan Diego, quiero hablar de un proyecto.')}`;

  readonly services: ServiceLink[] = [
    { name: 'Página web', note: 'Hecha desde cero para que te encuentren y te escriban.', route: '/servicios/pagina-web', image: '/assets/nav/liceum-v2.webp' },
    { name: 'Rediseño web', note: 'Tu web actual, renovada para que traiga clientes.', route: '/servicios/rediseno-paginas-web', image: '/assets/nav/yachaytambo.webp' },
    { name: 'Software a medida', note: 'Un sistema para ordenar citas, ventas o finanzas.', route: '/servicios/digitalizacion-procesos', image: '/assets/nav/gestion-omed.webp' }
  ];

  /** En móvil el menú también lleva las páginas */
  readonly pages: PageLink[] = [
    { name: 'Portafolio', route: '/portafolio' },
    { name: 'Sobre mí', route: '/nosotros' },
    { name: 'Contacto', route: '/contacto' }
  ];

  private gsapOn = false;
  private gsapCleanup: (() => void) | null = null;
  private menuAnim: PanelAnimationHandle | null = null;
  private lastY = 0;
  private routerSub: Subscription | null = null;
  private readonly isBrowser: boolean;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private lastScrollAt = 0;
  private openedAtY = 0;
  private scrollLocked = false;

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) platformId: object,
    private ngZone: NgZone,
    private host: ElementRef<HTMLElement>,
    private cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.isServicesRoute = this.router.url.startsWith('/servicios');
    this.routerSub = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.isServicesRoute = event.urlAfterRedirects.startsWith('/servicios');
        this.isHidden = false;
        this.closeMenu(true);
        queueMicrotask(() => this.restBarPill());
        this.cdr.markForCheck();
      });
  }

  ngAfterViewInit() {
    if (!this.isBrowser) return;

    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('keydown', this.onKey);
      window.addEventListener('resize', this.onResize);
      document.fonts?.ready.then(() => this.restBarPill());
      requestAnimationFrame(() => this.restBarPill());
      setTimeout(() => this.restBarPill(), 400);
    });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.gsapOn = true;
    this.host.nativeElement.classList.add('gsap-enabled');
    this.ngZone.runOutsideAngular(() => {
      this.gsapCleanup = initNavbarIntro(this.host.nativeElement);
    });
  }

  ngOnDestroy() {
    this.routerSub?.unsubscribe();
    this.menuAnim?.kill();
    this.gsapCleanup?.();
    this.cancelClose();
    this.lockScroll(false);
    if (this.isBrowser) {
      window.removeEventListener('scroll', this.onScroll);
      window.removeEventListener('keydown', this.onKey);
      window.removeEventListener('resize', this.onResize);
    }
  }

  // Al bajar la barra se esconde; al subir vuelve
  private onScroll = () => {
    const y = window.scrollY;
    const delta = y - this.lastY;
    this.lastY = y;
    this.lastScrollAt = performance.now();
    // En escritorio, mover la página cierra el panel de servicios
    if (this.isMenuOpen) {
      if (this.isDesktop() && Math.abs(y - this.openedAtY) > 40) this.ngZone.run(() => this.closeMenu());
      return;
    }
    if (Math.abs(delta) < 6) return;
    const hide = delta > 0 && y > 320;
    if (hide !== this.isHidden) {
      this.isHidden = hide;
      this.refresh();
    }
  };

  private onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !this.isMenuOpen) return;
    this.ngZone.run(() => {
      const opener = this.isDesktop() ? '.nav-services-button' : '.nav-menu-button';
      this.closeMenu();
      this.host.nativeElement.querySelector<HTMLElement>(opener)?.focus();
    });
  };

  // Al pasar de móvil a escritorio (o al revés) el menú abierto se cierra
  private wasDesktop: boolean | null = null;
  private onResize = () => {
    const desktop = this.isDesktop();
    if (this.wasDesktop !== null && desktop !== this.wasDesktop && this.isMenuOpen) {
      this.ngZone.run(() => this.closeMenu(true));
    }
    this.wasDesktop = desktop;
    this.restBarPill();
  };

  /* Pastilla de los enlaces: descansa en la página actual y viaja al enlace señalado */
  moveBarPill(event: Event) {
    const link = event.currentTarget as HTMLElement;
    this.placePill(link);
    // Pasar a otro enlace cierra el panel de servicios
    if (!link.classList.contains('nav-services-button') && this.isMenuOpen && this.isDesktop()) this.closeMenu();
  }

  restBarPill() {
    if (!this.isBrowser) return;
    // Con el panel abierto, la pastilla se queda en «Servicios»
    const current = this.isMenuOpen && this.isDesktop()
      ? this.host.nativeElement.querySelector<HTMLElement>('.nav-services-button')
      : this.host.nativeElement.querySelector<HTMLElement>('.nav-link.is-current');
    this.placePill(current);
  }

  /* Panel de servicios en escritorio: se abre al señalar «Servicios» y se cierra al salir de la barra */
  openServices() {
    this.cancelClose();
    // Si la barra llegó bajo el cursor por el scroll, no es una intención de abrir
    if (performance.now() - this.lastScrollAt < 400) return;
    if (!this.isMenuOpen) this.openMenu();
  }

  toggleServices() {
    if (this.isMenuOpen) this.closeMenu();
    else this.openMenu();
  }

  onHeaderLeave() {
    if (!this.isMenuOpen || !this.isDesktop()) return;
    this.cancelClose();
    this.closeTimer = setTimeout(() => this.closeMenu(), 220);
  }

  cancelClose() {
    if (this.closeTimer) clearTimeout(this.closeTimer);
    this.closeTimer = null;
  }

  private isDesktop() {
    return this.isBrowser && window.matchMedia('(min-width: 1024px)').matches;
  }

  private placePill(target: HTMLElement | null) {
    const pill = this.host.nativeElement.querySelector<HTMLElement>('.nav-pill');
    if (!pill) return;
    this.host.nativeElement.querySelectorAll('.nav-link').forEach((item) => item.classList.toggle('is-lit', item === target));
    if (!target) {
      pill.classList.remove('is-shown');
      return;
    }
    const wasHidden = !pill.classList.contains('is-shown');
    // Primera vez: aparece en su lugar, sin viajar desde la esquina
    if (wasHidden) pill.classList.add('no-travel');
    const box = target.getBoundingClientRect();
    const frame = (pill.parentElement ?? target).getBoundingClientRect();
    pill.style.setProperty('--x', `${box.left - frame.left}px`);
    pill.style.setProperty('--y', `${box.top - frame.top}px`);
    pill.style.setProperty('--w', `${box.width}px`);
    pill.style.setProperty('--h', `${box.height}px`);
    pill.classList.add('is-shown');
    if (wasHidden) requestAnimationFrame(() => pill.classList.remove('no-travel'));
  }

  toggleMenu() {
    if (this.isMenuOpen) this.closeMenu();
    else this.openMenu();
  }

  openMenu() {
    this.cancelClose();
    this.menuAnim?.kill();
    const desktop = this.isDesktop();
    this.isMenuOpen = true;
    this.isHidden = false;
    this.openedAtY = window.scrollY;
    // En móvil el menú ocupa la pantalla: la página de atrás no se mueve
    if (!desktop) this.lockScroll(true);
    this.refresh();
    this.restBarPill();
    if (this.gsapOn) {
      this.ngZone.runOutsideAngular(() => (this.menuAnim = playMenuOpen(this.host.nativeElement, desktop)));
    }
  }

  /** El panel se recoge y recién entonces se oculta */
  closeMenu(instant = false) {
    if (!this.isMenuOpen) return;
    this.cancelClose();
    this.menuAnim?.kill();
    const finish = () => {
      this.isMenuOpen = false;
      this.lockScroll(false);
      this.refresh();
      this.restBarPill();
    };
    if (instant || !this.gsapOn) {
      finish();
      return;
    }
    this.ngZone.runOutsideAngular(() => {
      this.menuAnim = playMenuClose(this.host.nativeElement, () => this.ngZone.run(finish));
    });
  }

  private lockScroll(lock: boolean) {
    if (!this.isBrowser || lock === this.scrollLocked) return;
    this.scrollLocked = lock;
    document.documentElement.classList.toggle('nav-locked', lock);
  }

  /** Sin zone.js: hay que avisarle a Angular que vuelva a pintar */
  private refresh() {
    this.cdr.markForCheck();
    this.cdr.detectChanges();
  }
}
