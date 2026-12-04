import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ServiceSceneKind = 'web' | 'redo' | 'gears';

/**
 * Escena 3D de un servicio. Con la clase is-active en el host la escena "se arma":
 * las piezas de la web salen hacia adelante, las del rediseño se ordenan y los engranajes giran.
 */
@Component({
  selector: 'app-service-scene',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './service-scene.component.html',
  styleUrl: './service-scene.component.css'
})
export class ServiceSceneComponent {
  @Input() kind: ServiceSceneKind = 'web';

  // Rediseño: nueve piezas que vuelan desde el desorden hasta su lugar en la cuadrícula
  readonly redoTiles = Array.from({ length: 9 }, (_, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const seed = [[-70, -40, 40, -38], [30, -70, 70, 24], [90, -10, 20, 60], [-90, 20, 90, -20], [10, 40, 120, 12], [80, 60, 50, -50], [-40, 80, 60, 30], [40, 90, 30, -64], [100, 100, 80, 18]][i];
    return {
      to: `translate3d(${(col - 1) * 74}px, ${(row - 1) * 54}px, 0)`,
      from: `translate3d(${seed[0]}px, ${seed[1]}px, ${seed[2]}px) rotateX(${seed[3]}deg) rotateZ(${seed[3] / 2}deg)`,
      delay: `${i * 45}ms`,
      accent: i === 4
    };
  });

  // Capas apiladas que le dan grosor a cada engranaje
  readonly gearLayers = [5, 4, 3, 2, 1, 0];

  // Software: engranajes con dientes, a distintas alturas
  readonly gears = [
    { size: '150px', x: '-58px', y: '-8px', z: '0px', turn: '14s', reverse: false, accent: false, path: gearPath(14, 92, 74, 34) },
    { size: '104px', x: '62px', y: '-52px', z: '26px', turn: '10s', reverse: true, accent: true, path: gearPath(10, 92, 72, 30) },
    { size: '84px', x: '70px', y: '52px', z: '48px', turn: '8s', reverse: true, accent: false, path: gearPath(9, 92, 70, 32) }
  ];
}

/** Dibuja un engranaje: dientes trapezoidales alrededor y un agujero al centro */
function gearPath(teeth: number, outer: number, inner: number, hole: number): string {
  const points: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const angles = [a - step * 0.26, a - step * 0.16, a + step * 0.16, a + step * 0.26];
    const radii = [inner, outer, outer, inner];
    angles.forEach((angle, k) => points.push(`${(Math.cos(angle) * radii[k]).toFixed(1)} ${(Math.sin(angle) * radii[k]).toFixed(1)}`));
  }
  const ring = `M${points.join('L')}Z`;
  const center = `M${hole} 0A${hole} ${hole} 0 1 0 ${-hole} 0A${hole} ${hole} 0 1 0 ${hole} 0Z`;
  return ring + center;
}
