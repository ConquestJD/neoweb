import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type HomeGsapCallbacks = {
  onServicesStart?: () => void;
  onServicesComplete?: () => void;
  onWhyComplete?: () => void;
  onPortfolioComplete?: () => void;
  onFaqComplete?: () => void;
  onCtaComplete?: () => void;
};

const EASE = 'power3.out';
const EASE_SOFT = 'power2.out';
const EASE_EXPO = 'expo.out';

/**
 * Animaciones GSAP específicas por sección del home.
 * Devuelve una función de cleanup (ctx.revert).
 */
export function initHomeGsapAnimations(
  root: HTMLElement,
  callbacks: HomeGsapCallbacks = {}
): () => void {
  ScrollTrigger.config({
    ignoreMobileResize: true,
    autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load'
  });

  // La clase cambia el alto de las escenas; debe estar puesta antes de medirlas
  root.classList.add('gsap-enabled');

  const ctx = gsap.context(() => {
    setupHero(root);
    setupServices(root, callbacks.onServicesStart, callbacks.onServicesComplete);
    setupWhy(root, callbacks.onWhyComplete);
    setupPortfolio(root, callbacks.onPortfolioComplete);
    setupProcess(root);
    setupFaq(root, callbacks.onFaqComplete);
    setupCta(root, callbacks.onCtaComplete);
  }, root);

  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => ctx.revert();
}

function setupHero(root: HTMLElement) {
  const section = root.querySelector('.hero-section-enhanced');
  if (!section) return;

  const video = section.querySelector('.hero-video');
  const overlay = section.querySelector('.hero-video-overlay');
  const title = section.querySelector('.hero-title-enhanced');
  const cta = section.querySelector('.hero-cta');
  const desc = section.querySelector('.hero-description-enhanced');

  gsap.set([title, cta, desc].filter(Boolean), { opacity: 0, y: 36 });
  if (video) gsap.set(video, { scale: 1.12, opacity: 0.35 });
  if (overlay) gsap.set(overlay, { opacity: 0 });

  const tl = gsap.timeline({ defaults: { ease: EASE } });

  if (video) {
    tl.to(video, { scale: 1, opacity: 1, duration: 1.8, ease: EASE_SOFT }, 0);
  }
  if (overlay) {
    tl.to(overlay, { opacity: 1, duration: 1.2 }, 0.15);
  }
  if (title) {
    tl.fromTo(
      title,
      { opacity: 0, y: 56, clipPath: 'inset(0 0 100% 0)' },
      {
        opacity: 1,
        y: 0,
        clipPath: 'inset(0% 0% -0.4em 0%)',
        duration: 1.15,
        ease: EASE_EXPO,
        onComplete: () => gsap.set(title, { clipPath: 'none' })
      },
      0.35
    );
  }
  if (cta) {
    tl.fromTo(
      cta,
      { opacity: 0, scale: 0.82, y: 24 },
      { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: 'back.out(1.6)' },
      0.75
    );
  }
  if (desc) {
    tl.fromTo(
      desc,
      { opacity: 0, y: 20, filter: 'blur(6px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.85 },
      0.95
    );
  }
}

function setupServices(
  root: HTMLElement,
  onStart?: () => void,
  onComplete?: () => void
) {
  const section = root.querySelector<HTMLElement>('#services-section');
  if (!section) return;

  const header = section.querySelectorAll('.services-header > *');
  const scenes = Array.from(section.querySelectorAll<HTMLElement>('.services-scene'));
  const isWide = window.matchMedia('(min-width: 1024px)').matches;

  // Título y texto de la sección
  gsap.from(header, {
    opacity: 0,
    y: 28,
    duration: 0.8,
    stagger: 0.08,
    ease: EASE,
    scrollTrigger: { trigger: section, start: 'top 78%', once: true },
    onStart: () => onStart?.(),
    onComplete: () => onComplete?.()
  });

  scenes.forEach((scene) => {
    const media = scene.querySelector<HTMLElement>('.services-scene-media');
    const shot = media?.querySelector<HTMLImageElement>('img');
    const scrim = scene.querySelector<HTMLElement>('.services-scene-scrim');
    const text = scene.querySelectorAll('.services-scene-text > *');
    if (!media || !shot || !scrim) return;

    // Empieza como una ventana al centro y se abre hasta ocupar toda la pantalla;
    // luego aparece el texto y la web sigue bajando un poco mientras se lee
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: scene,
        start: 'top 35%',
        end: 'bottom bottom',
        scrub: 0.6,
        invalidateOnRefresh: true
      }
    });

    tl.fromTo(
      media,
      { clipPath: isWide ? 'inset(10% 38% round 12px)' : 'inset(16% 20% round 12px)' },
      // Mismo formato al inicio y al final para que el navegador no lo simplifique
      { clipPath: 'inset(0.01% 0.01% round 0.1px)', duration: 1, ease: 'power2.inOut' }
    )
      .fromTo(shot, { scale: 1.2 }, { scale: 1, duration: 1, ease: 'power2.out' }, 0)
      .fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.85)
      .fromTo(
        text,
        { opacity: 0, y: 48 },
        { opacity: 1, y: 0, duration: 0.3, stagger: 0.06, ease: EASE },
        1
      )
      .to(shot, { objectPosition: '50% 30%', duration: 0.9 }, 1);
  });

  setupServicesCursor(section);
}

