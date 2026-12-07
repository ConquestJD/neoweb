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

/** Mi historia: cada parte entra al llegar; el año de la columna fija cambia con el capítulo que se lee */
function setupHistoria(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('.nos-story');
  if (!section) return;

  const heading = section.querySelector('.nos-story-heading');
  const intro = section.querySelector('.nos-story-intro');
  const aside = section.querySelector('.nos-story-aside');

  const head = gsap.timeline({
    defaults: { ease: EASE_EXPO },
    scrollTrigger: { trigger: section, start: 'top 75%', once: true },
    onComplete: () => onComplete?.()
  });
  if (heading) head.fromTo(heading, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1.1 }, 0);
  if (intro) head.fromTo(intro, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9 }, 0.12);
  if (aside) head.fromTo(aside, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.9 }, 0.2);

  // Cada capítulo y cada proyecto suben al entrar
  section.querySelectorAll<HTMLElement>('.nos-story-chapter').forEach((chapter) => {
    const parts = chapter.querySelectorAll(':scope > .nos-story-mark, :scope > .nos-story-title, :scope > .nos-story-text, :scope > .nos-story-sites, :scope > .nos-story-me');
    gsap.fromTo(parts, { opacity: 0, y: 28 }, {
      opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: EASE_EXPO,
      scrollTrigger: { trigger: chapter, start: 'top 80%', once: true }
    });
  });
  section.querySelectorAll<HTMLElement>('.nos-story-item').forEach((item) => {
    const shot = item.querySelector('.nos-story-shot');
    const body = item.querySelector('.nos-story-item-body');
    const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 82%', once: true } });
    if (shot) tl.fromTo(shot, { opacity: 0, y: 40, clipPath: 'inset(12% 0 0 0 round 14px)' }, { opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0 round 14px)', duration: 1.1, ease: EASE_EXPO }, 0);
    if (body) tl.fromTo(body, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: EASE_EXPO }, 0.15);
  });

  // El año grande: el que está antes queda arriba, el que viene espera abajo
  const years = section.querySelectorAll<HTMLElement>('.nos-story-year, .nos-story-place');
  const setActive = (index: number) => {
    years.forEach((el) => {
      const i = Number(el.dataset['index']);
      el.classList.toggle('is-active', i === index);
      el.classList.toggle('is-past', i < index);
    });
  };
  section.querySelectorAll<HTMLElement>('.nos-story-chapter').forEach((chapter, index) => {
    ScrollTrigger.create({
      trigger: chapter,
      start: 'top 55%',
      end: 'bottom 55%',
      onEnter: () => setActive(index),
      onEnterBack: () => setActive(index),
      onLeaveBack: () => setActive(Math.max(0, index - 1))
    });
  });
}

function setupPurpose(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.nos-purpose');
  if (!section) return;

  const label = section.querySelector('.nos-label');
  const intro = section.querySelector('.nos-intro');
  const cards = section.querySelectorAll('.nos-purpose-card');

  gsap.set([label, intro].filter(Boolean), { opacity: 0, y: 28 });
  gsap.set(cards, { opacity: 0, y: 48 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: {
      trigger: section,
      start: 'top 72%',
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
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.14, ease: EASE_SOFT },
      0.28
    );

    cards.forEach((card, i) => {
      const title = card.querySelector('h3');
      const desc = card.querySelector('p');
      const points = card.querySelectorAll('li');
      const delay = 0.35 + i * 0.14;

      if (title) {
        gsap.fromTo(
          title,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            delay,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (desc) {
        gsap.fromTo(
          desc,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            delay: delay + 0.08,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (points.length) {
        gsap.fromTo(
          points,
          { opacity: 0, x: -12 },
          {
            opacity: 1,
            x: 0,
            duration: 0.4,
            stagger: 0.06,
            delay: delay + 0.18,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
    });
  }
}

function setupValores(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.nos-valores');
  if (!section) return;

  const label = section.querySelector('.nos-label');
  const intro = section.querySelector('.nos-intro');
  const items = section.querySelectorAll('.nos-valor-item');

  gsap.set([label, intro].filter(Boolean), { opacity: 0, y: 28 });
  gsap.set(items, { opacity: 0, y: 36 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: {
      trigger: section,
      start: 'top 72%',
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
  if (items.length) {
    tl.to(
      items,
      { opacity: 1, y: 0, duration: 0.65, stagger: 0.1, ease: EASE_SOFT },
      0.28
    );

    items.forEach((item, i) => {
      const number = item.querySelector('.nos-valor-number');
      const title = item.querySelector('h3');
      const desc = item.querySelector('p');
      const delay = 0.35 + i * 0.1;

      if (number) {
        gsap.fromTo(
          number,
          { opacity: 0, x: -20, rotate: -8 },
          {
            opacity: 1,
            x: 0,
            rotate: 0,
            duration: 0.5,
            delay,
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
            duration: 0.5,
            delay: delay + 0.06,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (desc) {
        gsap.fromTo(
          desc,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            delay: delay + 0.12,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
    });
  }
}

function setupTech(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.nos-tech');
  if (!section) return;

  const label = section.querySelector('.nos-label');
  const intro = section.querySelector('.nos-intro');
  const cards = section.querySelectorAll('.nos-tech-card');

  gsap.set([label, intro].filter(Boolean), { opacity: 0, y: 28 });
  gsap.set(cards, { opacity: 0, y: 28, scale: 0.9 });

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
        duration: 0.55,
        stagger: { each: 0.045, from: 'start' },
        ease: 'back.out(1.5)'
      },
      0.28
    );

    const logos = section.querySelectorAll('.nos-tech-logo');
    if (logos.length) {
      gsap.fromTo(
        logos,
        { opacity: 0, scale: 0.6, rotate: -12 },
        {
          opacity: 1,
          scale: 1,
          rotate: 0,
          duration: 0.5,
          stagger: 0.045,
          delay: 0.35,
          ease: 'back.out(1.8)',
          scrollTrigger: { trigger: section, start: 'top 74%', once: true }
        }
      );
    }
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
