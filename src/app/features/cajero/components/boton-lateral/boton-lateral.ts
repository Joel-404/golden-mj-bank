import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

let contador = 0;

/**
 * Botón con triángulo dorado que "apunta" hacia la pantalla, como los botones
 * físicos a los lados de un cajero. Lo usan el menú y los montos de retiro.
 *
 *   <gm-boton-lateral lado="izq" (presionar)="...">Retirar</gm-boton-lateral>
 */
@Component({
  selector: 'gm-boton-lateral',
  template: `
    <button
      type="button"
      class="service-btn"
      [class.der]="lado() === 'der'"
      [disabled]="deshabilitado()"
      (click)="presionar.emit()"
    >
      <svg class="tri" viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <linearGradient [attr.id]="idGradiente" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#f4d98b" />
            <stop offset="45%" stop-color="#d4af37" />
            <stop offset="100%" stop-color="#0a0602" />
          </linearGradient>
        </defs>
        <polygon points="2,4 2,36 36,20" [attr.fill]="'url(#' + idGradiente + ')'" />
      </svg>
      <span class="label"><ng-content /></span>
    </button>
  `,
  styleUrl: './boton-lateral.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BotonLateral {
  /** 'izq': triángulo a la izquierda apuntando a la derecha. 'der': lo contrario */
  readonly lado = input<'izq' | 'der'>('izq');
  readonly deshabilitado = input(false);
  readonly presionar = output<void>();

  protected readonly idGradiente = `tri-grad-${++contador}`;
}
