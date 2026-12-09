import { AfterViewInit, Component, ElementRef, Input, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

export type StepSceneKind = 'plan' | 'design' | 'build' | 'test' | 'live';

/**
 * Escena 3D de un paso de «Cómo trabajo», hecha con el navegador y en el color del servicio (--ground).
 * Con la clase is-active en el host, las piezas suben a su lugar.
 * Microinteracciones: con mouse la escena se inclina hacia el cursor y sus piezas se levantan;
 * al tocarla (o hacer clic) se vuelve a armar.
 */
@Component({
  selector: 'app-step-scene',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step-scene.component.html',
  styleUrl: './step-scene.component.css'
})
export class StepSceneComponent implements AfterViewInit, OnDestroy {
  @Input() kind: StepSceneKind = 'plan';

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);
  private cleanup: (() => void)[] = [];
  private rebuildTimer = 0;
  private frame = 0;

  // Armado: bloques que se apilan hasta formar la web (columna, fila, alto en capas)
  readonly buildBlocks = [
    { c: 0, r: 0, h: 3, accent: true }, { c: 1, r: 0, h: 2 }, { c: 2, r: 0, h: 2 },
    { c: 0, r: 1, h: 1 }, { c: 1, r: 1, h: 4, accent: true }, { c: 2, r: 1, h: 1 },
    { c: 0, r: 2, h: 2 }, { c: 1, r: 2, h: 1 }, { c: 2, r: 2, h: 3 }
  ].flatMap((b, i) =>
    Array.from({ length: b.h }, (_, layer) => ({
      x: `${(b.c - 1) * 62}px`,
      y: `${(b.r - 1) * 62}px`,
      z: `${layer * 22}px`,
      d: `${i * 60 + layer * 90}ms`,
      top: layer === b.h - 1,
      accent: !!b.accent && layer === b.h - 1
    }))
  );

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.host.nativeElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Listeners nativos: mover el mouse no dispara la detección de cambios de Angular
    const on = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(type, fn as EventListener, { passive: true });
      this.cleanup.push(() => el.removeEventListener(type, fn as EventListener));
    };

    if (finePointer && !reduce) {
      on('pointerenter', () => el.classList.add('is-hover'));
      on('pointermove', (event) => {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => {
          const box = el.getBoundingClientRect();
          const px = (event.clientX - box.left) / box.width - 0.5;
          const py = (event.clientY - box.top) / box.height - 0.5;
          el.style.setProperty('--tilt-z', `${(px * 12).toFixed(2)}deg`);
          el.style.setProperty('--tilt-x', `${(py * -10).toFixed(2)}deg`);
        });
      });
      on('pointerleave', () => {
        cancelAnimationFrame(this.frame);
        el.classList.remove('is-hover');
        el.style.setProperty('--tilt-z', '0deg');
        el.style.setProperty('--tilt-x', '0deg');
      });
    }

    // Tocar o hacer clic la vuelve a armar desde cero
    if (!reduce) {
      on('click', () => this.rebuild());
    }
  }

  private rebuild() {
    const el = this.host.nativeElement;
    if (!el.classList.contains('is-active') || el.classList.contains('is-rebuilding')) return;
    el.classList.add('is-rebuilding');
    window.clearTimeout(this.rebuildTimer);
    this.rebuildTimer = window.setTimeout(() => el.classList.remove('is-rebuilding'), 320);
  }

  ngOnDestroy() {
    // En el prerender no hay window: nada que limpiar
    if (!isPlatformBrowser(this.platformId)) return;
    cancelAnimationFrame(this.frame);
    window.clearTimeout(this.rebuildTimer);
    this.cleanup.forEach((fn) => fn());
  }
}
