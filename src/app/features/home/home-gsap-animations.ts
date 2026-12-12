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

  let stopHero = () => {};
  const ctx = gsap.context(() => {
    stopHero = setupHero(root);
    setupServices(root, callbacks.onServicesStart, callbacks.onServicesComplete);
    setupWhy(root, callbacks.onWhyComplete);
    setupPortfolio(root, callbacks.onPortfolioComplete);
    setupProcess(root);
    setupFaq(root, callbacks.onFaqComplete);
    setupCta(root, callbacks.onCtaComplete);
  }, root);

  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => {
    stopHero();
    ctx.revert();
  };
}

function setupHero(root: HTMLElement): () => void {
  const section = root.querySelector<HTMLElement>('#hero');
  if (!section) return () => {};

  const lines = section.querySelectorAll('.hero-line-text');

  // Entrada: las líneas suben desde su máscara y luego el resto
  const tl = gsap.timeline({ defaults: { ease: EASE } });
  tl.fromTo(lines, { yPercent: 140 }, { yPercent: 0, duration: 1.3, stagger: 0.12, ease: EASE_EXPO }, 0.15)
    .fromTo(section.querySelectorAll('.hero-lead, .hero-actions'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 0.6);

  // Al bajar, el titular se aleja un poco
  gsap.to(section.querySelector('.hero-copy'), {
    yPercent: -12,
    opacity: 0.25,
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true }
  });

  // El botón principal se acerca al cursor
  const button = section.querySelector<HTMLElement>('.hero-button');
  if (button && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const moveX = gsap.quickTo(button, 'x', { duration: 0.5, ease: 'power3.out' });
    const moveY = gsap.quickTo(button, 'y', { duration: 0.5, ease: 'power3.out' });
    button.addEventListener('pointermove', (event) => {
      const box = button.getBoundingClientRect();
      moveX((event.clientX - (box.left + box.width / 2)) * 0.15);
      moveY((event.clientY - (box.top + box.height / 2)) * 0.25);
    });
    button.addEventListener('pointerleave', () => {
      moveX(0);
      moveY(0);
    });
  }

  const stopRotator = setupHeroRotator(section);
  const ground = setupHeroGround(section);
  const stopCards = setupHeroCards(section, ground.change);
  return () => {
    stopRotator();
    stopCards();
    ground.stop();
  };
}

/**
 * Pila 3D con la web real de cada proyecto. La de adelante se recorre sola,
 * el fondo del hero toma su color de marca y la lista de nombres permite elegir.
 */
