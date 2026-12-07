import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type ServicioGsapCallbacks = {
  onSectionVisible?: (sectionId: string) => void;
  onCtaComplete?: () => void;
};

const EASE = 'power3.out';
const EASE_SOFT = 'power2.out';
const EASE_EXPO = 'expo.out';

/**
 * Animaciones GSAP específicas por sección de la vista de servicios.
 * Devuelve cleanup (ctx.revert).
 */
export function initServicioGsapAnimations(
  root: HTMLElement,
  callbacks: ServicioGsapCallbacks = {}
): () => void {
  ScrollTrigger.config({
    ignoreMobileResize: true,
    autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load'
  });

  const ctx = gsap.context(() => {
    setupHero(root);
    setupPlans(root, () => callbacks.onSectionVisible?.('plans'));
    setupIncludes(root, () => callbacks.onSectionVisible?.('includes'));
    setupProcess(root, () => callbacks.onSectionVisible?.('process'));
    setupCta(root, () => {
      callbacks.onSectionVisible?.('cta');
      callbacks.onCtaComplete?.();
    });
  }, root);

  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => ctx.revert();
}

/** Hero: las líneas suben, la web entra desde la derecha y se recorre sola; el celular sube delante */
function setupHero(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>('.svc-hero');
  if (!section) return;

  const lines = section.querySelectorAll('.svc-hero-line-text');
  const copy = section.querySelectorAll('.svc-hero-lead, .svc-hero-actions');
  const desktop = section.querySelector<HTMLElement>('.svc-hero-desktop');
  const phone = section.querySelector<HTMLElement>('.svc-hero-phone');
  const caption = section.querySelector('.svc-hero-caption');
  const desktopImg = desktop?.querySelector('img') ?? null;
  const phoneImg = phone?.querySelector('img') ?? null;

  gsap.timeline({ defaults: { ease: EASE_EXPO } })
    .fromTo(lines, { yPercent: 140 }, { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.15)
    .fromTo(copy, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: EASE }, 0.6)
    .fromTo(desktop, { clipPath: 'inset(0 0 0 100% round 14px 0 0 14px)' }, { clipPath: 'inset(0 0 0 0% round 14px 0 0 14px)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.25)
    .fromTo(desktopImg, { scale: 1.15 }, { scale: 1, duration: 1.8 }, 0.35)
    .fromTo(phone, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.3 }, 0.9)
    .fromTo(caption, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: EASE }, 1.3)
    .add(() => {
      // La web y el celular se recorren despacio, de arriba abajo y de vuelta
      const wide = desktop?.classList.contains('is-wide');
      if (desktopImg) gsap.to(desktopImg, { objectPosition: wide ? '100% 50%' : '50% 100%', duration: wide ? 10 : 16, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      if (phoneImg) gsap.to(phoneImg, { objectPosition: '50% 100%', duration: 13, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.5 });
    }, 1.6);

  setupHeroBackground(section);

  // Al bajar, el celular sube un poco más rápido que la web
  if (phone) {
    gsap.to(phone, {
      yPercent: -18,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true }
    });
  }
}

/** Fondo del hero: los bloques entran, flotan, siguen al cursor por capas y, según el servicio,
 *  se reordenan (rediseño) o se encienden de a uno (sistema). */
function setupHeroBackground(section: HTMLElement) {
  const bg = section.querySelector<HTMLElement>('.svc-hero-bg');
  if (!bg) return;
  const blocks = Array.from(bg.querySelectorAll<HTMLElement>('.svc-bg-block'));
  if (!blocks.length) return;
  const kind = bg.dataset['kind'];

  gsap.fromTo(blocks, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 1.4, stagger: 0.06, ease: EASE_EXPO, delay: 0.2 });

  // Flotan despacio, cada uno a su ritmo
  blocks.forEach((block, i) => {
    gsap.to(block, { yPercent: i % 2 ? 6 : -6, duration: 5 + (i % 4), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.3 });
  });

  // Con el cursor, los de adelante se mueven más
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const movers = blocks.map((block) => {
      const depth = Number(block.dataset['depth'] ?? 0.3);
      return { depth, x: gsap.quickTo(block, 'x', { duration: 1.2, ease: 'power3.out' }), y: gsap.quickTo(block, 'y', { duration: 1.2, ease: 'power3.out' }) };
    });
    section.addEventListener('pointermove', (event) => {
      const box = section.getBoundingClientRect();
      const px = (event.clientX - box.left) / box.width - 0.5;
      const py = (event.clientY - box.top) / box.height - 0.5;
      movers.forEach((m) => {
        m.x(px * -90 * m.depth);
        m.y(py * -60 * m.depth);
      });
    });
  }

  // Rediseño: dos piezas cambian de lugar
  if (kind === 'redo' && blocks.length > 1) {
    const swap = () => {
      const a = Math.floor(Math.random() * blocks.length);
      let b = Math.floor(Math.random() * blocks.length);
      if (b === a) b = (a + 1) % blocks.length;
      const A = blocks[a], B = blocks[b];
      const aPos = { left: A.style.left, top: A.style.top };
      const bPos = { left: B.style.left, top: B.style.top };
      gsap.to(A, { left: bPos.left, top: bPos.top, duration: 1.4, ease: 'expo.inOut' });
      gsap.to(B, { left: aPos.left, top: aPos.top, duration: 1.4, ease: 'expo.inOut' });
      gsap.delayedCall(3.4, swap);
    };
    gsap.delayedCall(2.4, swap);
  }

  // Sistema: un panel se enciende a la vez
  if (kind === 'system') {
    const lit = blocks.filter((block) => !block.classList.contains('is-dark'));
    let last = -1;
    const pulse = () => {
      let next = Math.floor(Math.random() * lit.length);
      if (next === last) next = (next + 1) % lit.length;
      lit.forEach((block, i) => block.classList.toggle('is-lit', i === next));
      last = next;
      gsap.delayedCall(1.8, pulse);
    };
    gsap.delayedCall(1.6, pulse);
  }
}

