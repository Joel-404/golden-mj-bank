import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

export type EstadoPin = 'normal' | 'error' | 'exito';

/**
 * Cuatro puntos que se llenan de oro mientras se escribe el PIN.
 * Reúne la lógica que estaba repetida en login, login-movil y cartera:
 *   - input real oculto (teclado numérico en el celular)
 *   - solo dígitos, máximo 4
 *   - estado "error": los puntos tiemblan (como el iPhone)
 *   - estado "exito": los puntos son absorbidos al centro y aparece un chulito dorado
 */
@Component({
  selector: 'gm-pin-dots',
  templateUrl: './pin-dots.html',
  styleUrl: './pin-dots.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.variante-solido]': 'variante() === "solido"' },
})
export class PinDots {
  readonly valor = model('');
  readonly estado = input<EstadoPin>('normal');
  readonly variante = input<'anillo' | 'solido'>('anillo');
  readonly autoEnfocar = input(false);
  readonly etiqueta = input('PIN de 4 dígitos');
  /** Solo muestra los puntos; el PIN llega desde un teclado en pantalla */
  readonly soloLectura = input(false);

  /** Se emite una sola vez cuando el PIN llega a 4 dígitos */
  readonly completado = output<string>();

  protected readonly puntos = [0, 1, 2, 3];
  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('pinInput');

  constructor() {
    afterNextRender(() => {
      if (this.autoEnfocar()) this.enfocar();
    });
  }

  enfocar(): void {
    this.inputRef()?.nativeElement.focus();
  }

  /** Limpia el PIN (por ejemplo, después de un error) */
  limpiar(): void {
    this.valor.set('');
    const campo = this.inputRef()?.nativeElement;
    if (campo) campo.value = '';
  }

  protected alEscribir(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const limpio = campo.value.replace(/\D/g, '').slice(0, 4);
    campo.value = limpio;
    this.valor.set(limpio);
    if (limpio.length === 4) this.completado.emit(limpio);
  }
}
