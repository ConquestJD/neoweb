import gsap from 'gsap';

const EASE_EXPO = 'expo.out';

export type PanelAnimationHandle = {
  kill: () => void;
};

/** Entrada de la barra: el logo y los botones bajan a su lugar */
export function initNavbarIntro(root: HTMLElement): () => void {
  const ctx = gsap.context(() => {
    gsap.fromTo(
      root.querySelectorAll('.nav-brand, .nav-links, .nav-end'),
      { y: -24, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, stagger: 0.1, ease: EASE_EXPO, delay: 0.15, clearProps: 'transform,opacity' }
    );
  }, root);

  return () => ctx.revert();
}

/** El panel se despliega desde la barra y sus partes suben en orden */
export function playMenuOpen(root: HTMLElement, desktop: boolean): PanelAnimationHandle | null {
  const menu = root.querySelector<HTMLElement>('.nav-menu');
  if (!menu) return null;
  const round = desktop ? 24 : 0;

  const ctx = gsap.context(() => {
    const services = menu.querySelectorAll('.nav-service');
    const shots = menu.querySelectorAll('.nav-service-shot img');
    const rest = menu.querySelectorAll('.nav-page, .nav-menu-foot > *');

    gsap.timeline()
      .fromTo(menu, { clipPath: `inset(0 0 100% 0 round ${round}px)` }, { clipPath: `inset(0 0 0% 0 round ${round}px)`, duration: 0.6, ease: 'expo.inOut', clearProps: 'clipPath' })
      .fromTo(services, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: EASE_EXPO, clearProps: 'transform,opacity' }, 0.18)
      .fromTo(shots, { scale: 1.12 }, { scale: 1, duration: 1.1, stagger: 0.06, ease: EASE_EXPO, clearProps: 'transform' }, 0.18)
      .fromTo(rest, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.04, ease: EASE_EXPO, clearProps: 'transform,opacity' }, 0.3);
  }, menu);

  return { kill: () => ctx.revert() };
}

/** El panel se recoge hacia la barra */
export function playMenuClose(root: HTMLElement, done: () => void): PanelAnimationHandle | null {
  const menu = root.querySelector<HTMLElement>('.nav-menu');
  if (!menu) {
    done();
    return null;
  }
  const round = window.matchMedia('(min-width: 1024px)').matches ? 24 : 0;

  const ctx = gsap.context(() => {
    gsap.timeline({
      onComplete: () => {
        done();
        gsap.set(menu, { clearProps: 'clipPath' });
        gsap.set(menu.querySelectorAll('.nav-service, .nav-page, .nav-menu-foot > *'), { clearProps: 'transform,opacity' });
      }
    })
      .to(menu.querySelectorAll('.nav-service, .nav-page, .nav-menu-foot > *'), { opacity: 0, y: -12, duration: 0.2, ease: 'power2.in' }, 0)
      .to(menu, { clipPath: `inset(0 0 100% 0 round ${round}px)`, duration: 0.45, ease: 'expo.inOut' }, 0.05);
  }, menu);

  return { kill: () => ctx.revert() };
}
