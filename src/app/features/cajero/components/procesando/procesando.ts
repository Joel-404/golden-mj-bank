import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

/**
 * Pantalla de "procesando": un anillo dorado que gira mientras rotan
 * mensajes de estado ("Verificando fondos…", "Preparando billetes…").
 */
@Component({
  selector: 'gm-procesando',
  template: `
    <div class="anillo" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <circle class="pista" cx="50" cy="50" r="44" />
        <circle class="arco" cx="50" cy="50" r="44" />
      </svg>
      <span class="nucleo">MJ</span>
    </div>
    <p #mensaje class="mensaje" role="status">{{ mensajeActual() }}</p>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2rem;
      padding: 2rem 0;
    }
    .anillo {
      position: relative;
      width: 130px;
      height: 130px;
    }
    .anillo svg {
      width: 100%;
      height: 100%;
      animation: gira 1.4s linear infinite;
      filter: drop-shadow(0 0 14px rgba(212, 175, 55, 0.55));
    }
    .pista {
      fill: none;
      stroke: rgba(244, 217, 139, 0.08);
      stroke-width: 2;
    }
    .arco {
      fill: none;
      stroke: var(--dorado-claro);
      stroke-width: 2.4;
      stroke-linecap: round;
      stroke-dasharray: 70 207;
      animation: respira 1.4s ease-in-out infinite;
    }
    .nucleo {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      color: var(--dorado-claro);
      font-family: var(--fuente-serif);
      font-style: italic;
      font-size: 2rem;
      opacity: 0.85;
      animation: late 1.4s ease-in-out infinite;
    }
    .mensaje {
      margin: 0;
      color: var(--texto);
      font-size: 0.95rem;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    @keyframes gira {
      to {
        transform: rotate(360deg);
      }
    }
    @keyframes respira {
      0%,
      100% {
        stroke-dasharray: 40 237;
      }
      50% {
        stroke-dasharray: 150 127;
      }
    }
    @keyframes late {
      0%,
      100% {
        transform: scale(1);
        text-shadow: 0 0 8px rgba(244, 217, 139, 0.3);
      }
      50% {
        transform: scale(1.06);
        text-shadow: 0 0 22px rgba(244, 217, 139, 0.8);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .anillo svg,
      .arco,
      .nucleo {
        animation: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Procesando {
  readonly mensajes = input<string[]>(['Procesando…']);

  private readonly indice = signal(0);
  /** Avanza mensaje por mensaje y se queda en el último */
  protected readonly mensajeActual = computed(
    () => this.mensajes()[Math.min(this.indice(), this.mensajes().length - 1)],
  );

  private readonly mensaje = viewChild<ElementRef<HTMLElement>>('mensaje');

  constructor() {
    // cada mensaje nuevo entra con un fundido desde abajo
    effect(() => {
      this.mensajeActual();
      this.mensaje()?.nativeElement.animate(
        [
          { opacity: 0, transform: 'translateY(8px)', filter: 'blur(3px)' },
          { opacity: 1, transform: 'none', filter: 'none' },
        ],
        { duration: 450, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' },
      );
    });

    const id = setInterval(() => this.indice.update((i) => i + 1), 900);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