function setupHeroCards(section: HTMLElement, onChange: (ground: string, name: string, instant: boolean) => void): () => void {
  const stack = section.querySelector<HTMLElement>('.hero-cards');
  const stage = section.querySelector<HTMLElement>('.hero-stage');
  const cards = Array.from(section.querySelectorAll<HTMLElement>('.hero-card'));
  const buttons = Array.from(section.querySelectorAll<HTMLButtonElement>('.hero-project'));
  const fills = buttons.map((button) => button.querySelector<HTMLElement>('.hero-project-fill'));
  const caption = section.querySelector<HTMLElement>('.hero-project-caption');
  if (!stack || !stage || cards.length < 2) return () => {};

  const HOLD = 5.5;
  const total = cards.length;
  const shots = cards.map((card) => card.querySelector<HTMLImageElement>('img'));
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let order = cards.map((_, i) => i);
  let spread = false;
  let busy = false;
  let timer: gsap.core.Tween | null = null;
  let pan: gsap.core.Tween | null = null;

  // Lugar de cada tarjeta en la pila (0 = adelante); con el cursor encima se separan más
  const pose = (depth: number) => {
    const gap = spread ? 1.6 : 1;
    return {
      x: 0,
      y: depth * -32 * gap,
      rotation: 0,
      scale: 1 - depth * 0.06,
      opacity: depth > 2 ? 0 : 1,
      '--shade': Math.min(0.7, depth * 0.3)
    };
  };

  const layout = (duration = 0.9) => {
    order.forEach((cardIndex, depth) => {
      cards[cardIndex].style.zIndex = String(total - depth);
      gsap.to(cards[cardIndex], { ...pose(depth), duration, ease: EASE_EXPO, overwrite: 'auto' });
    });
  };

  // Marca el proyecto activo, cambia el texto y el color de fondo
  const mark = (instant = false) => {
    const active = order[0];
    buttons.forEach((button, i) => {
      button.classList.toggle('is-active', i === active);
      button.setAttribute('aria-pressed', String(i === active));
    });
    const button = buttons[active];
    if (caption && button) {
      const strong = document.createElement('strong');
      strong.textContent = `${button.dataset['detail'] ?? ''}.`;
      caption.replaceChildren(strong, ` ${button.dataset['result'] ?? ''}`);
    }
    const ground = cards[active].dataset['ground'];
    const name = button?.querySelector('.hero-project-name')?.textContent?.trim() ?? '';
    if (ground) onChange(ground, name, instant);
  };

  // La web de adelante baja despacio de arriba abajo
  const panFront = () => {
    pan?.kill();
    const img = shots[order[0]];
    if (!img) return;
    pan = gsap.fromTo(img, { objectPosition: '50% 0%' }, { objectPosition: '50% 100%', duration: HOLD - 0.6, delay: 0.4, ease: 'power1.inOut' });
    if (spread) pan.pause();
  };

  // La barra del proyecto activo se llena; al terminar pasa al siguiente
  const runTimer = () => {
    timer?.kill();
    fills.forEach((fill) => fill && gsap.set(fill, { scaleX: 0 }));
    const fill = fills[order[0]];
    if (!fill) return;
    timer = gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: HOLD, ease: 'none', onComplete: () => goTo(order[1]) });
    if (spread) timer.pause();
  };

  const goTo = (target: number) => {
    if (busy || target === order[0]) return;
    busy = true;
    timer?.kill();
    pan?.kill();

    const position = order.indexOf(target);
    const leaving = order.slice(0, position);
    const front = cards[order[0]];
    order = [...order.slice(position), ...leaving];
    mark();

    // Si se salta varias, las del medio se apagan
    leaving.slice(1).forEach((cardIndex) => gsap.to(cards[cardIndex], { opacity: 0, duration: 0.3 }));

    // La de adelante sale hacia la izquierda y pasa al fondo
    gsap.to(front, {
      x: -stack.offsetWidth * 0.45,
      y: 24,
      rotation: -7,
      opacity: 0,
      duration: 0.5,
      ease: 'power3.in',
      overwrite: 'auto',
      onComplete: () => {
        leaving.forEach((cardIndex) => {
          gsap.set(cards[cardIndex], { ...pose(total - 1), opacity: 0 });
          const shot = shots[cardIndex];
          if (shot) gsap.set(shot, { objectPosition: '50% 0%' });
        });
        layout();
        panFront();
        runTimer();
        busy = false;
      }
    });
  };

  // Estado inicial y entrada
  gsap.set(cards, { transformPerspective: 1400 });
  order.forEach((cardIndex, depth) => {
    cards[cardIndex].style.zIndex = String(total - depth);
    gsap.set(cards[cardIndex], pose(depth));
  });
  mark(true);

  const intro = gsap.fromTo(
    cards,
    { y: 90, opacity: 0 },
    {
      y: (i: number) => pose(order.indexOf(i)).y,
      opacity: (i: number) => pose(order.indexOf(i)).opacity,
      duration: 1.4,
      stagger: { each: 0.08, from: 'end' },
      ease: EASE_EXPO,
      delay: 0.45,
      onComplete: () => {
        panFront();
        runTimer();
      }
    }
  );
  gsap.fromTo(section.querySelector('.hero-projects'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, delay: 1, ease: EASE });

  const onPick = (event: Event) => {
    const index = buttons.indexOf(event.currentTarget as HTMLButtonElement);
    if (index < 0) return;
    if (intro.progress() < 1) intro.progress(1);
    goTo(index);
  };
  buttons.forEach((button) => button.addEventListener('click', onPick));

  // Con el cursor encima: la pila se separa, se inclina hacia él y el tiempo se detiene
  const tiltX = gsap.quickTo(stack, 'rotationY', { duration: 0.8, ease: 'power3.out' });
  const tiltY = gsap.quickTo(stack, 'rotationX', { duration: 0.8, ease: 'power3.out' });
  gsap.set(stack, { transformPerspective: 1600 });

  const onMove = (event: PointerEvent) => {
    const box = stack.getBoundingClientRect();
    tiltX(((event.clientX - box.left) / box.width - 0.5) * 10);
    tiltY((0.5 - (event.clientY - box.top) / box.height) * 8);
  };
  const onEnter = () => {
    if (intro.progress() < 1) intro.progress(1);
    spread = true;
    timer?.pause();
    pan?.pause();
    if (!busy) layout(0.8);
  };
  const onLeave = () => {
    spread = false;
    tiltX(0);
    tiltY(0);
    timer?.resume();
    pan?.resume();
    if (!busy) layout(0.8);
  };

  if (finePointer) {
    stack.addEventListener('pointermove', onMove);
    stack.addEventListener('pointerenter', onEnter);
    stack.addEventListener('pointerleave', onLeave);
  }

  return () => {
    intro.kill();
    timer?.kill();
    pan?.kill();
    buttons.forEach((button) => button.removeEventListener('click', onPick));
    stack.removeEventListener('pointermove', onMove);
    stack.removeEventListener('pointerenter', onEnter);
    stack.removeEventListener('pointerleave', onLeave);
  };
}

