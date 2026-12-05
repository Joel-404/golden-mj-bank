import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PerfilService } from '../../../../core/services/perfil.service';

/** Rangos de cliente: carrusel horizontal, un rango por pantalla */
@Component({
  selector: 'gm-vista-rangos',
  template: `
    <div class="rangos-snap-track sin-scrollbar">
      @for (rango of perfil.rangos(); track rango.nombre) {
        <div class="rango-slide" [class.bloqueado]="rango.estado === 'bloqueado'">
          <div class="rango-icono-wrapper">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              [style.color]="rango.estado === 'bloqueado' ? '#555' : rango.color"
            >
              <polygon
                points="12,2 20,9 12,22 4,9"
                stroke-width="1.5"
                [attr.fill]="
                  rango.estado === 'bloqueado' ? 'transparent' : 'rgba(255,255,255,0.05)'
                "
              />
            </svg>
          </div>
          <span class="rango-badge" [class]="rango.estado">{{ etiquetas[rango.estado] }}</span>
          <h3 class="rango-titulo">{{ rango.nombre }}</h3>
          <p class="rango-desc">{{ rango.mensaje }}</p>
        </div>
      }
    </div>

    <div class="swipe-indicator">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M15 18l-6-6 6-6M9 18l-6-6 6-6" opacity="0.3" />
        <path d="M21 12H3" opacity="0.3" />
      </svg>
      <span>Desliza para ver más</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9 18l6-6-6-6M15 18l6-6-6-6" opacity="0.3" />
        <path d="M3 12h18" opacity="0.3" />
      </svg>
    </div>
  `,
  styles: `
    :host {
      position: relative;
    }
    .rangos-snap-track {
      display: flex;
      flex: 1;
      overflow-x: auto;
      overflow-y: hidden;
      scroll-snap-type: x mandatory;
      padding: 2rem 0;
    }
    .rango-slide {
      flex: 0 0 100%;
      width: 100%;
      scroll-snap-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 0 2rem;
    }
    .rango-icono-wrapper {
      width: 120px;
      height: 120px;
      margin-bottom: 2rem;
      animation: flota 4s ease-in-out infinite;
    }
    .rango-icono-wrapper svg {
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 0 25px currentColor);
    }
    .bloqueado .rango-icono-wrapper {
      animation: none;
    }
    .bloqueado .rango-icono-wrapper svg {
      filter: none;
      opacity: 0.3;
    }
    @keyframes flota {
      50% {
        transform: translateY(-8px) rotate(2deg);
      }
    }
    .rango-badge {
      font-size: 0.65rem;
      letter-spacing: 3px;
      padding: 4px 10px;
      border-radius: 20px;
      margin-bottom: 1rem;
      font-weight: bold;
    }
    .rango-badge.completado {
      background: rgba(255, 255, 255, 0.1);
      color: #aaa;
    }
    .rango-badge.actual {
      background: rgba(212, 175, 55, 0.2);
      border: 1px solid var(--dorado);
      color: var(--dorado-claro);
    }
    .rango-badge.bloqueado {
      background: rgba(0, 0, 0, 0.5);
      color: #555;
      border: 1px solid #333;
    }
    .rango-titulo {
      font-family: var(--fuente-serif);
      font-size: 2.2rem;
      margin: 0 0 1rem;
      letter-spacing: 2px;
      color: #fff;
    }
    .rango-desc {
      text-align: center;
      color: var(--texto-secundario);
      font-size: 0.95rem;
      line-height: 1.5;
      max-width: 250px;
      margin: 0;
    }
    .bloqueado .rango-titulo {
      color: #555;
    }
    .bloqueado .rango-desc {
      color: #444;
      font-style: italic;
    }
    @media (prefers-reduced-motion: reduce) {
      .rango-icono-wrapper {
        animation: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaRangos {
  protected readonly perfil = inject(PerfilService);
  protected readonly etiquetas = {
    actual: 'TU RANGO ACTUAL',
    completado: 'COMPLETADO',
    bloqueado: 'BLOQUEADO',
  };
}
