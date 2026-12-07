import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type StepSceneKind = 'plan' | 'design' | 'build' | 'test' | 'live';

/**
 * Escena 3D de un paso de «Cómo trabajo», hecha con el navegador y en el color del servicio (--ground).
 * Con la clase is-active en el host, las piezas suben a su lugar.
 */
@Component({
  selector: 'app-step-scene',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step-scene.component.html',
  styleUrl: './step-scene.component.css'
})
export class StepSceneComponent {
  @Input() kind: StepSceneKind = 'plan';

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
}
