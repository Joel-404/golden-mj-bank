import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { Denominacion } from '../../utils/billetes';

/** Máximo de billetes que se dibujan (el texto sí muestra el total real) */
const BILLETES_VISIBLES = 12;
const RITMO_MS = 220;

/**
 * Animación del dispensador: los billetes salen uno a uno por la ranura,
 * el LED parpadea mientras cuenta y al final pide "Retira tu dinero".
 */
@Component({
  selector: 'gm-dispensador',
  imports: [CopPipe],
  templateUrl: './dispensador.html',
  styleUrl: './dispensador.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dispensador {
  readonly billetes = input.required<Denominacion[]>();
  readonly tomado = output<void>();

  protected readonly entregados = signal(0);
  protected readonly listo = signal(false);
  protected readonly retirando = signal(false);

  protected readonly visibles = computed(() => this.billetes().slice(0, BILLETES_VISIBLES));
  protected readonly total = computed(() => this.billetes().reduce((s, b) => s + b, 0));

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    const id = setInterval(() => {
      if (this.entregados() < this.billetes().length) {
        this.entregados.update((n) => n + 1);
      } else {
        clearInterval(id);
        setTimeout(() => this.listo.set(true), 350);
      }
    }, RITMO_MS);
    this.destroyRef.onDestroy(() => clearInterval(id));
  }

  /** Pequeña rotación distinta por billete para que el fajo se vea natural */
  protected rotacion(i: number): string {
    return `${((i * 37) % 7) - 3}deg`;
  }

  protected tomar(): void {
    this.retirando.set(true);
    const id = setTimeout(() => this.tomado.emit(), 650);
    this.destroyRef.onDestroy(() => clearTimeout(id));
  }
}
