import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MovilUiService } from '../../services/movil-ui.service';
import { PresionDirective } from '../../../../shared/directives/presion.directive';

const CONTENIDO = {
  soporte: {
    titulo: 'Ayuda y soporte',
    subtitulo: 'Estamos aquí para ayudarte.',
    opciones: ['Centro de ayuda', 'Reportar un problema', 'Contactar por chat'],
  },
  configuracion: {
    titulo: 'Configuración',
    subtitulo: 'Personaliza la seguridad y experiencia de tu cuenta.',
    opciones: ['Notificaciones', 'Seguridad y privacidad', 'Apariencia'],
  },
};

/** Vistas de lista simples: Soporte y Configuración */
@Component({
  imports: [PresionDirective],
  selector: 'gm-vista-ajustes',
  template: `
    <div class="ajustes-view">
      <h2 class="expand-titulo">{{ contenido().titulo }}</h2>
      <p class="ajustes-subtitulo">{{ contenido().subtitulo }}</p>
      @for (opcion of contenido().opciones; track opcion; let i = $index) {
        <button
          class="ajuste-item"
          gmPresion
          type="button"
          [style.--i]="i"
          (click)="ui.proximamente(opcion)"
        >
          <span>{{ opcion }}</span
          ><b>›</b>
        </button>
      }
    </div>
  `,
  styles: `
    .ajustes-view {
      flex: 1;
      padding: 0 1.6rem;
    }
    .ajustes-subtitulo {
      margin: 0 0 1.3rem;
      color: var(--texto-secundario);
      font-size: 0.8rem;
      line-height: 1.45;
    }
    .ajuste-item {
      animation: entra 0.45s var(--ease-premium) backwards;
      animation-delay: calc(0.15s + var(--i) * 70ms);
    }
    @keyframes entra {
      from {
        opacity: 0;
        transform: translateX(-10px);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaAjustes {
  readonly tipo = input.required<'soporte' | 'configuracion'>();
  protected readonly ui = inject(MovilUiService);
  protected readonly contenido = computed(() => CONTENIDO[this.tipo()]);
}
