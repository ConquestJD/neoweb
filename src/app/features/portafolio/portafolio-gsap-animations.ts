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
  const section = root.querySelector('.portfolio-section');
  if (!section) return;

  const marquee = section.querySelector('.portfolio-marquee');
  const label = section.querySelector('.portfolio-label');
  const intro = section.querySelector('.portfolio-intro');
  const cards = section.querySelectorAll('.portfolio-card');

  gsap.set([marquee, label, intro].filter(Boolean), { opacity: 0 });
  gsap.set(cards, { opacity: 0, y: 64, rotateX: 10 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: {
      trigger: section,
      start: 'top 72%',
      once: true
    },
    onComplete: () => onComplete?.()
  });

  if (marquee) {
    tl.fromTo(
      marquee,
      { opacity: 0, y: -28 },
      { opacity: 1, y: 0, duration: 0.85 },
      0
    );
  }
  if (label) {
    tl.fromTo(
      label,
      { opacity: 0, y: 36, clipPath: 'inset(0 0 100% 0)' },
      { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.95, ease: EASE_EXPO },
      0.12
    );
  }
  if (intro) {
    tl.fromTo(intro, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7 }, 0.28);
  }

  if (cards.length) {
    tl.to(
      cards,
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.85,
        stagger: 0.11,
        ease: EASE_SOFT
      },
      0.4
    );

    cards.forEach((card, i) => {
      const media = card.querySelector('.portfolio-card-media');
      const info = card.querySelector('.portfolio-card-info');
      const category = card.querySelector('.portfolio-card-category');
      const title = card.querySelector('.portfolio-card-title');
      const result = card.querySelector('.portfolio-card-result');
      const arrow = card.querySelector('.portfolio-card-arrow');
      const delay = 0.45 + i * 0.11;

      if (media) {
        gsap.fromTo(
          media,
          { scale: 1.2 },
          {
            scale: 1,
            duration: 1.25,
            ease: EASE_SOFT,
            delay,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (info) {
        gsap.fromTo(
          info,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            delay: delay + 0.12,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (category) {
        gsap.fromTo(
          category,
          { opacity: 0, letterSpacing: '0.22em' },
          {
            opacity: 1,
            letterSpacing: '0.1em',
            duration: 0.5,
            delay: delay + 0.16,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (title) {
        gsap.fromTo(
          title,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            delay: delay + 0.22,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (result) {
        gsap.fromTo(
          result,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            delay: delay + 0.28,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (arrow) {
        gsap.fromTo(
          arrow,
          { opacity: 0, rotate: -28, scale: 0.55 },
          {
            opacity: 1,
            rotate: 0,
            scale: 1,
            duration: 0.55,
            delay: delay + 0.2,
            ease: 'back.out(1.9)',
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
    });
  }
}

function setupStats(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.pf-stats');
  if (!section) return;

  const label = section.querySelector('.pf-stats-label');
  const intro = section.querySelector('.pf-stats-intro');
  const cards = section.querySelectorAll('.pf-stat-card');

  gsap.set([label, intro].filter(Boolean), { opacity: 0, y: 28 });
  gsap.set(cards, { opacity: 0, y: 40, scale: 0.94 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: {
      trigger: section,
      start: 'top 74%',
      once: true
    },
    onComplete: () => onComplete?.()
  });

  if (label) {
    tl.fromTo(
      label,
      { opacity: 0, y: 34, clipPath: 'inset(0 0 100% 0)' },
      { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: EASE_EXPO },
      0
    );
  }
  if (intro) {
    tl.to(intro, { opacity: 1, y: 0, duration: 0.65 }, 0.12);
  }
  if (cards.length) {
    tl.to(
      cards,
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        stagger: 0.1,
        ease: 'back.out(1.35)'
      },
      0.28
    );

    cards.forEach((card, i) => {
      const icon = card.querySelector('.pf-stat-icon');
      const value = card.querySelector('.pf-stat-value');
      const text = card.querySelector('.pf-stat-label');
      const delay = 0.35 + i * 0.1;

      if (icon) {
        gsap.fromTo(
          icon,
          { opacity: 0, scale: 0.5, rotate: -20 },
          {
            opacity: 1,
            scale: 1,
            rotate: 0,
            duration: 0.55,
            delay,
            ease: 'back.out(2)',
            scrollTrigger: { trigger: section, start: 'top 74%', once: true }
          }
        );
      }
      if (value) {
        gsap.fromTo(
          value,
          { opacity: 0, y: 18, scale: 0.9 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            delay: delay + 0.08,
            ease: EASE_EXPO,
            scrollTrigger: { trigger: section, start: 'top 74%', once: true }
          }
        );
      }
      if (text) {
        gsap.fromTo(
          text,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            delay: delay + 0.16,
            scrollTrigger: { trigger: section, start: 'top 74%', once: true }
          }
        );
      }
    });
  }
}

function setupCta(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.cta-section');
  if (!section) return;

  const outline = section.querySelector('.cta-headline-outline');
  const magnet = section.querySelector('.cta-magnet-wrap');
  const btn = section.querySelector('.cta-magnet-btn');
  const secondary = section.querySelector('.cta-link-secondary');

  gsap.set([outline, magnet, secondary].filter(Boolean), { opacity: 0 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: {
      trigger: section,
      start: 'top 85%',
      once: true
    },
    onComplete: () => onComplete?.()
  });

  if (magnet) {
    tl.fromTo(
      magnet,
      { opacity: 0, scale: 0.78 },
      { opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.6)' },
      0
    );
  }
  if (btn) {
    tl.fromTo(
      btn,
      { boxShadow: '0 0 0 0 rgba(0,0,0,0)' },
      {
        boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
        duration: 0.45,
        yoyo: true,
        repeat: 1
      },
      0.15
    );
  }
  if (outline) {
    tl.fromTo(
      outline,
      { opacity: 0, y: 32, filter: 'blur(6px)', letterSpacing: '0.06em' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        letterSpacing: '0.01em',
        duration: 0.85,
        ease: EASE_EXPO
      },
      0.05
    );
  }
  if (secondary) {
    tl.fromTo(
      secondary,
      { opacity: 0, y: 14, x: -6 },
      { opacity: 1, y: 0, x: 0, duration: 0.45 },
      0.2
    );
  }
}
