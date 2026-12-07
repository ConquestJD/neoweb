import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type NosotrosGsapCallbacks = {
  onHistoriaComplete?: () => void;
  onPurposeComplete?: () => void;
  onValoresComplete?: () => void;
  onTechComplete?: () => void;
  onCtaComplete?: () => void;
};

const EASE = 'power3.out';
const EASE_SOFT = 'power2.out';
const EASE_EXPO = 'expo.out';

/**
 * Animaciones GSAP específicas por sección de la vista Nosotros.
 */
export function initNosotrosGsapAnimations(
  root: HTMLElement,
  callbacks: NosotrosGsapCallbacks = {}
): () => void {
  const ctx = gsap.context(() => {
    setupHero(root);
    setupHistoria(root, callbacks.onHistoriaComplete);
    setupPurpose(root, callbacks.onPurposeComplete);
    setupValores(root, callbacks.onValoresComplete);
    setupTech(root, callbacks.onTechComplete);
    setupCta(root, callbacks.onCtaComplete);
  }, root);

  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => ctx.revert();
}

/** Hero: el nombre sube línea por línea, las capas de la pila se separan al llegar
 *  y se abren un poco más mientras bajas. */
function setupHero(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>('.nos-hero');
  if (!section) return;

  const lines = section.querySelectorAll('.nos-hero-line > span');
  const lead = section.querySelector('.nos-hero-lead');
  const actions = section.querySelectorAll('.nos-hero-actions > a');
  const scene = section.querySelector<HTMLElement>('.nos-stack-scene');
  const faces = section.querySelectorAll('.nos-layer-face');
  const caption = section.querySelector('.nos-stack-caption');

  const tl = gsap.timeline({ defaults: { ease: EASE_EXPO } });
  tl.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.09 }, 0.15);
  if (lead) tl.fromTo(lead, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9 }, 0.45);
  tl.fromTo(actions, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07 }, 0.55);

  // Las capas llegan juntas y se separan: la de abajo primero
  if (scene) {
    tl.fromTo(scene, { '--spread': -2.2 }, { '--spread': 0, duration: 1.6, ease: 'expo.inOut' }, 0.2);
  }
  tl.fromTo(
    Array.from(faces).reverse(),
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: EASE },
    0.25
  );
  if (caption) tl.fromTo(caption, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8 }, 0.9);

  // Al bajar, la pila se abre un poco más
  if (scene) {
    gsap.to(scene, {
      '--spread': 1,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.6 }
    });
  }
}

/** Mi historia: el título y la foto entran primero; cada fecha de la trayectoria y cada
 *  certificado suben al llegar, y la foto se acerca despacio mientras bajas. */
function setupHistoria(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('.nos-story');
  if (!section) return;

  const heading = section.querySelector('.nos-story-heading');
  const intro = section.querySelector('.nos-story-intro');
  const portrait = section.querySelector('.nos-story-portrait');
  const photo = section.querySelector('.nos-story-photo img');

  const head = gsap.timeline({
    defaults: { ease: EASE_EXPO },
    scrollTrigger: { trigger: section, start: 'top 75%', once: true },
    onStart: () => section.classList.add('is-visible'),
    onComplete: () => onComplete?.()
  });
  if (heading) head.fromTo(heading, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1.1 }, 0);
  if (intro) head.fromTo(intro, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9 }, 0.12);
  if (portrait) {
    head.fromTo(
      portrait,
      { opacity: 0, y: 40, clipPath: 'inset(10% 0 0 0 round 18px)' },
      { opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0 round 18px)', duration: 1.2, onComplete: () => gsap.set(portrait, { clearProps: 'clipPath' }) },
      0.2
    );
  }

  // Un leve acercamiento de la foto mientras la sección cruza la pantalla
  if (photo) {
    gsap.fromTo(photo, { yPercent: -3, scale: 1.1 }, {
      yPercent: 3,
      scale: 1.1,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
    });
  }

  section.querySelectorAll<HTMLElement>('.nos-story-block').forEach((block) => {
    const title = block.querySelectorAll('.nos-story-subtitle');
    const items = block.querySelectorAll('.nos-story-step, .nos-story-cert, .nos-story-extra p');
    const tl = gsap.timeline({
      defaults: { ease: EASE_EXPO },
      scrollTrigger: { trigger: block, start: 'top 80%', once: true }
    });
    tl.fromTo(title, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9 }, 0);
    tl.fromTo(items, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07 }, 0.1);
  });
}

