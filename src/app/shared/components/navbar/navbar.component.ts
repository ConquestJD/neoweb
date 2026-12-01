import {
  Component,
  Input,
  AfterViewInit,
  OnDestroy,
  Inject,
  PLATFORM_ID,
  NgZone,
  ElementRef,
  HostBinding,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { SITE_EMAIL, SITE_PHONE, SITE_PHONE_DISPLAY } from '../../../core/seo/site.config';
import { initNavbarIntro, playMenuOpen, playMenuClose, PanelAnimationHandle } from './navbar-gsap-animations';

interface MenuItem {
  name: string;
  /** true en las páginas; en escritorio la franja muestra solo los servicios */
  page?: boolean;
  note: string;
  route: string;
  image: string;
  project: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements AfterViewInit, OnDestroy {
  @HostBinding('class.gsap-enabled') gsapEnabled = false;

  /** true cuando la página bajó (viene de App): la barra toma fondo sólido */
  @Input() isScrolled = false;

  isMenuOpen = false;
  isHidden = false;
  activeItem = 0;
  isServicesRoute = false;

  readonly email = SITE_EMAIL;
  readonly phone = SITE_PHONE_DISPLAY;
  readonly whatsappUrl = `https://wa.me/${SITE_PHONE.replace(/\D/g, '')}?text=${encodeURIComponent('Hola Juan Diego, quiero hablar de un proyecto.')}`;

  // Cada enlace muestra la web de un proyecto real
  readonly menu: MenuItem[] = [
    { name: 'Página web', note: 'Hecha desde cero para que te encuentren y te escriban.', route: '/servicios/pagina-web', image: '/assets/nav/pagina-web.webp', project: 'LICEUM' },
    { name: 'Rediseño web', note: 'Tu web actual, renovada para que traiga clientes.', route: '/servicios/rediseno-paginas-web', image: '/assets/nav/rediseno-web.webp', project: 'Yachay Tambo' },
    { name: 'Software a medida', note: 'Un sistema para ordenar citas, ventas o finanzas.', route: '/servicios/digitalizacion-procesos', image: '/assets/nav/software-a-medida.webp', project: 'Portal del colegio Santa María Laura' },
    { name: 'Portafolio', note: 'Webs y sistemas que ya están funcionando.', route: '/portafolio', page: true, image: '/assets/nav/portafolio.webp', project: 'Hombre Universal' },
    { name: 'Sobre mí', note: 'Quién diseña y programa cada proyecto.', route: '/nosotros', page: true, image: '/assets/nav/sobre-mi.webp', project: 'Santa María Laura' },
    { name: 'Contacto', note: 'Cuéntame tu caso y te respondo el mismo día.', route: '/contacto', page: true, image: '/assets/nav/contacto.webp', project: 'OMED' }
  ];

  private gsapCleanup: (() => void) | null = null;
  private menuAnim: PanelAnimationHandle | null = null;
  private lastY = 0;
  private routerSub: Subscription | null = null;
  private readonly isBrowser: boolean;
  private finePointer = false;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private lastScrollAt = 0;
  private openedAtY = 0;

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
        queueMicrotask(() => this.restBarPill());
        this.closeMenu(true);
        this.cdr.markForCheck();
      });
  }

  ngAfterViewInit() {
    if (!this.isBrowser) return;
    this.finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('keydown', this.onKey);
      window.addEventListener('resize', this.onResize);
      document.fonts?.ready.then(() => this.restBarPill());
      requestAnimationFrame(() => this.restBarPill());
      setTimeout(() => this.restBarPill(), 400);
    });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    queueMicrotask(() => {
      this.gsapEnabled = true;
      this.refresh();
    });
    this.ngZone.runOutsideAngular(() => {
      this.gsapCleanup = initNavbarIntro(this.host.nativeElement);
    });
  }

  ngOnDestroy() {
    this.routerSub?.unsubscribe();
    this.menuAnim?.kill();
    this.gsapCleanup?.();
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
    // Con el menú abierto, mover la página lo cierra
    if (this.isMenuOpen) {
      if (Math.abs(y - this.openedAtY) > 40) this.ngZone.run(() => this.closeMenu());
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
      this.closeMenu();
      const opener = this.isDesktop() ? '.nav-services-button' : '.nav-menu-button';
      this.host.nativeElement.querySelector<HTMLElement>(opener)?.focus();
    });
  };

  private onResize = () => {
    this.restBarPill();
    if (this.isMenuOpen) this.restMenuPill();
  };

  /* Pastilla de los enlaces: descansa en la página actual y viaja al enlace señalado */
  moveBarPill(event: Event) {
    const link = event.currentTarget as HTMLElement;
    this.placePill('.nav-pill', link, '.nav-link');
    // Pasar a otro enlace cierra la franja de servicios
    if (!link.classList.contains('nav-services-button') && this.isMenuOpen && this.isDesktop()) this.closeMenu();
  }

  restBarPill() {
    if (!this.isBrowser) return;
    // Con la franja abierta, la pastilla se queda en «Servicios»
    const current = this.isMenuOpen && this.isDesktop()
      ? this.host.nativeElement.querySelector<HTMLElement>('.nav-services-button')
      : this.host.nativeElement.querySelector<HTMLElement>('.nav-link.is-current');
    this.placePill('.nav-pill', current, '.nav-link');
  }

  /* Franja de servicios en escritorio: se abre al señalar «Servicios» y se cierra al salir de la barra */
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
    this.closeTimer = setTimeout(() => this.closeMenu(), 180);
  }

  cancelClose() {
    if (this.closeTimer) clearTimeout(this.closeTimer);
    this.closeTimer = null;
  }

  private isDesktop() {
    return this.isBrowser && window.matchMedia('(min-width: 1024px)').matches;
  }

  /* Pastilla del menú: va al enlace señalado y cambia la web de la derecha */
  pickItem(index: number, event: Event) {
    if (event.type === 'pointerenter' && !this.finePointer) return;
    this.activeItem = index;
    const link = event.currentTarget as HTMLElement;
    this.placePill('.nav-menu-pill', link, '.nav-menu-link');
    this.followItem(link);
  }

  /** La web de la derecha se acerca a la altura del enlace señalado */
  private followItem(link: HTMLElement | null) {
    const list = this.host.nativeElement.querySelector<HTMLElement>('.nav-menu-list');
    const preview = this.host.nativeElement.querySelector<HTMLElement>('.nav-menu-preview');
    if (!list || !preview) return;
    const listBox = list.getBoundingClientRect();
    const linkBox = link?.getBoundingClientRect();
    const offset = linkBox ? (linkBox.top + linkBox.height / 2 - listBox.top - listBox.height / 2) * 0.4 : 0;
    preview.style.setProperty('--py', `${Math.round(offset)}px`);
  }

  restMenuPill() {
    const links = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('.nav-menu-link'));
    const visible = links.filter((link) => link.offsetParent !== null);
    // En escritorio siempre hay un servicio señalado para que la franja muestre su web
    const current = visible.find((link) => link.classList.contains('is-current')) ?? (this.isDesktop() ? visible[0] : undefined);
    if (current) {
      this.activeItem = links.indexOf(current);
      this.placePill('.nav-menu-pill', current, '.nav-menu-link');
      this.followItem(current);
    } else {
      this.placePill('.nav-menu-pill', null, '.nav-menu-link');
      this.followItem(null);
    }
  }

  private placePill(pillSelector: string, target: HTMLElement | null, itemSelector: string) {
    const pill = this.host.nativeElement.querySelector<HTMLElement>(pillSelector);
    if (!pill) return;
    this.host.nativeElement.querySelectorAll(itemSelector).forEach((item) => item.classList.toggle('is-lit', item === target));
    if (!target) {
      pill.classList.remove('is-shown');
      return;
    }
    const wasHidden = !pill.classList.contains('is-shown');
    // Primera vez: aparece en su lugar, sin viajar desde la esquina
    if (wasHidden) pill.classList.add('no-travel');
    // Medida respecto al contenedor de la pastilla (los enlaces del menú viven dentro de su <li>)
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
    this.menuAnim?.kill();
    this.isMenuOpen = true;
    this.isHidden = false;
    const desktop = this.isDesktop();
    this.openedAtY = window.scrollY;
    this.refresh();
    this.restMenuPill();
    this.restBarPill();
    this.refresh();
    if (this.gsapEnabled) {
      this.ngZone.runOutsideAngular(() => (this.menuAnim = playMenuOpen(this.host.nativeElement)));
    }
    if (desktop || !this.finePointer) return;
    this.host.nativeElement.querySelector<HTMLElement>('.nav-menu-link')?.focus({ preventScroll: true });
  }

  /** La cortina sube y recién entonces el menú se oculta */
  closeMenu(instant = false) {
    if (!this.isMenuOpen) return;
    this.cancelClose();
    this.menuAnim?.kill();
    const finish = () => {
      this.isMenuOpen = false;
      this.refresh();
      this.restBarPill();
    };
    if (instant || !this.gsapEnabled) {
      finish();
      return;
    }
    this.ngZone.runOutsideAngular(() => {
      this.menuAnim = playMenuClose(this.host.nativeElement, () => this.ngZone.run(finish));
    });
  }

  /** Sin zone.js: hay que avisarle a Angular que vuelva a pintar */
  private refresh() {
    this.cdr.markForCheck();
    this.cdr.detectChanges();
  }

}