/**
 * Fondo del hero: el color del proyecto que llega se abre en círculo desde la pila
 * y su nombre, enorme, corre por el pie. El nombre se acelera con el scroll.
 */
function setupHeroGround(section: HTMLElement) {
  const flood = section.querySelector<HTMLElement>('.hero-flood');
  const stack = section.querySelector<HTMLElement>('.hero-cards');
  const track = section.querySelector<HTMLElement>('.hero-band-track');
  const words = Array.from(section.querySelectorAll<HTMLElement>('.hero-band-word'));
  let current = '';
  let wave: gsap.core.Timeline | null = null;

  // El nombre avanza sin parar: la mitad del carril equivale a tres copias
  const drift = track ? gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 }) : null;
  const pace = drift ? gsap.to(drift, { timeScale: 1, duration: 0.6, paused: true }) : null;
  const watcher = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom top',
    onToggle: (self) => (self.isActive ? drift?.resume() : drift?.pause()),
    onUpdate: (self) => {
      if (!drift) return;
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 220, 7);
      drift.timeScale(boost);
      pace?.invalidate().restart();
    }
  });
  if (words.length) gsap.fromTo(words, { yPercent: 105 }, { yPercent: 0, duration: 1.4, ease: EASE_EXPO, delay: 0.7 });

  const change = (ground: string, name: string, instant: boolean) => {
    if (instant || !flood || !stack) {
      wave?.kill();
      gsap.set(section, { backgroundColor: ground });
      words.forEach((word) => (word.textContent = name));
      current = ground;
      return;
    }
    if (ground === current) return;

    // Si una ola anterior no terminó, su color queda como fondo
    if (wave) {
      wave.kill();
      gsap.set(section, { backgroundColor: current });
    }
    current = ground;

    const box = section.getBoundingClientRect();
    const pile = stack.getBoundingClientRect();
    const x = pile.left + pile.width / 2 - box.left;
    const y = pile.top + pile.height / 2 - box.top;
    const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));

    wave = gsap.timeline({ onComplete: () => { wave = null; } })
      .set(flood, { backgroundColor: ground, clipPath: `circle(0px at ${x}px ${y}px)` })
      .to(flood, { clipPath: `circle(${reach}px at ${x}px ${y}px)`, duration: 1.3, ease: 'expo.inOut' })
      .set(section, { backgroundColor: ground })
      .set(flood, { clipPath: 'circle(0px at 50% 50%)' })
      // El nombre baja y sube el del proyecto nuevo
      .to(words, { yPercent: 105, duration: 0.45, ease: 'power3.in' }, 0)
      .add(() => words.forEach((word) => (word.textContent = name)), 0.45)
      .fromTo(words, { yPercent: -105 }, { yPercent: 0, duration: 1, ease: EASE_EXPO }, 0.5);
  };

  return {
    change,
    stop: () => {
      wave?.kill();
      drift?.kill();
      pace?.kill();
      watcher.kill();
    }
  };
}

