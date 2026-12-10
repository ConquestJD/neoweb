import { DOCUMENT, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SITE_ANALYTICS } from '../seo/site.config';

type EventData = Record<string, string | number>;

declare global {
  interface Window {
    umami?: { track: (name: string, data?: EventData) => void };
  }
}

/**
 * Cuenta visitas y los momentos que importan: quién abre WhatsApp, quién va a cotizar,
 * quién envía el formulario. Las visitas por página las registra Umami solo (también al
 * navegar dentro del sitio); aquí se agregan los clics con un único listener para todo el sitio.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private started = false;

  init(): void {
    if (!this.isBrowser || this.started || !SITE_ANALYTICS.websiteId) return;
    this.started = true;

    const s = this.doc.createElement('script');
    s.defer = true;
    s.src = SITE_ANALYTICS.script;
    s.dataset['websiteId'] = SITE_ANALYTICS.websiteId;
    s.dataset['domains'] = SITE_ANALYTICS.domains;
    this.doc.head.appendChild(s);

    this.doc.addEventListener('click', this.onClick, { capture: true, passive: true });
  }

  track(name: string, data?: EventData): void {
    if (!this.isBrowser) return;
    try {
      this.doc.defaultView?.umami?.track(name, data);
    } catch {
      /* la medición nunca debe romper el sitio */
    }
  }

  private readonly onClick = (e: MouseEvent): void => {
    const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!link) return;

    const href = link.href;
    const data: EventData = { pagina: this.doc.defaultView?.location.pathname ?? '', zona: this.zoneOf(link) };

    if (href.includes('wa.me/')) {
      this.track('whatsapp', data);
    } else if (href.startsWith('mailto:')) {
      this.track('correo', data);
    } else if (/(instagram|facebook|linkedin)\.com/.test(href)) {
      this.track('red-social', { ...data, red: new URL(href).hostname.replace('www.', '') });
    } else if (link.origin === this.doc.defaultView?.location.origin && new URL(href).pathname === '/contacto') {
      this.track('ir-a-contacto', { ...data, texto: (link.textContent ?? '').trim().slice(0, 40) });
    }
  };

  /** Dónde estaba el enlace: menú, pie de página o el contenido de la página */
  private zoneOf(el: Element): string {
    const marked = el.closest('[data-zona]');
    if (marked) return marked.getAttribute('data-zona') ?? 'pagina';
    if (el.closest('app-navbar')) return 'menu';
    if (el.closest('app-footer')) return 'pie';
    return 'pagina';
  }
}
