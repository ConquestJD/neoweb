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

/** Cortina que baja; los nombres suben desde su máscara y la web entra con zoom */
export function playMenuOpen(root: HTMLElement): PanelAnimationHandle | null {
  const menu = root.querySelector<HTMLElement>('.nav-menu');
  if (!menu) return null;

  const ctx = gsap.context(() => {
    const names = menu.querySelectorAll('.nav-menu-name');
    const notes = menu.querySelectorAll('.nav-menu-note');
    const preview = menu.querySelector('.nav-menu-preview');
    const foot = menu.querySelectorAll('.nav-menu-foot > *');
    const pill = menu.querySelector('.nav-menu-pill');

    gsap.timeline()
      .fromTo(menu, { clipPath: 'inset(0 0 100% 0 round 18px)' }, { clipPath: 'inset(0 0 0% 0 round 18px)', duration: 0.7, ease: 'expo.inOut', clearProps: 'clipPath' })
      .fromTo(names, { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.04, ease: EASE_EXPO, clearProps: 'transform' }, 0.2)
      .fromTo(notes, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.04, clearProps: 'opacity' }, 0.35)
      .fromTo(pill, { opacity: 0 }, { opacity: 1, duration: 0.4, clearProps: 'opacity' }, 0.4)
      .fromTo(preview, { clipPath: 'inset(100% 0 0 0)', scale: 1.08 }, { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 0.9, ease: 'expo.inOut', clearProps: 'clipPath,transform' }, 0.2)
      .fromTo(foot, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: EASE_EXPO, clearProps: 'transform,opacity' }, 0.45);
  }, menu);

  return { kill: () => ctx.revert() };
}

/** La cortina sube y se lleva todo */
export function playMenuClose(root: HTMLElement, done: () => void): PanelAnimationHandle | null {
  const menu = root.querySelector<HTMLElement>('.nav-menu');
  if (!menu) {
    done();
    return null;
  }

  const ctx = gsap.context(() => {
    gsap.timeline({
      onComplete: () => {
        done();
        gsap.set(menu, { clearProps: 'clipPath' });
        gsap.set(menu.querySelectorAll('.nav-menu-name'), { clearProps: 'transform' });
      }
    })
      .to(menu.querySelectorAll('.nav-menu-name'), { yPercent: -110, duration: 0.3, stagger: 0.02, ease: 'power3.in' }, 0)
      .to(menu, { clipPath: 'inset(0 0 100% 0 round 18px)', duration: 0.5, ease: 'expo.inOut' }, 0.05);
  }, menu);

  return { kill: () => ctx.revert() };
}