/** La palabra final cambia: sus letras salen hacia arriba y entran las de la siguiente */
function setupHeroRotator(section: HTMLElement): () => void {
  const rotator = section.querySelector<HTMLElement>('.hero-rotator');
  const words = Array.from(section.querySelectorAll<HTMLElement>('.hero-word'));
  if (!rotator || words.length < 2) return () => {};

  const chars = words.map((word) => Array.from(word.querySelectorAll<HTMLElement>('.hero-char')));
  chars.slice(1).forEach((group) => gsap.set(group, { yPercent: 170 }));
  rotator.classList.add('is-rolling');

  let index = 0;
  let timeline: gsap.core.Timeline | null = null;
  let pending: gsap.core.Tween | null = null;

  const cycle = () => {
    const nextIndex = (index + 1) % words.length;
    const outgoing = chars[index];
    const incoming = chars[nextIndex];

    timeline = gsap.timeline({
      onComplete: () => {
        index = nextIndex;
        pending = gsap.delayedCall(2.4, cycle);
      }
    });
    timeline
      .to(outgoing, { yPercent: -170, duration: 0.55, stagger: 0.03, ease: 'power3.in' })
      .fromTo(incoming, { yPercent: 170 }, { yPercent: 0, duration: 0.9, stagger: 0.035, ease: EASE_EXPO }, '-=0.3')
      .set(outgoing, { yPercent: 170 });
  };

  pending = gsap.delayedCall(2.6, cycle);

  return () => {
    pending?.kill();
    timeline?.kill();
  };
}

