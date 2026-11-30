import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const EASE = 'power3.out';
const EASE_EXPO = 'expo.out';

/**
 * Entradas y microinteracciones del footer global.
 * Devuelve la función de limpieza.
 */
export function initFooterGsapAnimations(root: HTMLElement): () => void {
  const ctx = gsap.context(() => {
    setupTop(root);
    setupColumns(root);
    setupWordmark(root);
    setupMagnet(root.querySelector<HTMLElement>('.footer-whatsapp'));
  }, root);

  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => ctx.revert();
}

function setupTop(root: HTMLElement) {
  const top = root.querySelector('.footer-top');
  if (!top) return;

  gsap.from(top.querySelectorAll('.footer-title, .footer-reach > *'), {
    opacity: 0,
    y: 32,
    duration: 0.8,
    stagger: 0.08,
    ease: EASE,
    scrollTrigger: { trigger: top, start: 'top 85%', once: true }
  });
}

function setupColumns(root: HTMLElement) {
  const columns = root.querySelector('.footer-columns');
  if (!columns) return;

  // Cada columna entra con su título y luego sus enlaces
  columns.querySelectorAll<HTMLElement>('.footer-col').forEach((col, i) => {
    gsap.from(col.querySelectorAll('h3, li, p'), {
      opacity: 0,
      y: 18,
      duration: 0.55,
      stagger: 0.05,
      delay: i * 0.08,
      ease: EASE,
      scrollTrigger: { trigger: columns, start: 'top 90%', once: true }
    });
  });
}

function setupWordmark(root: HTMLElement) {
  const wordmark = root.querySelector<HTMLElement>('.footer-wordmark');
  if (!wordmark) return;
  const letters = wordmark.querySelectorAll<HTMLElement>('.footer-letter');

  // Las letras suben desde abajo una tras otra
  gsap.from(letters, {
    yPercent: 100,
    opacity: 0,
    duration: 1,
    stagger: 0.06,
    ease: EASE_EXPO,
    scrollTrigger: { trigger: wordmark, start: 'top 95%', once: true }
  });

  gsap.from(root.querySelector('.footer-meta'), {
    opacity: 0,
    y: 16,
    duration: 0.6,
    ease: EASE,
    scrollTrigger: { trigger: wordmark, start: 'top 90%', once: true }
  });
}

/** El botón se acerca un poco al cursor */
function setupMagnet(button: HTMLElement | null) {
  if (!button || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const moveX = gsap.quickTo(button, 'x', { duration: 0.5, ease: 'power3.out' });
  const moveY = gsap.quickTo(button, 'y', { duration: 0.5, ease: 'power3.out' });
  button.addEventListener('pointermove', (event) => {
    const box = button.getBoundingClientRect();
    moveX((event.clientX - (box.left + box.width / 2)) * 0.25);
    moveY((event.clientY - (box.top + box.height / 2)) * 0.35);
  });
  button.addEventListener('pointerleave', () => {
    moveX(0);
    moveY(0);
  });
}