function setupServicesCursor(section: HTMLElement) {
  const cursor = section.querySelector<HTMLElement>('.services-cursor');
  if (!cursor || !window.matchMedia('(hover: hover)').matches) return;

  const moveX = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3.out' });
  const moveY = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3.out' });

  // Si la página se mueve bajo un mouse quieto, el cursor se esconde
  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: () => cursor.classList.remove('is-visible')
  });

  section.querySelectorAll<HTMLElement>('.services-scene-media').forEach((visual) => {
    visual.addEventListener('pointerenter', (event) => {
      gsap.set(cursor, { x: event.clientX + 16, y: event.clientY + 16 });
      cursor.classList.add('is-visible');
    });
    visual.addEventListener('pointermove', (event) => {
      cursor.classList.add('is-visible');
      moveX(event.clientX + 16);
      moveY(event.clientY + 16);
    });
    visual.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
  });
}

function setupCompactStory(
  stage: Element,
  layerSelector: string,
  onComplete?: () => void
) {
  const layers = stage.querySelectorAll(layerSelector);
  const steps = Math.max(1, layers.length);
  const stageEl = stage as HTMLElement;

  const fitStage = () => {
    const h = window.innerHeight;
    gsap.set(stageEl, { height: h, maxHeight: h });
  };

  fitStage();
  onComplete?.();

  ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => `+=${Math.max(1, steps - 1) * window.innerHeight}`,
    pin: true,
    pinSpacing: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onRefresh: fitStage
  });
}