/** Misión y visión: el título entra al llegar; cada frase se enciende palabra por palabra
 *  mientras la fila cruza la pantalla, y sus puntos suben al final. */
function setupPurpose(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('.nos-purpose');
  if (!section) return;

  const heading = section.querySelector('.nos-purpose-heading');
  const intro = section.querySelector('.nos-purpose-intro');

  const head = gsap.timeline({
    defaults: { ease: EASE_EXPO },
    scrollTrigger: { trigger: section, start: 'top 75%', once: true },
    onComplete: () => onComplete?.()
  });
  if (heading) head.fromTo(heading, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1.1 }, 0);
  if (intro) head.fromTo(intro, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9 }, 0.12);

  section.querySelectorAll<HTMLElement>('.nos-purpose-row').forEach((row) => {
    const side = row.querySelectorAll('.nos-purpose-title, .nos-purpose-when');
    const words = row.querySelectorAll('.nos-purpose-word');
    const points = row.querySelectorAll('.nos-purpose-points li');

    gsap.fromTo(side, { opacity: 0, y: 32 }, {
      opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: EASE_EXPO,
      scrollTrigger: { trigger: row, start: 'top 80%', once: true }
    });

    // Las palabras empiezan apagadas y se encienden con el scroll
    gsap.fromTo(words, { opacity: 0.14 }, {
      opacity: 1,
      stagger: 0.1,
      ease: 'none',
      scrollTrigger: { trigger: row, start: 'top 78%', end: 'top 30%', scrub: 0.5 }
    });

    gsap.fromTo(points, { opacity: 0, y: 18 }, {
      opacity: 1, y: 0, duration: 0.7, stagger: 0.07, ease: EASE,
      scrollTrigger: { trigger: row, start: 'top 45%', once: true }
    });
  });
}

/** Cómo trabajo: el título y la intro suben, los dígitos de la hora salen desde abajo
 *  de su máscara y los principios entran uno tras otro. */
function setupValores(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.nos-work');
  if (!section) return;

  const head = section.querySelectorAll('.nos-work-heading, .nos-work-intro');
  const clock = section.querySelector('.nos-work-clock');
  const digits = section.querySelectorAll('.nos-work-digit > span');
  const clockText = section.querySelectorAll('.nos-work-place, .nos-work-yours');
  const items = section.querySelectorAll('.nos-work-item');

  gsap.fromTo(head, { opacity: 0, y: 32 }, {
    opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: EASE,
    scrollTrigger: { trigger: section, start: 'top 75%', once: true },
    onComplete: () => onComplete?.()
  });

  if (clock) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: clock, start: 'top 80%', once: true } });
    tl.fromTo(clock, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, ease: EASE })
      .fromTo(digits, { yPercent: 105 }, { yPercent: 0, duration: 1.1, stagger: 0.12, ease: EASE_EXPO }, 0.15)
      .fromTo(clockText, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: EASE_SOFT }, 0.45);
  }

  if (items.length) {
    gsap.fromTo(items, { opacity: 0, y: 28 }, {
      opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: EASE,
      scrollTrigger: { trigger: items[0], start: 'top 85%', once: true }
    });
  }
}

/** Tecnologías: título e intro suben, luego las situaciones, la propuesta y la lista de herramientas. */
function setupTech(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.nos-tools');
  if (!section) return;

  const head = section.querySelectorAll('.nos-tools-heading, .nos-tools-intro');
  const cards = section.querySelectorAll('.nos-tools-need, .nos-tools-panel, .nos-tools-all');

  gsap.fromTo(head, { opacity: 0, y: 32 }, {
    opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: EASE,
    scrollTrigger: { trigger: section, start: 'top 75%', once: true },
    onComplete: () => onComplete?.()
  });

  if (cards.length) {
    gsap.fromTo(cards, { opacity: 0, y: 48 }, {
      opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: EASE,
      scrollTrigger: { trigger: cards[0], start: 'top 85%', once: true }
    });
  }
}

function setupCta(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('.nos-cta');
  if (!section) return;

  const outline = section.querySelector<HTMLElement>('.nos-cta-outline');
  const fill = section.querySelector<HTMLElement>('.nos-cta-fill');
  const magnet = section.querySelector<HTMLElement>('.nos-magnet-wrap');
  const inner = section.querySelector<HTMLElement>('.nos-magnet-inner');
  const label = section.querySelector<HTMLElement>('.nos-cta-label');
  const desc = section.querySelector<HTMLElement>('.nos-cta-desc');
  const links = section.querySelectorAll('.nos-cta-link');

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
