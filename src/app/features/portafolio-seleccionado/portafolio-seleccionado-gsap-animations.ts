import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type PsGsapCallbacks = {
  onSectionVisible?: (sectionId: string) => void;
  onCtaComplete?: () => void;
};

const EASE = 'power3.out';
const EASE_SOFT = 'power2.out';
const EASE_EXPO = 'expo.out';

/**
 * Animaciones GSAP específicas por sección de portafolio seleccionado.
 */
export function initPortafolioSeleccionadoGsapAnimations(
  root: HTMLElement,
  callbacks: PsGsapCallbacks = {}
): () => void {
  const mark = (id: string) => () => callbacks.onSectionVisible?.(id);

  const ctx = gsap.context(() => {
    setupHero(root);
    setupOverview(root, mark('overview'));
    setupImpact(root, mark('impact'));
    setupStory(root, mark('story'));
    setupFeatures(root, mark('features'));
    setupBusiness(root, mark('business'));
    setupGallery(root, mark('gallery'));
    setupStack(root, mark('stack'));
    setupPlans(root, mark('plans'));
    setupRelated(root, mark('related'));
    setupCta(root, () => {
      callbacks.onSectionVisible?.('cta');
      callbacks.onCtaComplete?.();
    });
  }, root);

  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => ctx.revert();
}

function setupHero(root: HTMLElement) {
  const section = root.querySelector('.ps-hero');
  if (!section) return;

  const top = section.querySelector('.ps-hero-top');
  const title = section.querySelector('.ps-hero-title');
  const rest = section.querySelectorAll('.ps-hero-desc, .ps-hero-actions, .ps-hero-facts');
  const shot = section.querySelector('.ps-hero-shot');

  const tl = gsap.timeline({ defaults: { ease: EASE } });

  if (top) tl.fromTo(top, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.6 }, 0);
  if (title) {
    tl.fromTo(
      title,
      { opacity: 0, yPercent: 40, clipPath: 'inset(0 0 100% 0)' },
      {
        opacity: 1,
        yPercent: 0,
        clipPath: 'inset(0% 0% -0.2em 0%)',
        duration: 1.1,
        ease: EASE_EXPO,
        onComplete: () => gsap.set(title, { clearProps: 'clipPath' })
      },
      0.15
    );
  }
  if (rest.length) {
    tl.fromTo(rest, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.09 }, 0.45);
  }
  if (shot) {
    tl.fromTo(
      shot,
      { opacity: 0, y: 120 },
      { opacity: 1, y: 0, duration: 1.3, ease: EASE_EXPO, clearProps: 'transform' },
      0.3
    );
  }
}

function headerReveal(
  section: Element,
  tl: gsap.core.Timeline,
  light = false
) {
  const label = section.querySelector(light ? '.ps-label' : '.ps-label');
  const intro = section.querySelector('.ps-intro');
  gsap.set([label, intro].filter(Boolean), { opacity: 0, y: 28 });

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
}

function setupOverview(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('[data-section="overview"]');
  if (!section) return;

  const side = section.querySelectorAll('.ps-sum-title, .ps-sum-lead');
  const steps = section.querySelectorAll('.ps-sum-step');

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 72%', once: true },
    onStart: () => onComplete?.()
  });

  if (side.length) tl.fromTo(side, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0);
  if (steps.length) {
    tl.fromTo(
      steps,
      { opacity: 0, y: 48 },
      { opacity: 1, y: 0, duration: 1, ease: EASE_EXPO, stagger: 0.12, clearProps: 'transform' },
      0.15
    );
  }
}

function setupImpact(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('[data-section="impact"]');
  if (!section) return;

  const head = section.querySelectorAll('.ps-imp-title, .ps-imp-intro, .ps-imp-cols');
  const rows = section.querySelectorAll('.ps-imp-row');

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 72%', once: true },
    onStart: () => onComplete?.()
  });

  if (head.length) tl.fromTo(head, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0);

  // Cada fila: primero el antes, luego el ahora se abre de izquierda a derecha
  rows.forEach((row, i) => {
    const before = row.querySelector('.ps-imp-before');
    const after = row.querySelector('.ps-imp-after');
    const arrow = row.querySelector('.ps-imp-arrow');
    const at = 0.25 + i * 0.14;
    if (before) tl.fromTo(before, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, clearProps: 'transform' }, at);
    if (after) {
      tl.fromTo(
        after,
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: EASE_EXPO, clearProps: 'clipPath' },
        at + 0.2
      );
    }
    if (arrow) tl.fromTo(arrow, { opacity: 0 }, { opacity: 1, duration: 0.5 }, at + 0.3);
  });
}

