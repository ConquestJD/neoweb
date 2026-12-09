import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/inicio',
    pathMatch: 'full'
  },
  {
    path: 'inicio',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
    title: 'Agencia Digital en Perú: Webs y Software a Medida | NeoWeb'
  },
  {
    path: 'servicios/:slug',
    loadComponent: () => import('./features/servicios/servicio.component').then(m => m.ServicioComponent)
  },
  {
    path: 'portafolio',
    loadComponent: () => import('./features/portafolio/portafolio.component').then(m => m.PortafolioComponent),
    title: 'Portafolio - NeoWeb | Proyectos Realizados'
  },
  {
    path: 'portafolio/:id',
    loadComponent: () => import('./features/portafolio-seleccionado/portafolio-seleccionado.component').then(m => m.PortafolioSeleccionadoComponent),
  },
  {
    path: 'nosotros',
    loadComponent: () => import('./features/nosotros/nosotros.component').then(m => m.NosotrosComponent),
  },
  {
    path: 'contacto',
    loadComponent: () => import('./features/contacto/contacto.component').then(m => m.ContactoComponent),
  },
  {
    path: 'politica-privacidad',
    loadComponent: () => import('./features/politica-privacidad/politica-privacidad').then(m => m.PoliticaPrivacidad),
  },
  {
    path: 'terminos-condiciones',
    loadComponent: () => import('./features/terminos-condiciones/terminos-condiciones').then(m => m.TerminosCondiciones),
  },
  {
    path: 'libro-de-reclamaciones',
    loadComponent: () => import('./features/libro-reclamaciones/libro-reclamaciones.component').then(m => m.LibroReclamacionesComponent)
  },
  {
    path: '404',
    loadComponent: () => import('./features/error404/error404.component').then(m => m.Error404Component),
  },
  {
    path: '**',
    redirectTo: '/404'
  }
];
