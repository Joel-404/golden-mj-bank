import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MovilUiService } from '../../services/movil-ui.service';
import { PresionDirective } from '../../../../shared/directives/presion.directive';

/** Barra de navegación inferior flotante (se esconde cuando hay una vista abierta) */
@Component({
  imports: [PresionDirective],
  selector: 'gm-bottom-nav',
  template: `
    <nav class="bottom-nav" [class.oculto]="ui.vistaActiva()" aria-label="Navegación principal">
      <button
        class="nav-btn"
        gmPresion="circulo"
        type="button"
        [class.active]="ui.iconoActivo() === 'home'"
        (click)="ui.irAPagina('home')"
        aria-label="Inicio"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
          <path d="M4 11.5L12 4l8 7.5" />
          <path d="M6 10v9h5v-5h2v5h5v-9" />
        </svg>
      </button>
      <button
        class="nav-btn"
        gmPresion="circulo"
        type="button"
        [class.active]="ui.iconoActivo() === 'transferencias'"
        (click)="ui.alternarTransfer()"
        aria-label="Transferencias entre bancos"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
          <path d="M4 8h13M13 4l4 4-4 4" />
          <path d="M20 16H7M11 12l-4 4 4 4" />
        </svg>
      </button>
      <button
        class="nav-btn"
        gmPresion="circulo"
        type="button"
        [class.active]="ui.iconoActivo() === 'ahorros'"
        (click)="ui.irAPagina('ahorros')"
        aria-label="Ahorros"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
          <path
            d="M12 4c-1.4 1.7-2.2 2.2-3.6 2.4C6.6 6.7 5 8.4 5 11.2 5 15.3 8 19 12 19s7-3.7 7-7.8c0-2.8-1.6-4.5-3.4-4.8C14.2 6.2 13.4 5.7 12 4z"
          />
          <path d="M11 11h2M12 10v3" />
        </svg>
      </button>
      <button
        class="nav-btn"
        gmPresion="circulo"
        type="button"
        [class.active]="ui.iconoActivo() === 'amigos'"
        (click)="ui.irAPagina('amigos')"
        aria-label="Amigos"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
          <circle cx="9" cy="8.5" r="2.6" />
          <path d="M3.5 19c0-3.2 2.5-5.3 5.5-5.3s5.5 2.1 5.5 5.3" />
          <circle cx="17" cy="9" r="2.1" />
          <path d="M15.5 13.4c2.4 0.3 4 2.2 4 5.1" />
        </svg>
      </button>
    </nav>
  `,
  styles: `
    :host {
      display: contents;
    }
    .bottom-nav {
      position: absolute;
      z-index: 3;
      left: 50%;
      bottom: 1.1rem;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 1.6rem;
      padding: 0.85rem 1.6rem;
      border-radius: 50px;
      background: rgba(10, 8, 5, 0.72);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      box-shadow: 0 8px 26px rgba(0, 0, 0, 0.5);
      transition:
        transform 0.4s var(--ease-rebote),
        opacity 0.4s ease;
    }
    .bottom-nav.oculto {
      transform: translateX(-50%) translateY(150%);
      opacity: 0;
      pointer-events: none;
    }
    .nav-btn {
      position: relative;
      width: 26px;
      height: 26px;
      padding: 0;
      border: none;
      background: transparent;
      color: var(--gris-apagado);
      cursor: pointer;
      transition:
        color 0.35s ease,
        filter 0.35s ease,
        transform 0.3s ease;
    }
    .nav-btn svg {
      width: 100%;
      height: 100%;
    }
    .nav-btn:hover {
      transform: translateY(-1px);
    }
    .nav-btn:active {
      transform: scale(0.88);
    }
    .nav-btn.active {
      color: var(--dorado-claro);
      filter: drop-shadow(0 0 10px rgba(212, 175, 55, 0.6));
    }
    /* puntito dorado bajo el ícono activo */
    .nav-btn::after {
      content: '';
      position: absolute;
      left: 50%;
      bottom: -9px;
      width: 4px;
      height: 4px;
      margin-left: -2px;
      border-radius: 50%;
      background: var(--dorado-claro);
      transform: scale(0);
      transition: transform 0.35s var(--ease-rebote);
    }
    .nav-btn.active::after {
      transform: scale(1);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomNav {
  protected readonly ui = inject(MovilUiService);
}