function setupWhy(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('#reasons-section');
  if (!section) return;

  gsap.from(section.querySelectorAll('.reasons-header > *'), {
    opacity: 0,
    y: 28,
    duration: 0.8,
    stagger: 0.08,
    ease: EASE,
    scrollTrigger: { trigger: section, start: 'top 78%', once: true },
    onComplete: () => onComplete?.()
  });

  section.querySelectorAll<HTMLElement>('.reason').forEach((reason) => {
    const visual = reason.querySelector<HTMLElement>('.reason-visual');
    const text = reason.querySelectorAll('.reason-text > *');
    if (!visual) return;

    // El escenario se abre desde el centro y el texto entra por partes
    gsap.fromTo(
      visual,
      { clipPath: 'inset(8% 8% round 8px)', opacity: 0 },
      {
        clipPath: 'inset(0% 0% round 8px)',
        opacity: 1,
        duration: 1.1,
        ease: EASE_EXPO,
        scrollTrigger: { trigger: reason, start: 'top 80%', once: true }
      }
    );
    gsap.from(text, {
      opacity: 0,
      y: 28,
      duration: 0.7,
      stagger: 0.08,
      ease: EASE,
      scrollTrigger: { trigger: reason, start: 'top 72%', once: true }
    });
    // Los checks se marcan uno tras otro
    gsap.from(reason.querySelectorAll('.reason-points .material-icons'), {
      scale: 0,
      rotate: -45,
      duration: 0.5,
      stagger: 0.12,
      ease: 'back.out(2)',
      scrollTrigger: { trigger: reason, start: 'top 60%', once: true }
    });

    setupReasonTilt(visual);

    // Cada escena se representa cuando llega a la mitad de la pantalla
    const tl = gsap.timeline({
      defaults: { ease: EASE },
      scrollTrigger: { trigger: visual, start: 'top 60%', once: true }
    });

    switch (reason.dataset['visual']) {
      case 'chat': {
        const msgs = visual.querySelectorAll<HTMLElement>('.rv-msg');
        const typing = visual.querySelector<HTMLElement>('.rv-typing');
        const last = msgs[msgs.length - 1];
        gsap.set(msgs, { opacity: 0, y: 16, scale: 0.96 });
        tl.to(msgs[0], { opacity: 1, y: 0, scale: 1, duration: 0.5 }, 0.3)
          .to(msgs[1], { opacity: 1, y: 0, scale: 1, duration: 0.5 }, 1.1);
        if (typing) {
          tl.set(typing, { display: 'inline-flex' }, 1.8).set(typing, { display: 'none' }, 3.1);
        }
        tl.to(last, { opacity: 1, y: 0, scale: 1, duration: 0.5 }, 3.1);
        // El cliente lee los mensajes: los checks se vuelven azules
        tl.call(() => {
          visual.querySelectorAll('.rv-tick').forEach((tick) => tick.classList.add('is-read'));
        }, [], 4);
        break;
      }
      case 'code': {
        const lines = visual.querySelectorAll('.rv-line');
        gsap.set(lines, { opacity: 0, x: -10 });
        tl.to(lines, { opacity: 1, x: 0, duration: 0.35, stagger: 0.14 }, 0.2);
        break;
      }
      case 'search': {
        const query = visual.querySelector<HTMLElement>('.rv-search-query');
        const results = visual.querySelectorAll('.rv-result');
        const full = query?.dataset['query'] ?? '';
        gsap.set(results, { opacity: 0, y: 20 });
        if (query) {
          query.textContent = '';
          const typed = { n: 0 };
          tl.to(typed, {
            n: full.length,
            duration: full.length * 0.06,
            ease: 'none',
            onUpdate: () => { query.textContent = full.slice(0, Math.round(typed.n)); }
          }, 0.3);
        }
        tl.to(results, { opacity: 1, y: 0, duration: 0.6, stagger: 0.15 }, '+=0.3');
        break;
      }
      case 'mail': {
        const rows = visual.querySelectorAll('.rv-mail-row, .rv-mail-body');
        const mark = visual.querySelector<HTMLElement>('mark');
        gsap.set(rows, { opacity: 0, y: 12 });
        tl.to(rows, { opacity: 1, y: 0, duration: 0.45, stagger: 0.12 }, 0.2);
        if (mark) {
          tl.fromTo(mark, { '--mark': '0%' }, { '--mark': '100%', duration: 0.7, ease: 'power2.inOut' }, '+=0.1');
        }
        const send = visual.querySelector<HTMLElement>('.rv-mail-send');
        if (send) {
          gsap.set(send, { opacity: 0, y: 12 });
          tl.to(send, { opacity: 1, y: 0, duration: 0.45 }, '+=0.1')
            .to(send, { scale: 0.94, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, '+=0.4')
            .call(() => markMailSent(send, true));
          // También se puede enviar a mano: vuelve a "Enviar" y se envía de nuevo
          send.addEventListener('click', () => {
            markMailSent(send, false);
            gsap.delayedCall(0.35, () => markMailSent(send, true));
          });
        }
        break;
      }
    }
  });
}

function markMailSent(send: HTMLElement, sent: boolean) {
  const label = send.querySelector('.rv-send-label');
  const icon = send.querySelector('.material-icons');
  send.classList.toggle('is-sent', sent);
  if (label) label.textContent = sent ? 'Enviado' : 'Enviar';
  if (icon) icon.textContent = sent ? 'check' : 'send';
}

/** El contenido del escenario se inclina hacia el cursor y una luz lo sigue */
function setupReasonTilt(visual: HTMLElement) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const content = visual.querySelector<HTMLElement>(':scope > :not(.rv-glow)');
  if (!content) return;

  gsap.set(content, { transformPerspective: 1000 });
  const rotateX = gsap.quickTo(content, 'rotationX', { duration: 0.6, ease: 'power3.out' });
  const rotateY = gsap.quickTo(content, 'rotationY', { duration: 0.6, ease: 'power3.out' });

  visual.addEventListener('pointermove', (event) => {
    const box = visual.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    visual.style.setProperty('--mx', `${x * 100}%`);
    visual.style.setProperty('--my', `${y * 100}%`);
    rotateY((x - 0.5) * 8);
    rotateX((0.5 - y) * 6);
  });
  visual.addEventListener('pointerleave', () => {
    rotateX(0);
    rotateY(0);
  });
}

