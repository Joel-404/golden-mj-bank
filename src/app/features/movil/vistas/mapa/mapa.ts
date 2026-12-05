import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Mapa de cajeros (OpenStreetMap embebido) */
@Component({
  selector: 'gm-vista-mapa',
  template: `
    <div class="mapa-view sin-scrollbar">
      <h2 class="expand-titulo">Cajeros cercanos</h2>
      <iframe
        class="mapa-frame"
        title="Mapa interactivo de cajeros"
        loading="lazy"
        src="https://www.openstreetmap.org/export/embed.html?bbox=-74.095%2C4.60%2C-74.04%2C4.66&amp;layer=mapnik"
      ></iframe>
      <p class="mapa-nota">Explora el mapa para encontrar cajeros físicos cercanos.</p>
    </div>
  `,
  styles: `
    .mapa-view {
      flex: 1;
      overflow-y: auto;
      padding: 0 1.6rem 2rem;
    }
    .mapa-frame {
      width: 100%;
      height: 320px;
      border: 0;
      border-radius: 18px;
      filter: saturate(0.7) contrast(1.05) brightness(0.8);
      animation: aparece 0.6s var(--ease-premium) 0.2s backwards;
    }
    @keyframes aparece {
      from {
        opacity: 0;
        transform: scale(0.97);
      }
    }
    .mapa-nota {
      color: var(--texto-secundario);
      font-size: 0.76rem;
      line-height: 1.4;
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaMapa {}