/** Planes: título y texto, luego las columnas escalonadas, los extras y la tabla */
function setupPlans(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.svc-pl');
  if (!section) return;

  const head = section.querySelectorAll('.svc-pl-title, .svc-pl-intro');
  const cards = section.querySelectorAll('.svc-pl-card');
  const extras = section.querySelectorAll('.svc-pl-guarantee, .svc-pl-more');

  gsap.timeline({
    defaults: { ease: EASE_EXPO },
    scrollTrigger: { trigger: section, start: 'top 75%', once: true },
    onComplete: () => onComplete?.()
  })
    .fromTo(head, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0)
    .fromTo(cards, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09, clearProps: 'transform' }, 0.15);

  if (extras.length) {
    gsap.fromTo(extras, { opacity: 0, y: 32 }, {
      opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: EASE_EXPO,
      scrollTrigger: { trigger: extras[0], start: 'top 85%', once: true }
    });
  }
}

/** «Así se entiende»: título y texto, luego las pestañas y el dibujo */
function setupIncludes(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.svc-ex');
  if (!section) return;

  const head = section.querySelectorAll('.svc-ex-title, .svc-ex-intro');
  const tabs = section.querySelectorAll('.svc-ex-tab');
  const board = section.querySelector('.svc-ex-board');
  const tiles = section.querySelectorAll('.svc-ex-tile');

  gsap.timeline({
    defaults: { ease: EASE_EXPO },
    scrollTrigger: { trigger: section, start: 'top 75%', once: true },
    onComplete: () => onComplete?.()
  })
    .fromTo(head, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0)
    .fromTo(tabs, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.9, stagger: 0.07, clearProps: 'transform,opacity' }, 0.15)
    .fromTo(board, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 1, clearProps: 'transform,opacity' }, 0.2)
    .fromTo(tiles, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.03, clearProps: 'transform,opacity' }, 0.35);
}