function setupServices(
  root: HTMLElement,
  onStart?: () => void,
  onComplete?: () => void
) {
  const section = root.querySelector<HTMLElement>('#services-section');
  const stage = section?.querySelector<HTMLElement>('.svc-stage');
  if (!section || !stage) return;

  const items = Array.from(section.querySelectorAll<HTMLElement>('.svc-item'));
  const names = Array.from(section.querySelectorAll<HTMLButtonElement>('.svc-name'));
  if (!items.length) return;

  // Cuánto tiene que subir una captura para mostrarse completa dentro de su marco
  const travel = (img: HTMLElement) => () =>
    Math.min(0, (img.parentElement?.clientHeight ?? 0) - img.offsetHeight);
  const shots = (item: HTMLElement) =>
    Array.from(item.querySelectorAll<HTMLElement>('.svc-desk img, .svc-phone img'));

  const mm = gsap.matchMedia();

  // Pantallas grandes: la escena queda fija y cada proyecto se recorre con el scroll
  mm.add('(min-width: 1024px) and (min-height: 640px) and (min-aspect-ratio: 501/400)', () => {
    stage.classList.add('is-pinned');
    const count = items.length;
    const HOLD = 1;
    const SWAP = 0.45;

    gsap.from(section.querySelectorAll('.services-header > *, .svc-name'), {
      opacity: 0,
      y: 32,
      duration: 0.8,
      stagger: 0.07,
      ease: EASE,
      scrollTrigger: { trigger: section, start: 'top 70%', once: true },
      onStart: () => onStart?.(),
      onComplete: () => onComplete?.()
    });
    gsap.from(items[0].querySelector('.svc-desk'), {
      clipPath: 'inset(14% 10% 14% 10% round 20px)',
      duration: 1.1,
      ease: 'power3.inOut',
      scrollTrigger: { trigger: section, start: 'top 60%', once: true }
    });
    gsap.from(items[0].querySelectorAll('.svc-phone, .svc-text'), {
      opacity: 0,
      y: 56,
      duration: 0.9,
      stagger: 0.1,
      delay: 0.35,
      ease: EASE,
      scrollTrigger: { trigger: section, start: 'top 60%', once: true }
    });

    gsap.set(items.slice(1), { autoAlpha: 0 });

    const starts: number[] = [];
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    items.forEach((item, i) => {
      starts.push(tl.duration());
      shots(item).forEach((img) => tl.to(img, { y: travel(img), duration: HOLD, ease: 'power1.inOut' }, starts[i]));
      const next = items[i + 1];
      if (!next) return;
      const at = starts[i] + HOLD;
      tl.to(item, { autoAlpha: 0, y: -48, duration: SWAP * 0.6, ease: 'power2.in' }, at)
        .fromTo(next, { autoAlpha: 0, y: 72 }, { autoAlpha: 1, y: 0, duration: SWAP, ease: 'power3.out' }, at + SWAP * 0.35)
        .fromTo(
          next.querySelector('.svc-desk'),
          { clipPath: 'inset(18% 8% 0% 8% round 20px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: SWAP, ease: 'power3.out' },
          at + SWAP * 0.35
        );
    });

    let active = -1;
    const setActive = (index: number) => {
      if (index === active) return;
      active = index;
      names.forEach((name, i) => {
        name.classList.toggle('is-active', i === index);
        name.toggleAttribute('aria-current', i === index);
      });
    };
    setActive(0);

    const trigger = ScrollTrigger.create({
      trigger: stage,
      start: 'top top',
      end: () => '+=' + window.innerHeight * count * 1.15,
      pin: true,
      scrub: 0.6,
      animation: tl,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const time = self.progress * tl.duration();
        let index = 0;
        starts.forEach((start, i) => { if (i > 0 && time >= start - SWAP * 0.5) index = i; });
        setActive(index);
      }
    });

    // Cada nombre lleva a su proyecto dentro de la escena
    const go = (event: Event) => {
      const index = Number((event.currentTarget as HTMLElement).dataset['index'] ?? 0);
      const progress = (starts[index] + (index ? 0.02 : 0)) / tl.duration();
      window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress + 2, behavior: 'smooth' });
    };
    names.forEach((name) => name.addEventListener('click', go));

    return () => {
      names.forEach((name) => name.removeEventListener('click', go));
      stage.classList.remove('is-pinned');
    };
  });

  // Celular y tablet: un proyecto debajo del otro; cada captura baja mientras pasa
  mm.add('(max-width: 1023px), (max-height: 639px), (max-aspect-ratio: 5/4)', () => {
    gsap.from(section.querySelectorAll('.services-header > *'), {
      opacity: 0,
      y: 28,
      duration: 0.8,
      stagger: 0.08,
      ease: EASE,
      scrollTrigger: { trigger: section, start: 'top 78%', once: true },
      onStart: () => onStart?.(),
      onComplete: () => onComplete?.()
    });

    items.forEach((item) => {
      gsap.from(item.querySelector('.svc-desk'), {
        clipPath: 'inset(10% 8% 10% 8% round 14px)',
        duration: 1,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: item, start: 'top 85%', once: true }
      });
      gsap.from(item.querySelectorAll('.svc-phone, .svc-text > *'), {
        opacity: 0,
        y: 32,
        duration: 0.8,
        stagger: 0.07,
        ease: EASE,
        scrollTrigger: { trigger: item, start: 'top 75%', once: true }
      });
      shots(item).forEach((img) => gsap.to(img, {
        y: travel(img),
        ease: 'none',
        scrollTrigger: { trigger: item, start: 'top 75%', end: 'bottom 25%', scrub: 0.6, invalidateOnRefresh: true }
      }));
    });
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

  section.querySelectorAll<HTMLElement>('.svc-screens').forEach((visual) => {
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
      case 'direct': {
        // En la agencia el pedido pasa de mano en mano; conmigo llega directo
        const agency = visual.querySelectorAll('.rv-route-agency li');
        const mine = visual.querySelectorAll('.rv-route-mine li');
        const labels = visual.querySelectorAll('.rv-route-label');
        gsap.set([labels, agency, mine], { opacity: 0, y: 12 });
        tl.to(labels[0], { opacity: 1, y: 0, duration: 0.4 }, 0.1)
          .to(agency, { opacity: 1, y: 0, duration: 0.4, stagger: 0.32 }, 0.3)
          .to(labels[1], { opacity: 1, y: 0, duration: 0.4 }, 1.7)
          .to(mine, { opacity: 1, y: 0, duration: 0.45, stagger: 0.18 }, 1.9);
        break;
      }
      case 'custom': {
        // Tres plantillas iguales se apilan; la web hecha desde cero aparece al lado
        const tpls = visual.querySelectorAll('.rv-tpl');
        const real = visual.querySelector('.rv-custom-real img');
        const captions = visual.querySelectorAll('figcaption');
        gsap.set(tpls, { opacity: 0, y: 24 });
        gsap.set(captions, { opacity: 0 });
        tl.to(tpls, { opacity: 1, y: 0, duration: 0.5, stagger: 0.18 }, 0.2)
          .to(captions[0], { opacity: 1, duration: 0.4 }, 0.9);
        if (real) {
          tl.from(real, { clipPath: 'inset(0 0 100% 0 round 8px)', duration: 0.8, ease: 'power3.inOut' }, 1.1);
        }
        tl.to(captions[1], { opacity: 1, duration: 0.4 }, 1.7);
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
  const section = root.querySelector<HTMLElement>('#portfolio-section');
  if (!section) return;

  const items = Array.from(section.querySelectorAll<HTMLElement>('.work-item'));
  const shots = Array.from(section.querySelectorAll<HTMLElement>('.work-shot'));
  const stage = section.querySelector<HTMLElement>('.work-stage');
  const labelName = section.querySelector<HTMLElement>('.work-stage-name');
  const isWide = window.matchMedia('(min-width: 1024px)').matches;

  gsap.from(section.querySelectorAll('.work-header h2, .work-header-side > *'), {
    opacity: 0,
    y: 28,
    duration: 0.8,
    stagger: 0.08,
    ease: EASE,
    scrollTrigger: { trigger: section, start: 'top 78%', once: true },
    onComplete: () => onComplete?.()
  });

  gsap.from(items, {
    opacity: 0,
    y: 40,
    duration: 0.8,
    stagger: 0.1,
    ease: EASE_EXPO,
    scrollTrigger: { trigger: section.querySelector('.work-list'), start: 'top 80%', once: true }
  });

  if (!isWide || !stage) return;

  gsap.fromTo(
    stage,
    { clipPath: 'inset(12% 12% round 8px)', opacity: 0 },
    {
      clipPath: 'inset(0% 0% round 8px)',
      opacity: 1,
      duration: 1.2,
      ease: EASE_EXPO,
      scrollTrigger: { trigger: stage, start: 'top 85%', once: true }
    }
  );

  // La web del proyecto activo se recorre despacio de arriba abajo
  let pan: gsap.core.Tween | null = null;
  const startPan = (shot: HTMLElement) => {
    pan?.kill();
    const img = shot.querySelector<HTMLImageElement>('img');
    if (!img || !shot.classList.contains('is-tall')) return;
    if (!img.complete) {
      img.addEventListener('load', () => { if (shot.classList.contains('is-active')) startPan(shot); }, { once: true });
      return;
    }
    const distance = Math.min(0, stage.clientHeight - img.offsetHeight);
    pan = gsap.fromTo(
      img,
      { y: 0 },
      { y: distance, duration: Math.max(6, -distance / 120), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.9 }
    );
  };

  let active = 0;
  const setActive = (index: number) => {
    if (index === active) return;
    const previous = shots[active]?.querySelector('img');
    active = index;
    items.forEach((item, i) => item.classList.toggle('is-active', i === index));
    shots.forEach((shot, i) => shot.classList.toggle('is-active', i === index));
    if (previous) gsap.delayedCall(0.9, () => { if (shots[active]?.querySelector('img') !== previous) gsap.set(previous, { y: 0 }); });
    startPan(shots[index]);

    // El nombre del botón cambia con un pequeño salto
    if (labelName) {
      const title = items[index].querySelector('.work-title')?.textContent ?? '';
      gsap.timeline()
        .to(labelName, { yPercent: -100, opacity: 0, duration: 0.18, ease: 'power2.in' })
        .set(labelName, { textContent: title, yPercent: 100 })
        .to(labelName, { yPercent: 0, opacity: 1, duration: 0.3, ease: EASE });
    }
  };

  items.forEach((item, i) => {
    item.querySelector('.work-row')?.addEventListener('pointerenter', () => setActive(i));
    ScrollTrigger.create({
      trigger: item,
      start: 'top 60%',
      end: 'bottom 60%',
      onEnter: () => setActive(i),
      onEnterBack: () => setActive(i)
    });
  });

  const first = shots[0]?.querySelector<HTMLImageElement>('img');
  if (first && !first.complete) {
    first.addEventListener('load', () => startPan(shots[0]), { once: true });
  } else if (shots[0]) {
    startPan(shots[0]);
  }
}

function setupProcess(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>('#process-section');
  if (!section) return;

  const pinEl = section.querySelector<HTMLElement>('.steps-pin');
  const viewport = section.querySelector<HTMLElement>('.steps-viewport');
  const track = section.querySelector<HTMLElement>('.steps-track');
  const steps = Array.from(section.querySelectorAll<HTMLElement>('.step'));
  const bar = section.querySelector<HTMLElement>('.steps-bar i');
  const names = Array.from(section.querySelectorAll<HTMLElement>('.steps-names span'));
  const isWide = window.matchMedia('(min-width: 1024px)').matches;

  gsap.from(section.querySelectorAll('.steps-head > *'), {
    opacity: 0,
    y: 28,
    duration: 0.8,
    stagger: 0.08,
    ease: EASE,
    scrollTrigger: { trigger: section, start: 'top 78%', once: true }
  });

  if (!isWide || !pinEl || !viewport || !track) {
    // En celular cada etapa entra al llegar y su pieza se representa
    steps.forEach((step) => {
      gsap.from(step, {
        opacity: 0,
        y: 48,
        duration: 0.8,
        ease: EASE_EXPO,
        scrollTrigger: { trigger: step, start: 'top 85%', once: true }
      });
      playStepArt(step, { trigger: step, start: 'top 55%', once: true });
    });
    return;
  }

  // La sección se fija y la fila de etapas avanza de lado
  const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
  const slide = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: pinEl,
      start: 'top top',
      end: () => '+=' + distance(),
      pin: true,
      scrub: 0.6,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (bar) gsap.set(bar, { scaleX: 0.25 + self.progress * 0.75 });
        const active = Math.min(steps.length - 1, Math.round(self.progress * (steps.length - 1)));
        names.forEach((name, i) => name.classList.toggle('is-active', i === active));
      }
    }
  });

  gsap.from(steps, {
    opacity: 0,
    y: 60,
    duration: 0.9,
    stagger: 0.1,
    ease: EASE_EXPO,
    scrollTrigger: { trigger: pinEl, start: 'top 75%', once: true }
  });

  steps.forEach((step, i) => {
    // La primera etapa se representa al fijarse; las demás, al entrar desde la derecha
    playStepArt(
      step,
      i === 0
        ? { trigger: pinEl, start: 'top 40%', once: true }
        : { trigger: step, containerAnimation: slide, start: 'left 70%', once: true }
    );
  });

  section.querySelectorAll('img').forEach((img) => {
    if (!img.complete) img.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  });
}

