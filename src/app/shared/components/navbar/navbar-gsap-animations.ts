import gsap from 'gsap';

const EASE_EXPO = 'expo.out';

export type PanelAnimationHandle = {
  kill: () => void;
};

/** Entrada de la barra: el logo y cada enlace suben desde su máscara */
export function initNavbarIntro(root: HTMLElement): () => void {
  const ctx = gsap.context(() => {
    const brand = root.querySelector('.nav-brand');
    const items = root.querySelectorAll('.nav-links > *, .nav-burger');
    gsap.fromTo(brand, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: EASE_EXPO, delay: 0.1 });
    gsap.fromTo(items, { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.07, ease: EASE_EXPO, delay: 0.2, clearProps: 'transform,opacity' });
  }, root);

  return () => ctx.revert();
}

/** Panel de servicios: se abre desde arriba y las filas entran escalonadas */
export function playServicesOpen(root: HTMLElement): PanelAnimationHandle | null {
  const panel = root.querySelector<HTMLElement>('.nav-panel');
  if (!panel) return null;

  const ctx = gsap.context(() => {
    const rows = panel.querySelectorAll('.nav-service, .nav-panel-note');
    const shots = panel.querySelectorAll('.nav-service img');
    gsap.timeline()
      .fromTo(panel, { clipPath: 'inset(0 0 100% 0 round 10px)' }, { clipPath: 'inset(0 0 0% 0 round 10px)', duration: 0.6, ease: EASE_EXPO, clearProps: 'clipPath' })
      .fromTo(rows, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.05, ease: EASE_EXPO, clearProps: 'transform,opacity' }, 0.06)
      .fromTo(shots, { scale: 1.15 }, { scale: 1, duration: 0.9, ease: EASE_EXPO, clearProps: 'transform' }, 0.06);
  }, panel);

  return { kill: () => ctx.revert() };
}

/** Menú de móvil: la hoja baja y cada enlace sube desde su línea */
export function playSheetOpen(root: HTMLElement): PanelAnimationHandle | null {
  const sheet = root.querySelector<HTMLElement>('.nav-sheet');
  if (!sheet) return null;

  const ctx = gsap.context(() => {
    const items = sheet.querySelectorAll('.nav-sheet-group li, .nav-sheet-cta');
    gsap.timeline()
      .fromTo(sheet, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'expo.inOut', clearProps: 'clipPath' })
      .fromTo(items, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.035, ease: EASE_EXPO, clearProps: 'transform,opacity' }, 0.22);
  }, sheet);

  return { kill: () => ctx.revert() };
}
