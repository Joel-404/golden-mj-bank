import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const CIRCUNFERENCIA = 2 * Math.PI * 16;

/**
 * Anillo que se va vaciando con los segundos que le quedan a la sesión.
 * Se pone rojo y late en los últimos segundos.
 */
@Component({
  selector: 'gm-temporizador-sesion',
  template: `
    <svg viewBox="0 0 40 40" [class.urgente]="urgente()">
      <circle class="pista" cx="20" cy="20" r="16" />
      <circle
        class="progreso"
        cx="20"
        cy="20"
        r="16"
        [attr.stroke-dashoffset]="desfase()"
        [attr.stroke-dasharray]="circunferencia"
      />
    </svg>
    <span class="segundos" [class.urgente]="urgente()">{{ restante() }}</span>
  `,
  styles: `
    :host {
      position: relative;
      display: inline-grid;
      place-items: center;
      width: 40px;
      height: 40px;
    }
    svg {
      position: absolute;
      inset: 0;
      transform: rotate(-90deg);
    }
    .pista {
      fill: none;
      stroke: rgba(244, 217, 139, 0.12);
      stroke-width: 2;
    }
    .progreso {
      fill: none;
      stroke: var(--dorado-claro);
      stroke-width: 2;
      stroke-linecap: round;
      transition:
        stroke-dashoffset 1s linear,
        stroke 0.4s ease;
    }
    svg.urgente .progreso {
      stroke: var(--rojo-error);
    }
    .segundos {
      color: var(--texto-secundario);
      font-size: 0.7rem;
      font-variant-numeric: tabular-nums;
    }
    .segundos.urgente {
      color: var(--rojo-error);
      animation: late 1s ease-in-out infinite;
    }
    @keyframes late {
      50% {
        transform: scale(1.15);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'timer',
    '[attr.aria-label]': '"La sesión se cierra en " + restante() + " segundos"',
  },
})
export class TemporizadorSesion {
  readonly restante = input.required<number>();
  readonly total = input.required<number>();
  readonly umbralUrgente = input(20);

  protected readonly circunferencia = CIRCUNFERENCIA;
  protected readonly desfase = computed(
    () => CIRCUNFERENCIA * (1 - this.restante() / this.total()),
  );
  protected readonly urgente = computed(() => this.restante() <= this.umbralUrgente());
}
