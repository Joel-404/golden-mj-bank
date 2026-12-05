import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

/**
 * Cada módulo se carga de forma diferida (lazy): quien entra al login no
 * descarga el código del cajero ni del dashboard móvil.
 */
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    title: 'Golden MJ · Acceso',
    loadComponent: () =>
      import('./features/auth/login-escritorio/login-escritorio').then((m) => m.LoginEscritorio),
  },
  {
    path: 'login-movil',
    title: 'Golden MJ · Acceso móvil',
    loadComponent: () =>
      import('./features/auth/login-movil/login-movil').then((m) => m.LoginMovil),
  },
  {
    path: 'cajero',
    canActivate: [authGuard],
    data: { login: '/login' },
    loadChildren: () => import('./features/cajero/cajero.routes').then((m) => m.CAJERO_ROUTES),
  },
  {
    path: 'movil',
    title: 'Golden MJ',
    canActivate: [authGuard],
    data: { login: '/login-movil' },
    loadComponent: () =>
      import('./features/movil/dashboard-movil/dashboard-movil').then((m) => m.DashboardMovil),
  },
  { path: '**', redirectTo: 'login' },
];