/** Cada etapa representa lo que recibes en ella */
function playStepArt(step: HTMLElement, scrollTrigger: ScrollTrigger.Vars) {
  const art = step.querySelector<HTMLElement>('.step-art');
  if (!art) return;
  const tl = gsap.timeline({ defaults: { ease: EASE }, scrollTrigger });

  switch (step.dataset['art']) {
    case 'doc': {
      const rows = art.querySelectorAll('.art-doc-rows > div');
      const stamp = art.querySelector('.art-stamp');
      tl.from(art.querySelector('.art-doc'), { y: 40, rotate: -2, opacity: 0, duration: 0.7 })
        .from(rows, { opacity: 0, x: -16, duration: 0.4, stagger: 0.12 }, '-=0.3');
      if (stamp) tl.from(stamp, { scale: 2.2, opacity: 0, rotate: -24, duration: 0.45, ease: 'back.out(2.5)' }, '+=0.2');
      break;
    }
    case 'design': {
      tl.from(art.querySelector('img'), { scale: 1.12, opacity: 0, duration: 0.9, ease: EASE_EXPO })
        .from(art.querySelector('.art-note-a'), { opacity: 0, y: 16, scale: 0.9, duration: 0.45, ease: 'back.out(2)' }, '-=0.2')
        .from(art.querySelector('.art-note-b'), { opacity: 0, y: 16, scale: 0.9, duration: 0.45, ease: 'back.out(2)' }, '+=0.6');
      break;
    }
    case 'dev': {
      const items = art.querySelectorAll('.art-dev-list li');
      tl.from(art.querySelector('.art-dev'), { y: 40, opacity: 0, duration: 0.6 })
        .from(items, { opacity: 0, x: -16, duration: 0.35, stagger: 0.12 }, '-=0.2')
        .from(art.querySelector('.art-dev-meter i'), { scaleX: 0, duration: 1.4, ease: 'power2.inOut' });
      break;
    }
    case 'launch': {
      const count = art.querySelector<HTMLElement>('.art-days-count');
      const img = art.querySelector('img');
      tl.from(img, { scale: 1.12, opacity: 0, duration: 0.9, ease: EASE_EXPO })
        .from(art.querySelector('.art-live'), { opacity: 0, y: -12, duration: 0.4 }, '-=0.3')
        .from(art.querySelector('.art-days'), { opacity: 0, y: 16, duration: 0.45 }, '-=0.1');
      if (count) {
        const days = { n: 0 };
        tl.to(days, {
          n: 30,
          duration: 1,
          ease: 'power2.out',
          onUpdate: () => { count.textContent = String(Math.round(days.n)); }
        }, '<');
      }
      // La web publicada se recorre despacio
      if (img) {
        tl.to(img, { yPercent: -45, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 }, '+=0.4');
      }
      break;
    }
  }
}