function setupPortfolio(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('#portfolio-section');
  if (!section) return;

  const marquee = section.querySelector('.portfolio-marquee');
  const label = section.querySelector('.portfolio-label');
  const intro = section.querySelector('.portfolio-intro');
  const link = section.querySelector('.portfolio-view-all-link');
  const cards = section.querySelectorAll('.portfolio-card');

  gsap.set([marquee, label, intro, link].filter(Boolean), { opacity: 0 });
  gsap.set(cards, { opacity: 0, y: 64, rotateX: 8 });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: {
      trigger: section,
      start: 'top 70%',
      once: true
    },
    onComplete: () => onComplete?.()
  });

  if (marquee) {
    tl.fromTo(
      marquee,
      { opacity: 0, y: -24 },
      { opacity: 1, y: 0, duration: 0.8 },
      0
    );
  }
  if (label) {
    tl.fromTo(
      label,
      { opacity: 0, y: 36, clipPath: 'inset(0 0 100% 0)' },
      { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.95, ease: EASE_EXPO },
      0.1
    );
  }
  if (intro) {
    tl.fromTo(intro, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7 }, 0.25);
  }
  if (link) {
    tl.fromTo(
      link,
      { opacity: 0, x: -16 },
      { opacity: 1, x: 0, duration: 0.55 },
      0.35
    );
  }
  if (cards.length) {
    tl.to(
      cards,
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.85,
        stagger: { each: 0.12, from: 'start' },
        ease: EASE_SOFT
      },
      0.4
    );

    cards.forEach((card, i) => {
      const media = card.querySelector('.portfolio-card-media');
      const info = card.querySelector('.portfolio-card-info');
      const arrow = card.querySelector('.portfolio-card-arrow');
      if (media) {
        gsap.fromTo(
          media,
          { scale: 1.18 },
          {
            scale: 1,
            duration: 1.2,
            ease: EASE_SOFT,
            delay: 0.45 + i * 0.12,
            scrollTrigger: {
              trigger: section,
              start: 'top 70%',
              once: true
            }
          }
        );
      }
      if (info) {
        gsap.fromTo(
          info,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            delay: 0.55 + i * 0.12,
            scrollTrigger: {
              trigger: section,
              start: 'top 70%',
              once: true
            }
          }
        );
      }
      if (arrow) {
        gsap.fromTo(
          arrow,
          { opacity: 0, rotate: -25, scale: 0.6 },
          {
            opacity: 1,
            rotate: 0,
            scale: 1,
            duration: 0.55,
            delay: 0.7 + i * 0.12,
            ease: 'back.out(1.8)',
            scrollTrigger: {
              trigger: section,
              start: 'top 70%',
              once: true
            }
          }
        );
      }
    });
  }
}

