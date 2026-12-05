import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * Encabezado de cada pantalla del cajero: título, subtítulo y botón para
 * volver (por defecto al menú; si se escucha (volver), lo maneja la pantalla).
 */
@Component({
  selector: 'gm-pantalla-header',
  template: `
    @if (mostrarVolver()) {
      <button type="button" class="volver" (click)="volver.emit()" aria-label="Volver">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        <span>{{ textoVolver() }}</span>
      </button>
    }
    <p class="eyebrow">{{ eyebrow() }}</p>
    <h1 class="titulo">{{ titulo() }}</h1>
    @if (subtitulo()) {
      <p class="subtitulo">{{ subtitulo() }}</p>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      animation: baja 0.6s var(--ease-premium) both;
    }
    @keyframes baja {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
    }
    .eyebrow {
      margin: 0 0 0.6rem;
      color: var(--texto-secundario);
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 5px;
      text-transform: uppercase;
    }
    .titulo {
      margin: 0;
      color: var(--dorado-claro);
      font-family: var(--fuente-serif);
      font-size: clamp(1.7rem, 3vw, 2.3rem);
      font-weight: 400;
      letter-spacing: 2px;
      text-shadow: var(--glow-texto);
    }
    .subtitulo {
      margin: 0.7rem 0 0;
      color: var(--texto-secundario);
      font-size: 0.9rem;
      letter-spacing: 0.5px;
    }
    /* Esquina izquierda de la pantalla, alineado con el encabezado.
       Es absolute (no fixed) porque las animaciones con transform de los padres
       convierten a "fixed" en relativo a ellos. */
    .volver {
      position: absolute;
      top: 0;
      left: calc(50% - 50vw + 2.5rem);
      z-index: 5;
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.5rem 0.9rem 0.5rem 0.6rem;
      border: 1px solid rgba(244, 217, 139, 0.18);
      border-radius: 50px;
      background: rgba(244, 217, 139, 0.04);
      color: var(--dorado-claro);
      font-size: 0.72rem;
      letter-spacing: 2px;
      text-transform: uppercase;
      cursor: pointer;
      transition:
        background 0.3s ease,
        box-shadow 0.3s ease;
    }
    .volver:hover {
      background: rgba(244, 217, 139, 0.12);
      box-shadow: var(--glow-caja);
    }
    .volver svg {
      width: 16px;
      height: 16px;
    }
    @media (max-width: 720px) {
      .volver {
        position: static;
        margin-bottom: 1rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PantallaHeader {
  readonly eyebrow = input('Golden MJ');
  readonly titulo = input.required<string>();
  readonly subtitulo = input('');
  readonly mostrarVolver = input(true);
  readonly textoVolver = input('Menú');
  readonly volver = output<void>();
}
