import { Injectable, signal } from '@angular/core';

export type MotivoCierre = 'usuario' | 'inactividad' | 'seguridad';

/**
 * Estado compartido entre el shell del cajero y sus pantallas.
 * Se provee a nivel de ruta (cajero.routes.ts): vive solo mientras el usuario
 * está en el cajero y se destruye al salir.
 */
@Injectable()
export class CajeroService {
  /** Cuando tiene valor, el shell muestra la animación de "retira tu tarjeta" y cierra la sesión */
  readonly cierre = signal<MotivoCierre | null>(null);

  finalizar(motivo: MotivoCierre = 'usuario'): void {
    if (!this.cierre()) this.cierre.set(motivo);
  }
}