function setupProcess(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.svc-steps');
  if (!section) return;

  // El título, el texto y la lista de pasos suben en cascada
  const side = section.querySelectorAll('.svc-steps-title, .svc-steps-intro, .svc-steps-total, .svc-steps-nav li');
  gsap.fromTo(
    side,
    { opacity: 0, y: 28 },
    {
      opacity: 1,
      y: 0,
      duration: 0.9,
      stagger: 0.07,
      ease: EASE_EXPO,
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: section, start: 'top 75%', once: true },
      onComplete: () => onComplete?.()
    }
  );

  // Cada paso entra al llegar: título, texto y luego sus dos bloques
  section.querySelectorAll('.svc-steps-item').forEach((item) => {
    const parts = item.querySelectorAll('.svc-steps-item-title, .svc-steps-item-desc, .svc-steps-media, .svc-steps-you, .svc-steps-get');
    gsap.fromTo(
      parts,
      { opacity: 0, y: 32 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: EASE_EXPO,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: item, start: 'top 82%', once: true }
      }
    );
  });
}

function setupCta(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('.svc-cta');
  if (!section) return;

  const outline = section.querySelector<HTMLElement>('.svc-cta-outline');
  const fill = section.querySelector<HTMLElement>('.svc-cta-fill');
  const magnet = section.querySelector<HTMLElement>('.svc-magnet-wrap');
  const inner = section.querySelector<HTMLElement>('.svc-magnet-inner');
  const label = section.querySelector<HTMLElement>('.svc-cta-label');
  const desc = section.querySelector<HTMLElement>('.svc-cta-desc');
  const links = section.querySelectorAll('.svc-cta-link');

  gsap.set([outline, magnet].filter(Boolean), { opacity: 0 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 85%', once: true },
    // La clase se pone aquí mismo: no depende de que Angular vuelva a pintar
    onStart: () => section.classList.add('is-visible'),
    onComplete: () => onComplete?.()
  });

  if (magnet) {
    tl.fromTo(magnet, { opacity: 0, scale: 0.78 }, { opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.6)' }, 0);
  }
  if (outline) {
    tl.fromTo(
      outline,
      { opacity: 0, y: 32, letterSpacing: '0.06em' },
      { opacity: 1, y: 0, letterSpacing: '-0.02em', duration: 0.85, ease: EASE_EXPO },
      0.05
    );
  }
  if (desc) {
    tl.fromTo(desc, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45 }, 0.2);
  }
  tl.fromTo(links, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.08 }, 0.28);

  // El texto de fondo se desliza un poco mientras la sección cruza la pantalla
  if (outline && fill) {
    gsap.fromTo(
      [outline, fill],
      { xPercent: 4 },
      {
        xPercent: -4,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
      }
    );
  }

  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // Una luz sigue al cursor y va llenando las letras de blanco
  section.addEventListener('pointermove', (event) => {
    if (!fill) return;
    const box = fill.getBoundingClientRect();
    section.style.setProperty('--sx', `${event.clientX - box.left}px`);
    section.style.setProperty('--sy', `${event.clientY - box.top}px`);
    section.classList.add('is-lit');
  });
  section.addEventListener('pointerleave', () => section.classList.remove('is-lit'));

  // Botón magnético: el círculo sigue al cursor y la etiqueta un poco más
  if (magnet && inner) {
    const moveX = gsap.quickTo(inner, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const moveY = gsap.quickTo(inner, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const labelX = label ? gsap.quickTo(label, 'x', { duration: 0.6, ease: 'power3.out' }) : null;
    const labelY = label ? gsap.quickTo(label, 'y', { duration: 0.6, ease: 'power3.out' }) : null;

    magnet.addEventListener('pointermove', (event) => {
      const box = magnet.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      moveX(dx * 0.22);
      moveY(dy * 0.22);
      labelX?.(dx * 0.1);
      labelY?.(dy * 0.1);
      inner.classList.add('is-active');
    });
    magnet.addEventListener('pointerleave', () => {
      moveX(0);
      moveY(0);
      labelX?.(0);
      labelY?.(0);
      inner.classList.remove('is-active');
    });
  }
}