function setupFaq(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('#faq-section');
  if (!section) return;

  const trigger = { trigger: section, start: 'top 75%', once: true };

  gsap.from(section.querySelectorAll('.faq-side > h2, .faq-lead'), {
    opacity: 0,
    y: 28,
    duration: 0.8,
    stagger: 0.08,
    ease: EASE,
    scrollTrigger: trigger
  });
  gsap.from(section.querySelectorAll('.faq-item'), {
    opacity: 0,
    y: 32,
    duration: 0.7,
    stagger: 0.07,
    ease: EASE_EXPO,
    delay: 0.15,
    scrollTrigger: { ...trigger },
    onComplete: () => onComplete?.()
  });
  gsap.from(section.querySelector('.faq-ask'), {
    opacity: 0,
    y: 32,
    duration: 0.8,
    ease: EASE,
    delay: 0.35,
    scrollTrigger: { ...trigger }
  });

  section.querySelectorAll<HTMLElement>('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('pointerdown', (event) => addFaqRipple(trigger, event));
  });

  // El botón de WhatsApp se acerca un poco al cursor
  const ask = section.querySelector<HTMLElement>('.faq-ask-button');
  if (ask && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const moveX = gsap.quickTo(ask, 'x', { duration: 0.5, ease: 'power3.out' });
    const moveY = gsap.quickTo(ask, 'y', { duration: 0.5, ease: 'power3.out' });
    ask.addEventListener('pointermove', (event) => {
      const box = ask.getBoundingClientRect();
      moveX((event.clientX - (box.left + box.width / 2)) * 0.25);
      moveY((event.clientY - (box.top + box.height / 2)) * 0.35);
    });
    ask.addEventListener('pointerleave', () => { moveX(0); moveY(0); });
  }
}

