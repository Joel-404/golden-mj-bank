import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';

export interface FilaRecibo {
  etiqueta: string;
  valor: string;
}

/**
 * Comprobante que se "imprime": el papel sale de la impresora línea por línea
 * con borde dentado, como el recibo de un cajero real.
 */
@Component({
  selector: 'gm-recibo',
  imports: [CopPipe, DatePipe],
  template: `
    <div class="impresora"><span class="boca"></span></div>
    <div class="papel-wrap">
      <article class="papel" aria-label="Comprobante de la operación">
        <header>
          <strong class="marca">GOLDEN MJ BANK</strong>
          <span class="tipo">{{ titulo() }}</span>
        </header>
        <div class="linea">
          <span>Fecha</span><span>{{ fecha() | date: 'dd/MM/yyyy' }}</span>
        </div>
        <div class="linea">
          <span>Hora</span><span>{{ fecha() | date: 'hh:mm a' }}</span>
        </div>
        <div class="linea"><span>Cajero</span><span>GMJ-ATM-001 · Cali</span></div>
        <div class="linea">
          <span>Referencia</span><span>{{ referencia() }}</span>
        </div>
        @for (fila of filas(); track fila.etiqueta) {
          <div class="linea">
            <span>{{ fila.etiqueta }}</span
            ><span>{{ fila.valor }}</span>
          </div>
        }
        <div class="separador"></div>
        <div class="linea total">
          <span>VALOR</span><span>{{ monto() | cop }}</span>
        </div>
        <div class="linea">
          <span>Saldo disponible</span><span>{{ saldo() | cop }}</span>
        </div>
        <p class="gracias">Gracias por su confianza</p>
        <div class="codigo" aria-hidden="true">
          @for (b of barras(); track $index) {
            <i [style.width.px]="b"></i>
          }
        </div>
      </article>
    </div>
  `,
  styleUrl: './recibo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Recibo {
  readonly titulo = input.required<string>();
  readonly monto = input.required<number>();
  readonly saldo = input.required<number>();
  readonly referencia = input.required<string>();
  readonly fecha = input<string | Date>(new Date());
  readonly filas = input<FilaRecibo[]>([]);

  /** "Código de barras" decorativo derivado de la referencia */
  protected readonly barras = computed(() =>
    this.referencia()
      .split('')
      .flatMap((c) => [1 + (c.charCodeAt(0) % 3), 1 + ((c.charCodeAt(0) >> 2) % 2)]),
  );
}