function setupStory(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('[data-section="story"]');
  if (!section) return;

  const cards = section.querySelectorAll('.ps-story-card');
  gsap.set(cards, { opacity: 0, y: 48 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 72%', once: true },
    onStart: () => onComplete?.()
  });

  if (cards.length) {
    tl.to(cards, { opacity: 1, y: 0, duration: 0.85, stagger: 0.16, ease: EASE_SOFT }, 0);

    cards.forEach((card, i) => {
      const kicker = card.querySelector('.ps-story-kicker');
      const title = card.querySelector('.ps-story-title');
      const text = card.querySelector('p');
      const delay = 0.1 + i * 0.16;

      if (kicker) {
        gsap.fromTo(
          kicker,
          { opacity: 0, letterSpacing: '0.28em' },
          {
            opacity: 1, letterSpacing: '0.12em', duration: 0.55, delay,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (title) {
        gsap.fromTo(
          title,
          { opacity: 0, y: 16 },
          {
            opacity: 1, y: 0, duration: 0.55, delay: delay + 0.08,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (text) {
        gsap.fromTo(
          text,
          { opacity: 0, y: 12 },
          {
            opacity: 1, y: 0, duration: 0.55, delay: delay + 0.16,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
    });
  }
}

function setupFeatures(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('[data-section="features"]');
  if (!section) return;

  const side = section.querySelectorAll('.ps-cap-title, .ps-cap-lead');
  const shot = section.querySelector('.ps-cap-shot');
  const items = section.querySelectorAll('.ps-cap-item');

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 72%', once: true },
    onStart: () => onComplete?.()
  });

  if (side.length) tl.fromTo(side, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0);
  if (shot) tl.fromTo(shot, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: EASE_EXPO, clearProps: 'transform' }, 0.2);
  if (items.length) {
    tl.fromTo(
      items,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, clearProps: 'transform' },
      0.15
    );
  }
}

function setupBusiness(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('[data-section="business"]');
  if (!section) return;

  const items = section.querySelectorAll('.ps-impact-list li');
  gsap.set(items, { opacity: 0, x: -20 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 74%', once: true },
    onStart: () => onComplete?.()
  });

  headerReveal(section, tl);
  if (items.length) {
    tl.to(items, { opacity: 1, x: 0, duration: 0.55, stagger: 0.08 }, 0.28);
  }
}

function setupGallery(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('[data-section="gallery"]');
  if (!section) return;

  const head = section.querySelectorAll('.ps-gal-title, .ps-gal-now');
  const track = section.querySelector<HTMLElement>('.ps-gal-track');
  const slides = Array.from(section.querySelectorAll<HTMLElement>('.ps-gal-slide'));
  const imgs = slides.map((s) => s.querySelector('img')).filter(Boolean) as HTMLElement[];
  const nameEl = section.querySelector<HTMLElement>('.ps-gal-now-name');
  const countEl = section.querySelector<HTMLElement>('.ps-gal-now-count');
  const barFill = section.querySelector<HTMLElement>('.ps-gal-bar-fill');

  gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 72%', once: true },
    onStart: () => onComplete?.()
  }).fromTo(head, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0);

  if (!track || slides.length < 2) return;

  const mm = gsap.matchMedia();

  // Escritorio: la sección queda fija y las pantallas pasan de derecha a izquierda
  mm.add('(min-width: 969px)', () => {
    section.classList.add('is-pinned');
    let active = -1;

    // Recorrido exacto para pasar del centro de la primera pantalla al de la última
    const distance = () => Math.max(0, slides[slides.length - 1].offsetLeft - slides[0].offsetLeft);

    const focus = () => {
      const center = window.innerWidth / 2;
      let closest = 0;
      let best = Infinity;
      slides.forEach((slide, i) => {
        const r = slide.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - center);
        const t = Math.min(1, d / (window.innerWidth * 0.6));
        gsap.set(imgs[i], { scale: 1 - t * 0.18, opacity: 1 - t * 0.55 });
        if (d < best) { best = d; closest = i; }
      });
      if (closest !== active) {
        active = closest;
        if (nameEl) nameEl.textContent = slides[closest].dataset['name'] ?? '';
        if (countEl) countEl.textContent = `${closest + 1} de ${slides.length}`;
      }
    };

    gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      // El foco se calcula en cada tick del tween (no del scroll) para seguir el suavizado del scrub
      onUpdate: focus,
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.8,
        // Al soltar el scroll, la galería se asienta en la pantalla más cercana, centrada
        snap: { snapTo: 1 / (slides.length - 1), duration: { min: 0.25, max: 0.6 }, delay: 0.08, ease: 'power2.inOut', inertia: false },
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (barFill) gsap.set(barFill, { scaleX: self.progress });
        },
        onRefresh: focus
      }
    });

    focus();

    return () => {
      section.classList.remove('is-pinned');
      gsap.set(imgs, { clearProps: 'transform,opacity' });
    };
  });
}

