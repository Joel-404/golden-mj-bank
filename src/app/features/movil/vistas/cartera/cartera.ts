import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { PerfilService } from '../../../../core/services/perfil.service';
import { SesionService } from '../../../../core/services/sesion.service';
import { EstadoPin, PinDots } from '../../../../shared/ui/pin-dots/pin-dots';
import { MovilUiService } from '../../services/movil-ui.service';

/**
 * Cartera: carrusel de tarjetas. Para ver el número completo, la fecha y el CVC
 * se pide el PIN (ahora se valida de verdad contra la sesión).
 * Al cerrar la vista, este componente se destruye y las tarjetas vuelven a ocultarse.
 */
@Component({
  selector: 'gm-vista-cartera',
  imports: [PinDots],
  templateUrl: './cartera.html',
  styleUrl: './cartera.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaCartera {
  protected readonly perfil = inject(PerfilService);
  protected readonly ui = inject(MovilUiService);
  private readonly sesion = inject(SesionService);
  private readonly destroyRef = inject(DestroyRef);

  /** Tarjetas reveladas mientras la vista esté abierta */
  protected readonly visibles = signal<string[]>([]);
  /** Tarjeta para la que se está pidiendo el PIN */
  protected readonly pidiendoPin = signal<string | null>(null);
  protected readonly pin = signal('');
  protected readonly estadoPin = signal<EstadoPin>('normal');

  protected esVisible(id: string): boolean {
    return this.visibles().includes(id);
  }

  protected ocultar(id: string): void {
    this.visibles.update((lista) => lista.filter((t) => t !== id));
  }

  protected pedirPin(id: string): void {
    this.pin.set('');
    this.estadoPin.set('normal');
    this.pidiendoPin.set(id);
  }

  protected cerrarPin(): void {
    this.pidiendoPin.set(null);
  }

  protected verificar(pin: string): void {
    if (!this.sesion.validarPin(pin)) {
      this.estadoPin.set('error');
      this.despues(650, () => {
        this.pin.set('');
        this.estadoPin.set('normal');
      });
      return;
    }

    // 1) los puntos son absorbidos y aparece el chulito; 2) se revela la tarjeta
    this.estadoPin.set('exito');
    this.despues(1650, () => {
      const id = this.pidiendoPin();
      if (id && !this.esVisible(id)) this.visibles.update((lista) => [...lista, id]);
      this.pidiendoPin.set(null);
    });
  }

  private despues(ms: number, accion: () => void): void {
    const id = setTimeout(accion, ms);
    this.destroyRef.onDestroy(() => clearTimeout(id));
  }
}