function setupCta(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector<HTMLElement>('#cta-section');
  if (!section) return;

  const outline = section.querySelector<HTMLElement>('.cta-headline-outline');
  const fill = section.querySelector<HTMLElement>('.cta-headline-fill');
  const magnet = section.querySelector<HTMLElement>('.cta-magnet-wrap');
  const inner = section.querySelector<HTMLElement>('.cta-magnet-inner');
  const label = section.querySelector<HTMLElement>('.cta-label');
  const links = section.querySelectorAll('.cta-link-secondary');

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
  tl.fromTo(links, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.08 }, 0.25);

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
    const box = section.getBoundingClientRect();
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

/** Una onda sale desde donde se tocó la pregunta */
function addFaqRipple(trigger: HTMLElement, event: PointerEvent) {
  const box = trigger.getBoundingClientRect();
  const ripple = document.createElement('i');
  ripple.className = 'faq-ripple';
  // Creado desde aquí no trae el atributo de estilos del componente: se le copia para que
  // tome .faq-ripple (posición absoluta y animación). Sin él quedaba como un elemento más
  // dentro del botón y empujaba el círculo hacia el centro.
  for (const attr of Array.from(trigger.attributes)) {
    if (attr.name.startsWith('_ngcontent')) ripple.setAttribute(attr.name, '');
  }
  ripple.style.left = `${event.clientX - box.left}px`;
  ripple.style.top = `${event.clientY - box.top}px`;
  trigger.appendChild(ripple);
  const remove = () => ripple.remove();
  ripple.addEventListener('animationend', remove, { once: true });
  // Por si la animación no corre (movimiento reducido), igual se quita
  window.setTimeout(remove, 900);
}
