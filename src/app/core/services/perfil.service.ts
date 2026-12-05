import { Injectable, signal } from '@angular/core';
import { AMIGOS_DEMO, RANGOS_DEMO, TARJETAS_DEMO, TITULAR_DEMO } from '../data/datos-demo';

/**
 * Datos del perfil del usuario: titular, tarjetas, contactos y rangos.
 * Hoy salen de datos-demo.ts; mañana de la API (golden-DB ya expone /api/tarjetas/:usuarioId).
 */
@Injectable({ providedIn: 'root' })
export class PerfilService {
  readonly titular = signal(TITULAR_DEMO).asReadonly();
  readonly tarjetas = signal(TARJETAS_DEMO).asReadonly();
  readonly amigos = signal(AMIGOS_DEMO).asReadonly();
  readonly rangos = signal(RANGOS_DEMO).asReadonly();
}
