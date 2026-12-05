import {
  Directive,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  effect,
  inject,
  input,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { formatearCop } from '../pipes/cop.pipe';

/**
 * Anima un número desde su valor anterior hasta el nuevo, como el saldo en
 * las apps de Nequi o PayPal. Se usa así:
 *
 *   <span [gmCountUp]="saldo()"></span>
 *
 * Si el saldo cambia (por ejemplo tras un retiro), el número "corre" solo.
 */
@Directive({ selector: '[gmCountUp]' })
export class CountUpDirective implements OnDestroy {
  readonly gmCountUp = input.required<number>();
  /** Duración de la animación en ms */
  readonly duracion = input(900);
  /** Valor desde el que arranca la primera vez (0 = cuenta desde cero) */
  readonly desde = input<number | null>(null);

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly enNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  private valorActual: number | null = null;
  private frame = 0;

  constructor() {
    effect(() => this.animarHasta(this.gmCountUp()));
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
  }

  private animarHasta(destino: number): void {
    const origen = this.valorActual ?? this.desde() ?? destino;
    const reducirMovimiento =
      this.enNavegador && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!this.enNavegador || reducirMovimiento || origen === destino) {
      this.pintar(destino);
      return;
    }

    cancelAnimationFrame(this.frame);
    const inicio = performance.now();
    const paso = (ahora: number) => {
      const t = Math.min(1, (ahora - inicio) / this.duracion());
      const suavizado = 1 - Math.pow(1 - t, 3); // ease-out cúbico
      this.pintar(origen + (destino - origen) * suavizado);
      if (t < 1) this.frame = requestAnimationFrame(paso);
    };
    this.frame = requestAnimationFrame(paso);
  }

  private pintar(valor: number): void {
    this.valorActual = valor;
    this.el.nativeElement.textContent = formatearCop(valor);
  }
}
