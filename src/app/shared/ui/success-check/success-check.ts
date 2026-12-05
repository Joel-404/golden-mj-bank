import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Chulito de "operación exitosa": el círculo se dibuja, luego el chulito,
 * y estalla un anillo de partículas doradas (estilo PayPal / Apple Pay).
 */
@Component({
  selector: 'gm-success-check',
  template: `
    <div class="check-wrap" [style.--tam]="tamano() + 'px'">
      @for (p of particulas; track p) {
        <span class="particula" [style.--ang]="p * 30 + 'deg'"></span>
      }
      <svg viewBox="0 0 52 52" class="check-svg">
        <circle class="aro" cx="26" cy="26" r="24" fill="none" />
        <path class="palomita" fill="none" d="M15 27.5l7 7 15-16" />
      </svg>
    </div>
  `,
  styleUrl: './success-check.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuccessCheck {
  readonly tamano = input(96);
  protected readonly particulas = Array.from({ length: 12 }, (_, i) => i);
}
