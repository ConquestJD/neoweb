import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type PortafolioGsapCallbacks = {
  onGridComplete?: () => void;
  onStatsComplete?: () => void;
  onCtaComplete?: () => void;
};

const EASE = 'power3.out';
const EASE_SOFT = 'power2.out';
const EASE_EXPO = 'expo.out';

/**
 * Animaciones GSAP específicas por sección de la vista Portafolio.
 */
export function initPortafolioGsapAnimations(
  root: HTMLElement,
  callbacks: PortafolioGsapCallbacks = {}
): () => void {
  const ctx = gsap.context(() => {
    setupHero(root);
    setupGrid(root, callbacks.onGridComplete);
    setupStats(root, callbacks.onStatsComplete);
    setupCta(root, callbacks.onCtaComplete);
  }, root);

  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => ctx.revert();
}

function setupHero(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>('.pf-intro');
  if (!section) return;

  const cam = section.querySelector<HTMLElement>('.pf-intro-cam');
  const pieces = Array.from(section.querySelectorAll<HTMLElement>('.pf-p'));
  const start = section.querySelector<HTMLElement>('.pf-intro-start');
  const lines = Array.from(section.querySelectorAll<HTMLElement>('.pf-intro-line'));
  const end = section.querySelector<HTMLElement>('.pf-intro-end');
  const bar = section.querySelector<HTMLElement>('.pf-intro-progress i');
  if (!cam) return;

  // El polvo del fondo vive en el mismo espacio: pasa junto a la cámara igual que las piezas
  const dust = Array.from(section.querySelectorAll<HTMLElement>('.pf-d'));
  const depth = pieces.map((el) => parseFloat(getComputedStyle(el).getPropertyValue('--z')) || 0);
  const dustDepth = dust.map((el) => parseFloat(getComputedStyle(el).getPropertyValue('--z')) || 0);
  const TRAVEL = 4200;
  const state = { z: 0, rx: 0, ry: 0 };

  // Las piezas lejanas aparecen desde la niebla y las que pasan la cámara se desvanecen
  const render = () => {
    cam.style.transform = `translateZ(${state.z}px) rotateX(${state.rx}deg) rotateY(${state.ry}deg)`;
    for (let i = 0; i < pieces.length; i++) {
      const zEff = depth[i] + state.z;
      const fadeIn = Math.min(1, Math.max(0, (zEff + 3600) / 1400));
      const fadeOut = Math.min(1, Math.max(0, (900 - zEff) / 500));
      pieces[i].style.opacity = String(Math.min(fadeIn, fadeOut));
    }
    for (let i = 0; i < dust.length; i++) {
      const zEff = dustDepth[i] + state.z;
      const fadeIn = Math.min(1, Math.max(0, (zEff + 4200) / 1800));
      const fadeOut = Math.min(1, Math.max(0, (950 - zEff) / 400));
      dust[i].style.opacity = String(Math.min(fadeIn, fadeOut));
    }
  };
  render();

  // Entrada: la cámara llega desde atrás y el título sube
  gsap.fromTo(state, { z: -900 }, { z: 0, duration: 2.2, ease: 'expo.out', onUpdate: render });
  const entrance = start ? gsap.fromTo(start, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: EASE_EXPO, delay: 0.3 }) : null;

  // El scroll mueve la cámara y va cambiando la frase
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.8,
      // Si se baja antes de que termine la entrada del título, la entrada se da por terminada
      onUpdate: (self) => { if (self.progress > 0.02) entrance?.kill(); }
    }
  });
  tl.to(state, { z: TRAVEL, duration: 1, onUpdate: render }, 0);
  if (bar) tl.fromTo(bar, { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0);
  // fromTo: el scroll define el inicio y el final del título, aunque la entrada aún esté corriendo
  if (start) tl.fromTo(start, { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: 0.08, ease: EASE_SOFT, immediateRender: false }, 0.1);

  const slot = 0.72 / Math.max(lines.length, 1);
  lines.forEach((line, i) => {
    const at = 0.17 + i * slot;
    tl.fromTo(line, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: slot * 0.35, ease: EASE_SOFT }, at);
    tl.to(line, { opacity: 0, y: -30, duration: slot * 0.3, ease: EASE_SOFT }, at + slot * 0.65);
  });
  if (end) tl.fromTo(end, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.06, ease: EASE_SOFT }, 0.9);

  // Con mouse, el espacio gira un poco hacia donde mira el cursor
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const tilt = { x: 0, y: 0 };
  const toX = gsap.quickTo(tilt, 'x', { duration: 1.2, ease: 'power3.out', onUpdate: () => { state.rx = tilt.x; render(); } });
  const toY = gsap.quickTo(tilt, 'y', { duration: 1.2, ease: 'power3.out', onUpdate: () => { state.ry = tilt.y; render(); } });
  section.addEventListener('pointermove', (event) => {
    const px = event.clientX / window.innerWidth - 0.5;
    const py = event.clientY / window.innerHeight - 0.5;
    toY(px * 7);
    toX(py * -5);
  });
}

