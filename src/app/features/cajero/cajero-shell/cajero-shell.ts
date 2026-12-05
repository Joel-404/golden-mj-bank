import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { SesionService } from '../../../core/services/sesion.service';
import { GoldWaves } from '../../../shared/ui/gold-waves/gold-waves';
import { TemporizadorSesion } from '../components/temporizador-sesion/temporizador-sesion';
import { CajeroService, MotivoCierre } from '../cajero.service';

/** Segundos sin actividad antes de cerrar la sesión (los cajeros reales usan 30–90 s) */
const SEGUNDOS_SESION = 90;
/** Cuándo se pregunta "¿Necesitas más tiempo?" */
const SEGUNDOS_AVISO = 20;
/** Duración de la animación de "retira tu tarjeta" */
const DURACION_CIERRE_MS = 2800;

/**
 * Marco común del cajero: fondo, marca, saludo, temporizador de inactividad
 * y botón Finalizar. Las pantallas (menú, retiro, saldo...) se pintan dentro
 * del <router-outlet>.
 */
@Component({
  selector: 'app-cajero-shell',
  imports: [RouterOutlet, RouterLink, GoldWaves, TemporizadorSesion],
  templateUrl: './cajero-shell.html',
  styleUrl: './cajero-shell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:pointerdown)': 'reiniciarInactividad()',
    '(document:keydown)': 'reiniciarInactividad()',
  },
})
export class CajeroShell {
  protected readonly sesion = inject(SesionService);
  protected readonly cajero = inject(CajeroService);
  private readonly router = inject(Router);

  protected readonly totalSegundos = SEGUNDOS_SESION;
  protected readonly restante = signal(SEGUNDOS_SESION);
  protected readonly mostrarAviso = signal(false);

  protected readonly mensajesCierre: Record<MotivoCierre, string> = {
    usuario: 'Gracias por usar Golden MJ',
    inactividad: 'Cerramos tu sesión por inactividad',
    seguridad: 'Por tu seguridad cerramos la sesión',
  };

  constructor() {
    const reloj = setInterval(() => this.tic(), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(reloj));

    // Cuando alguna pantalla (o el temporizador) pide finalizar: animación y salida
    effect((onCleanup) => {
      if (!this.cajero.cierre()) return;
      this.mostrarAviso.set(false);
      const id = setTimeout(() => {
        this.sesion.cerrar();
        this.router.navigate(['/login']);
      }, DURACION_CIERRE_MS);
      onCleanup(() => clearTimeout(id));
    });
  }

  protected reiniciarInactividad(): void {
    if (this.cajero.cierre()) return;
    this.restante.set(SEGUNDOS_SESION);
    this.mostrarAviso.set(false);
  }

  protected finalizar(): void {
    this.cajero.finalizar('usuario');
  }

  private tic(): void {
    if (this.cajero.cierre()) return;
    const quedan = this.restante() - 1;
    this.restante.set(quedan);
    if (quedan === SEGUNDOS_AVISO) this.mostrarAviso.set(true);
    if (quedan <= 0) this.cajero.finalizar('inactividad');
  }
}
