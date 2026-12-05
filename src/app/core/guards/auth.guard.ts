import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from '../services/sesion.service';

/**
 * Protege el cajero y el dashboard: sin sesión, manda al login.
 * La ruta puede indicar a qué login volver con `data: { login: '/login-movil' }`.
 */
export const authGuard: CanActivateFn = (route) => {
  const sesion = inject(SesionService);
  if (sesion.activa()) return true;
  const login = (route.data['login'] as string | undefined) ?? '/login';
  return inject(Router).createUrlTree([login]);
};