function setupStack(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('[data-section="stack"]');
  if (!section) return;

  const head = section.querySelectorAll('.ps-stk-title, .ps-stk-lead');
  gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 76%', once: true },
    onStart: () => onComplete?.()
  }).fromTo(head, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, clearProps: 'transform' });

  // Cada grupo entra al llegar: primero el bloque, luego su nombre y sus herramientas en cascada
  section.querySelectorAll('.ps-stk-group').forEach((group) => {
    const label = group.querySelector('.ps-stk-group-head');
    const items = group.querySelectorAll('.ps-stk-item');
    const pics = group.querySelectorAll('.ps-stk-visual img, .ps-stk-serp');
    gsap.timeline({
      defaults: { ease: EASE },
      scrollTrigger: { trigger: group, start: 'top 84%', once: true }
    })
      .fromTo(group, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, clearProps: 'transform' })
      .fromTo(label, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, clearProps: 'transform' }, 0.15)
      .fromTo(items, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, clearProps: 'transform' }, 0.25)
      // Las pantallas suben desde el borde del bloque de color, una tras otra
      .fromTo(pics, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, clearProps: 'transform' }, 0.2);
  });
}
function setupPlans(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('[data-section="plans"]');
  if (!section) return;

  const cards = section.querySelectorAll('.ps-plan-card');
  gsap.set(cards, { opacity: 0, y: 52, rotateX: 8 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 72%', once: true },
    onStart: () => onComplete?.()
  });

  headerReveal(section, tl);
  if (cards.length) {
    tl.to(
      cards,
      { opacity: 1, y: 0, rotateX: 0, duration: 0.85, stagger: 0.12, ease: EASE_SOFT },
      0.3
    );

    cards.forEach((card, i) => {
      const price = card.querySelector('.ps-plan-price');
      const features = card.querySelectorAll('.ps-plan-features li');
      const cta = card.querySelector('.ps-plan-cta');
      const delay = 0.4 + i * 0.12;

      if (price) {
        gsap.fromTo(
          price,
          { opacity: 0, y: 16, scale: 0.94 },
          {
            opacity: 1, y: 0, scale: 1, duration: 0.6, delay, ease: 'back.out(1.4)',
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (features.length) {
        gsap.fromTo(
          features,
          { opacity: 0, x: -10 },
          {
            opacity: 1, x: 0, duration: 0.4, stagger: 0.04, delay: delay + 0.1,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (cta) {
        gsap.fromTo(
          cta,
          { opacity: 0, y: 12 },
          {
            opacity: 1, y: 0, duration: 0.5, delay: delay + 0.25,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
    });
  }
}

function setupRelated(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('[data-section="related"]');
  if (!section) return;

  const link = section.querySelector('.ps-link');
  const cards = section.querySelectorAll('.ps-related-card');

  gsap.set([link].filter(Boolean), { opacity: 0, x: -12 });
  gsap.set(cards, { opacity: 0, y: 48 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 74%', once: true },
    onStart: () => onComplete?.()
  });

  headerReveal(section, tl);
  if (link) tl.to(link, { opacity: 1, x: 0, duration: 0.55 }, 0.2);
  if (cards.length) {
    tl.to(cards, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: EASE_SOFT }, 0.3);

    cards.forEach((card, i) => {
      const media = card.querySelector('.ps-related-media img');
      const info = card.querySelector('.ps-related-info');
      if (media) {
        gsap.fromTo(
          media,
          { scale: 1.16 },
          {
            scale: 1, duration: 1.15, delay: 0.35 + i * 0.12, ease: EASE_SOFT,
            scrollTrigger: { trigger: section, start: 'top 74%', once: true }
          }
        );
      }
      if (info) {
        gsap.fromTo(
          info,
          { opacity: 0, y: 20 },
          {
            opacity: 1, y: 0, duration: 0.6, delay: 0.45 + i * 0.12,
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
    scrollTrigger: { trigger: section, start: 'top 85%', once: true },
    onStart: () => onComplete?.()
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
      { boxShadow: '0 20px 50px rgba(0,0,0,0.25)', duration: 0.45, yoyo: true, repeat: 1 },
      0.15
    );
  }
  if (outline) {
    tl.fromTo(
      outline,
      { opacity: 0, y: 32, filter: 'blur(6px)', letterSpacing: '0.06em' },
      {
        opacity: 1, y: 0, filter: 'blur(0px)', letterSpacing: '0.01em',
        duration: 0.85, ease: EASE_EXPO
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