function setupGrid(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('.pf-work');
  if (!section) return;

  const heading = section.querySelector('.pf-work-heading');
  const intro = section.querySelector('.pf-work-intro');
  const items = Array.from(section.querySelectorAll<HTMLElement>('.pf-work-item'));
  const stage = section.querySelector<HTMLElement>('.pf-work-stage');
  const screens = Array.from(section.querySelectorAll<HTMLElement>('.pf-work-screen[data-index]'));
  const names = Array.from(section.querySelectorAll<HTMLElement>('.pf-work-name'));

  // Entrada del título: sube mientras el viaje del hero termina, sin corte entre las dos
  gsap.timeline({
    defaults: { ease: EASE_EXPO },
    scrollTrigger: { trigger: section, start: 'top 85%', once: true },
    onComplete: () => onComplete?.()
  })
    .fromTo(heading, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.1 }, 0)
    .fromTo(intro, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9 }, 0.12)
    .fromTo(stage, { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 1.2 }, 0.2);

  // Cada proyecto sube al entrar: tipo, nombre, texto y botón, uno tras otro
  items.forEach((item) => {
    const parts = item.querySelectorAll('.pf-work-media, .pf-work-type, .pf-work-title, .pf-work-desc, .pf-work-more');
    gsap.fromTo(parts, { y: 28, autoAlpha: 0 }, {
      y: 0,
      autoAlpha: 1,
      duration: 0.8,
      stagger: 0.07,
      ease: EASE_SOFT,
      scrollTrigger: { trigger: item, start: 'top 80%', once: true }
    });
  });

  // Escritorio: el proyecto que cruza el centro de la pantalla manda en la ventana
  let current = 0;
  let turnTimer = 0;
  const setActive = (index: number) => {
    if (index === current) return;
    current = index;
    const toggle = (list: HTMLElement[]) => list.forEach((el) => el.classList.toggle('is-active', Number(el.dataset['index']) === index));
    toggle(items);
    toggle(screens);
    toggle(names);
    if (stage) {
      stage.classList.add('is-turning');
      window.clearTimeout(turnTimer);
      turnTimer = window.setTimeout(() => stage.classList.remove('is-turning'), 450);
    }
  };

  items.forEach((item, index) => {
    ScrollTrigger.create({
      trigger: item,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => { if (self.isActive) setActive(index); }
    });
  });
}

function setupStats(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('.pf-stats');
  if (!section) return;

  const heading = section.querySelector('.pf-stats-heading');
  const intro = section.querySelector('.pf-stats-intro');
  const rows = Array.from(section.querySelectorAll<HTMLElement>('.pf-stats-row'));

  gsap.timeline({
    defaults: { ease: EASE_EXPO },
    scrollTrigger: { trigger: section, start: 'top 80%', once: true },
    onComplete: () => onComplete?.()
  })
    .fromTo(heading, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.1 }, 0)
    .fromTo(intro, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9 }, 0.12);

  // Cada franja entra sola: la cifra cuenta desde cero y sus nombres aparecen uno tras otro
  rows.forEach((row) => {
    const num = row.querySelector<HTMLElement>('.pf-stats-num');
    const what = row.querySelector('.pf-stats-what');
    const items = row.querySelectorAll('.pf-stats-item');
    const to = Number(num?.dataset['to'] ?? 0);
    const counter = { v: 0 };

    gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 82%', once: true } })
      .fromTo(row, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.9, ease: EASE_EXPO }, 0)
      .to(counter, {
        v: to,
        duration: 1.2,
        ease: 'power2.out',
        onUpdate: () => { if (num) num.textContent = String(Math.round(counter.v)); }
      }, 0.1)
      .fromTo(what, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, ease: EASE_SOFT }, 0.2)
      .fromTo(items, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: EASE_SOFT }, 0.3);
  });
}

function setupCta(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('.pf-cta');
  if (!section) return;

  const outline = section.querySelector<HTMLElement>('.pf-cta-outline');
  const fill = section.querySelector<HTMLElement>('.pf-cta-fill');
  const magnet = section.querySelector<HTMLElement>('.pf-magnet-wrap');
  const inner = section.querySelector<HTMLElement>('.pf-magnet-inner');
  const label = section.querySelector<HTMLElement>('.pf-cta-label');
  const desc = section.querySelector<HTMLElement>('.pf-cta-desc');
  const links = section.querySelectorAll('.pf-cta-link');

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
