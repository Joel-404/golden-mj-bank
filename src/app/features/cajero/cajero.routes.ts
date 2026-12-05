import { Routes } from '@angular/router';
import { CajeroService } from './cajero.service';

/**
 * Rutas del cajero. El shell (marca, temporizador de sesión, salida) envuelve
 * a cada pantalla, y cada pantalla se carga solo cuando se necesita.
 */
export const CAJERO_ROUTES: Routes = [
  {
    path: '',
    providers: [CajeroService],
    loadComponent: () => import('./cajero-shell/cajero-shell').then((m) => m.CajeroShell),
    children: [
      {
        path: '',
        title: 'Golden MJ · Cajero',
        loadComponent: () => import('./pages/menu/menu').then((m) => m.MenuCajero),
      },
      {
        path: 'retirar',
        title: 'Golden MJ · Retiro',
        loadComponent: () => import('./pages/retirar/retirar').then((m) => m.Retirar),
      },
      {
        path: 'ingresar',
        title: 'Golden MJ · Consignación',
        loadComponent: () => import('./pages/ingresar/ingresar').then((m) => m.Ingresar),
      },
      {
        path: 'saldo',
        title: 'Golden MJ · Saldo',
        loadComponent: () => import('./pages/saldo/saldo').then((m) => m.Saldo),
      },
      {
        path: 'movimientos',
        title: 'Golden MJ · Movimientos',
        loadComponent: () => import('./pages/movimientos/movimientos').then((m) => m.Movimientos),
      },
    ],
  },
];
