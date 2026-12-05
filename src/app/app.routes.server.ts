import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Los logins se pre-renderizan (cargan instantáneo).
 * El cajero y el dashboard dependen de la sesión del navegador, así que se
 * renderizan en el cliente: así el guard no redirige al login durante el build.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'cajero', renderMode: RenderMode.Client },
  { path: 'cajero/**', renderMode: RenderMode.Client },
  { path: 'movil', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
