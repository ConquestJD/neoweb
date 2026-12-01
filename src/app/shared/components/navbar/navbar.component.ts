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
import {
  initNavbarIntro,
  playServicesOpen,
  playSheetOpen,
  PanelAnimationHandle
} from './navbar-gsap-animations';

interface ServiceMenuItem {
  name: string;
  short: string;
  route: string;
  image: string;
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
  isServicesOpen = false;
  isHidden = false;
  isServicesRoute = false;

  readonly services: ServiceMenuItem[] = [
    {
      name: 'Página web',
      short: 'Hecha desde cero para que te encuentren y te escriban.',
      route: '/servicios/pagina-web',
      image: '/assets/nav/pagina-web.webp'
    },
    {
      name: 'Rediseño web',
      short: 'Tu web actual, renovada para que traiga clientes.',
      route: '/servicios/rediseno-paginas-web',
      image: '/assets/nav/rediseno-web.webp'
    },
    {
      name: 'Software a medida',
      short: 'Un sistema para ordenar citas, ventas o finanzas.',
      route: '/servicios/digitalizacion-procesos',
      image: '/assets/nav/software-a-medida.webp'
    }
  ];

  private gsapCleanup: (() => void) | null = null;
  private panelAnim: PanelAnimationHandle | null = null;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private lastY = 0;
  private routerSub: Subscription | null = null;
  private readonly isBrowser: boolean;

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
        this.closeServices(true);
        this.closeMenu();
      });
  }

  ngAfterViewInit() {
    if (!this.isBrowser) return;

    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('keydown', this.onKey);
    });

    if (this.prefersReducedMotion()) return;
    this.gsapEnabled = true;
    this.cdr.detectChanges();
    this.ngZone.runOutsideAngular(() => {
      this.gsapCleanup = initNavbarIntro(this.host.nativeElement);
    });
  }

  ngOnDestroy() {
    this.routerSub?.unsubscribe();
    this.panelAnim?.kill();
    this.gsapCleanup?.();
    if (this.closeTimer) clearTimeout(this.closeTimer);
    if (this.isBrowser) {
      window.removeEventListener('scroll', this.onScroll);
      window.removeEventListener('keydown', this.onKey);
      this.lockScroll(false);
    }
  }

  // Al bajar la barra se esconde; al subir vuelve
  private onScroll = () => {
    const y = window.scrollY;
    const delta = y - this.lastY;
    this.lastY = y;
    if (Math.abs(delta) < 6) return;
    const hide = delta > 0 && y > 320;
    if (hide !== this.isHidden) {
      this.ngZone.run(() => {
        this.isHidden = hide;
        if (hide) this.closeServices(true);
      });
    }
  };

  private onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    this.ngZone.run(() => {
      if (this.isServicesOpen) {
        this.closeServices(true);
        this.host.nativeElement.querySelector<HTMLElement>('.nav-services .nav-link')?.focus();
      }
      if (this.isMenuOpen) this.closeMenu();
    });
  };

  openServices() {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    if (this.isServicesOpen) return;
    this.isServicesOpen = true;
    this.cdr.detectChanges();
    this.play(() => playServicesOpen(this.host.nativeElement));
  }

  /** Con un pequeño margen para que el cursor llegue al panel sin cerrarlo */
  closeServices(now = false) {
    if (!this.isServicesOpen) return;
    if (this.closeTimer) clearTimeout(this.closeTimer);
    const close = () => {
      this.closeTimer = null;
      this.isServicesOpen = false;
      this.cdr.detectChanges();
    };
    if (now) close();
    else this.closeTimer = setTimeout(close, 140);
  }

  toggleServices() {
    if (this.isServicesOpen) this.closeServices(true);
    else this.openServices();
  }

  onServicesFocusOut(event: FocusEvent) {
    const wrapper = event.currentTarget as HTMLElement;
    if (!wrapper.contains(event.relatedTarget as Node | null)) this.closeServices(true);
  }

  toggleMenu() {
    if (this.isMenuOpen) {
      this.closeMenu();
      return;
    }
    this.isMenuOpen = true;
    this.lockScroll(true);
    this.cdr.detectChanges();
    this.play(() => playSheetOpen(this.host.nativeElement));
  }

  closeMenu() {
    if (!this.isMenuOpen) return;
    this.isMenuOpen = false;
    this.lockScroll(false);
    this.cdr.detectChanges();
  }

  private play(factory: () => PanelAnimationHandle | null) {
    if (!this.gsapEnabled) return;
    this.panelAnim?.kill();
    this.ngZone.runOutsideAngular(() => {
      this.panelAnim = factory();
    });
  }

  private lockScroll(lock: boolean) {
    if (!this.isBrowser) return;
    document.documentElement.style.overflow = lock ? 'hidden' : '';
  }

  private prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
