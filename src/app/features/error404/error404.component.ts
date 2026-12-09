import { Component, RESPONSE_INIT, inject } from '@angular/core';
import { RouterModule } from '@angular/router';

/** Página que no existe: estado 404 real y caminos a las páginas que sí */
@Component({
  selector: 'app-error404',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './error404.component.html',
  styleUrl: './error404.component.css'
})
export class Error404Component {
  readonly links = [
    { label: 'Inicio', route: '/inicio' },
    { label: 'Portafolio', route: '/portafolio' },
    { label: 'Página web', route: '/servicios/pagina-web' },
    { label: 'Software a medida', route: '/servicios/digitalizacion-procesos' },
    { label: 'Contacto', route: '/contacto' }
  ];

  constructor() {
    // En el servidor, responde 404 para que Google no indexe esta página
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) response.status = 404;
  }
}
