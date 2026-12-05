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

function setupPlans(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.svc-plans');
  if (!section) return;

  const label = section.querySelector('.svc-label');
  const intro = section.querySelector('.svc-intro');
  const highlightsTitle = section.querySelector('.svc-plans-highlights-title');
  const highlights = section.querySelectorAll('.svc-plans-highlights li');
  const cards = section.querySelectorAll('.svc-plan-card');
  const benefits = section.querySelector('.svc-plans-benefits');
  const benefitItems = section.querySelectorAll('.svc-plans-benefits-list li');
  const guarantee = section.querySelector('.svc-plans-guarantee');
  const compareHead = section.querySelector('.svc-plans-compare-head');
  const compareTable = section.querySelector('.svc-plans-compare-scroll');
  const compareRows = section.querySelectorAll('.svc-compare-table tbody tr');

  const compactPlans = window.matchMedia('(max-width: 900px)').matches;

  gsap.set([label, intro, highlightsTitle, benefits, guarantee, compareHead, compareTable].filter(Boolean), {
    opacity: 0
  });
  gsap.set(highlights, { opacity: 0, y: 14 });
  gsap.set(cards, compactPlans ? { opacity: 0, y: 28 } : { opacity: 0, y: 56, rotateX: 10 });
  gsap.set(benefitItems, { opacity: 0, y: 16 });
  gsap.set(compareRows, { opacity: 0, x: -12 });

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
      { opacity: 0, y: 36, clipPath: 'inset(0 0 100% 0)' },
      { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: EASE_EXPO },
      0
    );
  }
  if (intro) {
    tl.fromTo(intro, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7 }, 0.12);
  }
  if (highlightsTitle) {
    tl.to(highlightsTitle, { opacity: 1, duration: 0.5 }, 0.2);
  }
  if (highlights.length) {
    tl.to(
      highlights,
      { opacity: 1, y: 0, duration: 0.45, stagger: 0.05 },
      0.28
    );
  }
  if (cards.length) {
    tl.to(
      cards,
      compactPlans
        ? { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: EASE_SOFT }
        : {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.85,
            stagger: 0.12,
            ease: EASE_SOFT
          },
      0.4
    );

    cards.forEach((card, i) => {
      const name = card.querySelector('.svc-plan-name');
      const price = card.querySelector('.svc-plan-price');
      const tag = card.querySelector('.svc-plan-tag');
      const benefit = card.querySelector('.svc-plan-benefit');
      const features = card.querySelectorAll('.svc-plan-features li');
      const cta = card.querySelector('.svc-plan-cta');
      const delay = 0.45 + i * 0.12;

      if (name) {
        gsap.fromTo(
          name,
          { opacity: 0, letterSpacing: '0.28em' },
          {
            opacity: 1,
            letterSpacing: '0.14em',
            duration: 0.55,
            delay,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (price) {
        gsap.fromTo(
          price,
          { opacity: 0, y: 20, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            delay: delay + 0.08,
            ease: 'back.out(1.4)',
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (tag) {
        gsap.fromTo(
          tag,
          { opacity: 0, scale: 0.7, y: -8 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.45,
            delay: delay + 0.05,
            ease: 'back.out(2)',
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (benefit) {
        gsap.fromTo(
          benefit,
          { opacity: 0, x: -16 },
          {
            opacity: 1,
            x: 0,
            duration: 0.55,
            delay: delay + 0.15,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (features.length) {
        gsap.fromTo(
          features,
          { opacity: 0, x: -10 },
          {
            opacity: 1,
            x: 0,
            duration: 0.4,
            stagger: 0.04,
            delay: delay + 0.2,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
      if (cta) {
        gsap.fromTo(
          cta,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            delay: delay + 0.35,
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
    });
  }

  if (benefits) {
    tl.fromTo(
      benefits,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.75 },
      '-=0.2'
    );
  }
  if (benefitItems.length) {
    tl.to(
      benefitItems,
      { opacity: 1, y: 0, duration: 0.45, stagger: 0.05 },
      '-=0.35'
    );
  }
  if (guarantee) {
    tl.fromTo(
      guarantee,
      { opacity: 0, y: 20, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.7 },
      '-=0.15'
    );
  }
  if (compareHead) {
    tl.fromTo(
      compareHead,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.65 },
      '-=0.1'
    );
  }
  if (compareTable) {
    tl.fromTo(
      compareTable,
      { opacity: 0, y: 32 },
      { opacity: 1, y: 0, duration: 0.75 },
      '-=0.3'
    );
  }
  if (compareRows.length) {
    tl.to(
      compareRows,
      { opacity: 1, x: 0, duration: 0.4, stagger: 0.035 },
      '-=0.45'
    );
  }
}

function setupIncludes(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.svc-includes');
  if (!section) return;

  const label = section.querySelector('.svc-label');
  const intro = section.querySelector('.svc-intro');
  const items = section.querySelectorAll('.svc-list-item');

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
      { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: EASE_SOFT },
      0.25
    );

    items.forEach((item, i) => {
      const number = item.querySelector('.svc-list-number');
      const title = item.querySelector('.svc-list-title');
      const desc = item.querySelector('.svc-list-desc');
      const arrow = item.querySelector('.svc-list-arrow');
      const delay = 0.3 + i * 0.08;

      if (number) {
        gsap.fromTo(
          number,
          { opacity: 0, x: -16 },
          {
            opacity: 1,
            x: 0,
            duration: 0.45,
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
            delay: delay + 0.05,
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
      if (arrow) {
        gsap.fromTo(
          arrow,
          { opacity: 0, rotate: -20, scale: 0.6 },
          {
            opacity: 1,
            rotate: 0,
            scale: 1,
            duration: 0.45,
            delay: delay + 0.18,
            ease: 'back.out(1.8)',
            scrollTrigger: { trigger: section, start: 'top 72%', once: true }
          }
        );
      }
    });
  }
}

function setupProcess(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.svc-process');
  if (!section) return;

  const label = section.querySelector('.svc-label');
  const intro = section.querySelector('.svc-intro');
  const wrap = section.querySelector('.svc-process-accordion-wrap');
  const panels = section.querySelectorAll('.svc-process-panel');
  const numbers = section.querySelectorAll('.svc-process-panel-number');
  const bgLayers = section.querySelectorAll('.svc-process-accordion-bg-layer');

  const compactProcess = window.matchMedia('(max-width: 768px)').matches;

  gsap.set([label, intro].filter(Boolean), { opacity: 0, y: 28 });
  if (wrap && !compactProcess) {
    gsap.set(wrap, { opacity: 0, y: 48 });
  }
  if (!compactProcess) {
    gsap.set(panels, { opacity: 0.3 });
    gsap.set(numbers, { opacity: 0, y: 14 });
  }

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
  if (wrap && !compactProcess) {
    tl.to(wrap, { opacity: 1, y: 0, duration: 0.9, ease: EASE_SOFT }, 0.25);
  }
  if (panels.length && !compactProcess) {
    tl.to(panels, { opacity: 1, duration: 0.7, stagger: 0.08 }, 0.4);
  }
  if (numbers.length && !compactProcess) {
    tl.to(numbers, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07 }, 0.5);
  }

  if (bgLayers.length && wrap && !compactProcess) {
    gsap.fromTo(
      bgLayers,
      { scale: 1.1 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.15
        }
      }
    );
  }

  if (compactProcess && wrap) {
    const steps = Math.max(
      1,
      wrap.querySelectorAll('.svc-process-accordion-bg-layer').length
    );
    ScrollTrigger.create({
      trigger: wrap,
      start: 'top top',
      end: () => `+=${Math.max(1, steps - 1) * window.innerHeight}`,
      pin: true,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true
    });
  }
}

function setupCta(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.svc-cta');
  if (!section) return;

  const outline = section.querySelector('.svc-cta-outline');
  const title = section.querySelector('.svc-cta-title');
  const desc = section.querySelector('.svc-cta-desc');
  const magnet = section.querySelector('.svc-magnet-wrap');
  const btn = section.querySelector('.svc-magnet-btn');
  const link = section.querySelector('.svc-cta-link');

  gsap.set([outline, title, desc, magnet, link].filter(Boolean), { opacity: 0 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: {
      trigger: section,
      start: 'top 85%',
      once: true
    },
    onComplete: () => onComplete?.()
  });

  // Botón primero: no esperar a outline/título/desc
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
        boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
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
      { opacity: 0, y: 28, filter: 'blur(6px)', letterSpacing: '0.06em' },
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
  if (title) {
    tl.fromTo(
      title,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.5 },
      0.1
    );
  }
  if (desc) {
    tl.fromTo(desc, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45 }, 0.18);
  }
  if (link) {
    tl.fromTo(
      link,
      { opacity: 0, y: 12, x: -6 },
      { opacity: 1, y: 0, x: 0, duration: 0.4 },
      0.22
    );
  }
}
