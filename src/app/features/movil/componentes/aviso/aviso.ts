import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MovilUiService } from '../../services/movil-ui.service';

/** Mensaje flotante tipo "toast" que baja desde la Dynamic Island */
@Component({
  selector: 'gm-aviso',
  template: `
    @if (ui.aviso(); as texto) {
      <div class="aviso" role="status" animate.enter="baja" animate.leave="sube">
        <span class="punto"></span>{{ texto }}
      </div>
    }
  `,
  styles: `
    :host {
      display: contents;
    }
    .aviso {
      position: absolute;
      z-index: 400;
      top: 2.9rem;
      transform-origin: top center;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 0.55rem;
      max-width: 86%;
      padding: 0.7rem 1.1rem;
      border-radius: 22px;
      background: #000;
      color: var(--texto);
      font-size: 0.74rem;
      letter-spacing: 0.3px;
      white-space: nowrap;
      box-shadow:
        0 0 0 1px rgba(244, 217, 139, 0.15),
        0 10px 26px rgba(0, 0, 0, 0.6);
    }
    .punto {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--dorado-claro);
      box-shadow: 0 0 8px var(--dorado);
    }
    /* crece desde la Dynamic Island, como las notificaciones de iOS */
    .baja {
      animation: baja 0.45s var(--ease-rebote);
    }
    .sube {
      animation: sube 0.3s ease-in forwards;
    }
    @keyframes baja {
      from {
        transform: translateX(-50%) scale(0.4, 0.5);
        opacity: 0;
      }
    }
    @keyframes sube {
      to {
        transform: translateX(-50%) scale(0.4, 0.5);
        opacity: 0;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Aviso {
  protected readonly ui = inject(MovilUiService);
}
