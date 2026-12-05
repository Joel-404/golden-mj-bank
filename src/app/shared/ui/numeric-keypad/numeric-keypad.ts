import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { PresionDirective } from '../../directives/presion.directive';

/**
 * Teclado numérico reutilizable (ahorros en el móvil y montos en el cajero).
 * Con [escucharTeclado]="true" también responde al teclado físico:
 * dígitos, Backspace y Enter.
 */
@Component({
  imports: [PresionDirective],
  selector: 'gm-numeric-keypad',
  templateUrl: './numeric-keypad.html',
  styleUrl: './numeric-keypad.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.variante-cajero]': 'variante() === "cajero"',
    '(document:keydown)': 'alPresionarTecla($event)',
  },
})
export class NumericKeypad {
  readonly variante = input<'compacto' | 'cajero'>('compacto');
  readonly confirmarHabilitado = input(true);
  readonly escucharTeclado = input(false);

  readonly digito = output<string>();
  readonly borrar = output<void>();
  readonly confirmar = output<void>();

  protected readonly teclas = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  protected alPresionarTecla(evento: KeyboardEvent): void {
    if (!this.escucharTeclado()) return;
    // si se está escribiendo en un campo (buscador, formulario), el teclado no interviene
    const destino = evento.target as HTMLElement;
    if (destino.matches?.('input, textarea, select')) return;
    if (/^\d$/.test(evento.key)) this.digito.emit(evento.key);
    else if (evento.key === 'Backspace') this.borrar.emit();
    else if (evento.key === 'Enter') {
      // evita que Enter "presione" además el botón que tenga el foco (p. ej. un chip)
      evento.preventDefault();
      if (this.confirmarHabilitado()) this.confirmar.emit();
    }
  }
}
