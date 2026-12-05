import { DestroyRef, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SesionService } from '../../core/services/sesion.service';
import { EstadoPin } from '../../shared/ui/pin-dots/pin-dots';
import { DatosAcceso } from './login-form/login-form';

/** Tiempo para que se vea la animación de desbloqueo antes de cambiar de pantalla */
const DURACION_DESBLOQUEO_MS = 1400;

/**
 * Lógica de acceso que comparten ambos logins: inicia sesión, muestra la
 * animación de éxito del PIN y navega al destino.
 * Debe llamarse dentro de un contexto de inyección (en un campo del componente).
 */
export function crearFlujoAcceso(destino: string) {
  const sesion = inject(SesionService);
  const router = inject(Router);
  const estado = signal<EstadoPin>('normal');
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  inject(DestroyRef).onDestroy(() => clearTimeout(temporizador));

  return {
    estado: estado.asReadonly(),
    ingresar({ usuario, pin }: DatosAcceso): void {
      if (!sesion.iniciar(usuario, pin)) {
        estado.set('error');
        temporizador = setTimeout(() => estado.set('normal'), 600);
        return;
      }
      estado.set('exito');
      temporizador = setTimeout(() => router.navigate([destino]), DURACION_DESBLOQUEO_MS);
    },
  };
}
