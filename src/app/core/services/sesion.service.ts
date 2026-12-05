import { Injectable, computed, inject, signal } from '@angular/core';
import { AlmacenamientoService } from './almacenamiento.service';

interface Sesion {
  usuario: string;
  /** DEMO: en producción el PIN nunca se guarda en el cliente; se valida contra el backend */
  pin: string;
}

const CLAVE_SESION = 'gmj.sesion.v1';
export const INTENTOS_PIN_MAXIMOS = 3;

/**
 * Maneja quién está dentro de la app. Reemplaza los console.log que había en
 * los dos logins y permite proteger las rutas con authGuard.
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly almacenamiento = inject(AlmacenamientoService);
  private readonly sesion = signal<Sesion | null>(
    this.almacenamiento.leer<Sesion>(CLAVE_SESION, 'sesion'),
  );
  private readonly intentosFallidos = signal(0);

  readonly activa = computed(() => this.sesion() !== null);
  readonly usuario = computed(() => this.sesion()?.usuario ?? '');
  readonly intentosRestantes = computed(() => INTENTOS_PIN_MAXIMOS - this.intentosFallidos());

  iniciar(usuario: string, pin: string): boolean {
    if (!/^\d{4}$/.test(pin)) return false;
    const nueva: Sesion = { usuario: usuario.trim() || 'Golden Member', pin };
    this.sesion.set(nueva);
    this.intentosFallidos.set(0);
    this.almacenamiento.guardar(CLAVE_SESION, nueva, 'sesion');
    return true;
  }

  /**
   * Confirma el PIN antes de una operación sensible (retiro, ver tarjeta...).
   * Cuenta los intentos fallidos, como un cajero real.
   */
  validarPin(pin: string): boolean {
    const correcto = this.sesion()?.pin === pin;
    this.intentosFallidos.update((n) => (correcto ? 0 : n + 1));
    return correcto;
  }

  cerrar(): void {
    this.sesion.set(null);
    this.intentosFallidos.set(0);
    this.almacenamiento.borrar(CLAVE_SESION, 'sesion');
  }
}