function setupProcess(root: HTMLElement) {
  const section = root.querySelector('.process-section');
  if (!section) return;

  const compactProcess = window.matchMedia('(max-width: 768px)').matches;
  const wrap = section.querySelector('.process-accordion-wrap');

  if (compactProcess && wrap) {
    setupCompactStory(wrap, '.process-accordion-bg-layer');
    return;
  }

  const label = section.querySelector('.process-label');
  const intro = section.querySelector('.process-intro');
  const panels = section.querySelectorAll('.process-panel');
  const numbers = section.querySelectorAll('.process-panel-number');

  gsap.set([label, intro].filter(Boolean), { opacity: 0, y: 28 });
  if (wrap) gsap.set(wrap, { opacity: 0, y: 56 });
  gsap.set(panels, { opacity: 0.35 });
  gsap.set(numbers, { opacity: 0, y: 16 });

  const headerTl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: {
      trigger: section,
      start: 'top 75%',
      once: true
    }
  });

  if (label) {
    headerTl.fromTo(
      label,
      { opacity: 0, y: 36, clipPath: 'inset(0 0 100% 0)' },
      { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: EASE_EXPO },
      0
    );
  }
  if (intro) {
    headerTl.to(intro, { opacity: 1, y: 0, duration: 0.7 }, 0.15);
  }

  const accordionTl = gsap.timeline({
    defaults: { ease: EASE_SOFT },
    scrollTrigger: {
      trigger: wrap || section,
      start: 'top 78%',
      once: true
    }
  });

  if (wrap) {
    accordionTl.to(wrap, { opacity: 1, y: 0, duration: 0.9 }, 0);
  }
  if (panels.length) {
    accordionTl.to(
      panels,
      { opacity: 1, duration: 0.7, stagger: 0.08 },
      0.15
    );
  }
  if (numbers.length) {
    accordionTl.to(
      numbers,
      { opacity: 1, y: 0, duration: 0.55, stagger: 0.07 },
      0.25
    );
  }

  const bgLayers = section.querySelectorAll('.process-accordion-bg-layer');
  if (bgLayers.length && wrap) {
    gsap.fromTo(
      bgLayers,
      { scale: 1.08 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2
        }
      }
    );
  }
}

function setupFaq(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('#faq-section');
  if (!section) return;

  const label = section.querySelector('.faq-label');
  const intro = section.querySelector('.faq-intro');
  const items = section.querySelectorAll('.faq-item');
  const contact = section.querySelector('.faq-contact-link');

  gsap.set([label, intro, contact].filter(Boolean), { opacity: 0 });
  gsap.set(items, { opacity: 0, y: 32 });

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
      { opacity: 0, y: 30, clipPath: 'inset(0 0 100% 0)' },
      { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.85, ease: EASE_EXPO },
      0
    );
  }
  if (intro) {
    tl.fromTo(intro, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.65 }, 0.12);
  }
  if (items.length) {
    tl.to(
      items,
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: EASE_SOFT
      },
      0.25
    );

    const numbers = section.querySelectorAll('.faq-number');
    const chevrons = section.querySelectorAll('.faq-chevron');
    if (numbers.length) {
      tl.from(
        numbers,
        { opacity: 0, rotate: -12, duration: 0.45, stagger: 0.08 },
        0.3
      );
    }
    if (chevrons.length) {
      tl.from(
        chevrons,
        { opacity: 0, scale: 0.5, duration: 0.4, stagger: 0.08, ease: 'back.out(2)' },
        0.4
      );
    }
  }
  if (contact) {
    tl.fromTo(
      contact,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.55 },
      0.55
    );
  }
}

function setupCta(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('#cta-section');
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

  // Botón primero: no esperar al outline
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
      {
        opacity: 0,
        y: 32,
        letterSpacing: '0.06em',
        filter: 'blur(6px)'
      },
      {
        opacity: 1,
        y: 0,
        letterSpacing: '0.01em',
        filter: 'blur(0px)',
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
