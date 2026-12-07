import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type ContactoGsapCallbacks = {
  onFormComplete?: () => void;
  onChannelsComplete?: () => void;
  onScheduleComplete?: () => void;
  onFaqComplete?: () => void;
};

const EASE = 'power3.out';
const EASE_SOFT = 'power2.out';
const EASE_EXPO = 'expo.out';

/**
 * Animaciones GSAP específicas por sección de la vista Contacto.
 */
export function initContactoGsapAnimations(
  root: HTMLElement,
  callbacks: ContactoGsapCallbacks = {}
): () => void {
  const ctx = gsap.context(() => {
    setupHero(root);
    setupForm(root, callbacks.onFormComplete);
    setupChannels(root, callbacks.onChannelsComplete);
    setupSchedule(root, callbacks.onScheduleComplete);
    setupFaq(root, callbacks.onFaqComplete);
  }, root);

  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => ctx.revert();
}

/** Hero: el título sube línea por línea y el chat se arma como una conversación:
 *  llega el saludo, aparecen las opciones y luego tu mensaje. */
function setupHero(root: HTMLElement) {
  const section = root.querySelector('.con-hero');
  if (!section) return;

  const lines = section.querySelectorAll('.con-hero-line > span');
  const copy = section.querySelectorAll('.con-hero-desc, .con-hero-link');
  const chat = section.querySelector('.con-chat');
  const head = section.querySelector('.con-chat-head');
  const greet = section.querySelector('.con-chat-in');
  const topics = section.querySelectorAll('.con-chat-topic');
  const draft = section.querySelector('.con-chat-out');
  const send = section.querySelector('.con-chat-send');

  const tl = gsap.timeline({ defaults: { ease: EASE } });

  tl.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 1.15, stagger: 0.1, ease: EASE_EXPO }, 0.1)
    .fromTo(copy, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.5);

  if (chat) tl.fromTo(chat, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1, ease: EASE_EXPO }, 0.3);
  if (head) tl.fromTo(head, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: EASE_SOFT }, 0.6);
  if (greet) tl.fromTo(greet, { opacity: 0, y: 14, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: EASE_SOFT }, 0.85);
  if (topics.length) tl.fromTo(topics, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.07, ease: EASE_SOFT }, 1.15);
  if (draft) tl.fromTo(draft, { opacity: 0, y: 14, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: EASE_SOFT, clearProps: 'transform,opacity' }, 1.6);
  if (send) tl.fromTo(send, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 1.8);
}

/** Formulario: el título y la intro suben, luego entran la tarjeta de preguntas
 *  y el mensaje que se va armando. */
function setupForm(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.con-brief');
  if (!section) return;

  const head = section.querySelectorAll('.con-brief-title, .con-brief-intro');
  const panels = section.querySelectorAll('.con-brief-card, .con-brief-preview');

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 72%', once: true },
    onComplete: () => onComplete?.()
  });

  tl.fromTo(head, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0)
    .fromTo(panels, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: EASE_EXPO, clearProps: 'transform' }, 0.2);
}

/** Canales: el título sube y las filas entran una tras otra, con el nombre
 *  saliendo de su máscara. */
function setupChannels(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.con-ch');
  if (!section) return;

  const head = section.querySelectorAll('.con-ch-title, .con-ch-intro');
  const rows = section.querySelectorAll('.con-ch-row');

  gsap.fromTo(head, { opacity: 0, y: 32 }, {
    opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: EASE,
    scrollTrigger: { trigger: section, start: 'top 75%', once: true }
  });

  if (!rows.length) return;
  gsap.fromTo(rows, { opacity: 0, y: 40 }, {
    opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: EASE_EXPO, clearProps: 'transform',
    scrollTrigger: { trigger: rows[0], start: 'top 85%', once: true },
    onComplete: () => onComplete?.()
  });
}

/** Horario: el título sube, aparecen los días y las barras crecen desde su hora de inicio. */
function setupSchedule(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.con-week');
  if (!section) return;

  const head = section.querySelectorAll('.con-week-title, .con-week-intro');
  const chart = section.querySelector('.con-week-chart');
  const names = section.querySelectorAll('.con-week-name, .con-week-scale');
  const bars = section.querySelectorAll('.con-week-bar, .con-week-off');

  gsap.fromTo(head, { opacity: 0, y: 32 }, {
    opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: EASE,
    scrollTrigger: { trigger: section, start: 'top 75%', once: true }
  });

  if (!chart) return;
  const tl = gsap.timeline({
    scrollTrigger: { trigger: chart, start: 'top 80%', once: true },
    onComplete: () => onComplete?.()
  });
  tl.fromTo(names, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, ease: EASE })
    .fromTo(bars, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1, stagger: 0.07, ease: EASE_EXPO, transformOrigin: 'left center' }, 0.15);
}

/** Preguntas frecuentes: el título, la intro y los temas suben, y la lista entra detrás. */
function setupFaq(root: HTMLElement, onComplete?: () => void) {
  const section = root.querySelector('.con-faq');
  if (!section) return;

  const side = section.querySelectorAll('.con-faq-title, .con-faq-intro, .con-faq-topics, .con-faq-ask');
  const list = section.querySelector('.con-faq-list');

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: section, start: 'top 72%', once: true },
    onComplete: () => onComplete?.()
  });
  tl.fromTo(side, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0);
  if (list) tl.fromTo(list, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1, ease: EASE_EXPO, clearProps: 'transform' }, 0.2);
}
