import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EstadoPin, PinDots } from '../../../shared/ui/pin-dots/pin-dots';

export interface DatosAcceso {
  usuario: string;
  pin: string;
}

/**
 * Formulario de acceso compartido por el login de escritorio y el móvil.
 * Antes eran dos componentes casi idénticos (HTML, CSS y TS duplicados);
 * ahora la única diferencia es el tamaño, controlado con [compacto].
 */
@Component({
  selector: 'gm-login-form',
  imports: [FormsModule, PinDots],
  templateUrl: './login-form.html',
  styleUrl: './login-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.compacto]': 'compacto()' },
})
export class LoginForm {
  readonly compacto = input(false);
  /** 'exito' dispara la animación de desbloqueo antes de navegar */
  readonly estado = input<EstadoPin>('normal');

  readonly ingresar = output<DatosAcceso>();

  protected readonly usuario = signal('');
  protected readonly pin = signal('');

  protected enviar(): void {
    if (this.pin().length < 4 || this.estado() === 'exito') return;
    this.ingresar.emit({ usuario: this.usuario(), pin: this.pin() });
  }
}
