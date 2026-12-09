import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, input, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SITE_EMAIL, SITE_LEGAL } from '../../core/seo/site.config';
import { LegalBlock, LegalDoc } from './legal.data';

/** Página legal: título, resumen corto, índice que sigue la lectura y el texto completo */
@Component({
  selector: 'app-legal-page',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './legal-page.component.html',
  styleUrl: './legal-page.component.css'
})
export class LegalPageComponent implements AfterViewInit, OnDestroy {
  doc = input.required<LegalDoc>();

  readonly email = SITE_EMAIL;
  readonly updated = SITE_LEGAL.updated;
  readonly activeId = signal('');

  private observer?: IntersectionObserver;

  constructor(
    private host: ElementRef<HTMLElement>,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  isList(block: LegalBlock): block is { list: string[] } {
    return 'list' in block;
  }

  paragraph(block: LegalBlock): string {
    return 'p' in block ? block.p : '';
  }

  /** Los enlaces del índice bajan a su sección sin cambiar de ruta */
  goTo(id: string, event: Event) {
    event.preventDefault();
    const el = this.host.nativeElement.querySelector<HTMLElement>('#' + id);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    this.activeId.set(id);
    history.replaceState(null, '', location.pathname + '#' + id);
  }

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;
    window.scrollTo(0, 0);
    this.activeId.set(this.doc().sections[0]?.id ?? '');

    // El índice marca la sección que se está leyendo: la que cruza la franja alta de la pantalla
    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) this.activeId.set((visible[0].target as HTMLElement).id);
      },
      { rootMargin: '-20% 0px -70% 0px' }
    );
    this.host.nativeElement.querySelectorAll('.lg-section').forEach((el) => this.observer!.observe(el));
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }
}
