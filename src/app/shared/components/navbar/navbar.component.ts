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
    { name: 'Página web', note: 'Hecha desde cero para que te encuentren y te escriban.', route: '/servicios/pagina-web' },
    { name: 'Rediseño web', note: 'Tu web actual, renovada para que traiga clientes.', route: '/servicios/rediseno-paginas-web' },
    { name: 'Software a medida', note: 'Un sistema para ordenar citas, ventas o finanzas.', route: '/servicios/digitalizacion-procesos' },
    { name: 'Portafolio', note: 'Webs y sistemas que ya están funcionando.', route: '/portafolio', page: true },
    { name: 'Sobre mí', note: 'Quién diseña y programa cada proyecto.', route: '/nosotros', page: true },
    { name: 'Contacto', note: 'Cuéntame tu caso y te respondo el mismo día.', route: '/contacto', page: true }
  ];

  /** La escena 3D que acompaña al servicio señalado */
  get activeScene() {
    return Math.min(this.activeItem, 2);
  }

  // Rediseño: nueve piezas que vuelan desde el desorden hasta su lugar en la cuadrícula
  readonly redoTiles = Array.from({ length: 9 }, (_, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const seed = [[-70, -40, 40, -38], [30, -70, 70, 24], [90, -10, 20, 60], [-90, 20, 90, -20], [10, 40, 120, 12], [80, 60, 50, -50], [-40, 80, 60, 30], [40, 90, 30, -64], [100, 100, 80, 18]][i];
    return {
      to: `translate3d(${(col - 1) * 74}px, ${(row - 1) * 54}px, 0)`,
      from: `translate3d(${seed[0]}px, ${seed[1]}px, ${seed[2]}px) rotateX(${seed[3]}deg) rotateZ(${seed[3] / 2}deg)`,
      delay: `${i * 45}ms`,
      accent: i === 4
    };
  });

  // Capas apiladas que le dan grosor a cada engranaje
  readonly gearLayers = [5, 4, 3, 2, 1, 0];

  // Software: engranajes con dientes, a distintas alturas
  readonly gears = [
    { size: '150px', x: '-58px', y: '-8px', z: '0px', turn: '14s', reverse: false, accent: false, path: gearPath(14, 92, 74, 34) },
    { size: '104px', x: '62px', y: '-52px', z: '26px', turn: '10s', reverse: true, accent: true, path: gearPath(10, 92, 72, 30) },
    { size: '84px', x: '70px', y: '52px', z: '48px', turn: '8s', reverse: true, accent: false, path: gearPath(9, 92, 70, 32) }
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

/** Dibuja un engranaje: dientes trapezoidales alrededor y un agujero al centro */
function gearPath(teeth: number, outer: number, inner: number, hole: number): string {
  const points: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const angles = [a - step * 0.26, a - step * 0.16, a + step * 0.16, a + step * 0.26];
    const radii = [inner, outer, outer, inner];
    angles.forEach((angle, k) => points.push(`${(Math.cos(angle) * radii[k]).toFixed(1)} ${(Math.sin(angle) * radii[k]).toFixed(1)}`));
  }
  const ring = `M${points.join('L')}Z`;
  const center = `M${hole} 0A${hole} ${hole} 0 1 0 ${-hole} 0A${hole} ${hole} 0 1 0 ${hole} 0Z`;
  return ring + center;
}
