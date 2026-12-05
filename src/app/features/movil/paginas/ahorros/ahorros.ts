import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CuentaService } from '../../../../core/services/cuenta.service';
import { CountUpDirective } from '../../../../shared/directives/count-up.directive';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { PresionDirective } from '../../../../shared/directives/presion.directive';
import { MetasStore } from '../../services/metas.store';
import { MovilUiService } from '../../services/movil-ui.service';

/** Página de Ahorros: saldo ahorrado, botones Add/Retirar y progreso de cada meta */
@Component({
  selector: 'gm-pagina-ahorros',
  imports: [CopPipe, CountUpDirective, PresionDirective],
  template: `
    <div class="ahorros-header">
      <p class="section-label">Tus Ahorros</p>
      <div class="ahorros-balance-block">
        <span class="ahorros-amount" [gmCountUp]="cuenta.saldoAhorros()"></span>
        <span class="ahorros-currency">COP</span>
      </div>
      <p class="ahorros-comparativa">
        <span class="tendencia-positiva">↑ {{ porcentaje }}</span> últimos meses
      </p>
    </div>

    <div class="ahorros-actions">
      <button
        class="pill-btn"
        type="button"
        gmPresion
        (click)="ui.abrirEnvio({ tipo: 'a-ahorros' })"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M12 5v14M5 12h14" />
        </svg>
        <span>Add</span>
      </button>
      <button
        class="pill-btn"
        type="button"
        gmPresion
        (click)="ui.abrirEnvio({ tipo: 'desde-ahorros' })"
      >
        <span>Retirar</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M12 15V3m0 0l4 4m-4-4L8 7" />
          <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
        </svg>
      </button>
    </div>

    <div class="ahorros-metas-lista sin-scrollbar">
      @for (meta of metas.metas(); track meta.id) {
        <div class="ahorros-meta-card">
          <div class="ahorros-meta-info">
            <span class="ahorros-meta-titulo">{{ meta.titulo }}</span>
            <span class="ahorros-meta-progreso">{{ metas.progreso(meta) }}%</span>
          </div>
          <div class="ahorros-meta-barra">
            <div class="ahorros-meta-barra-fill" [style.width.%]="metas.progreso(meta)"></div>
          </div>
          <span class="ahorros-meta-detalle"
            >{{ meta.ahorrado | cop }} de {{ meta.objetivo | cop }}</span
          >
          @if (metas.aporteSugerido(meta); as aporte) {
            <span class="ahorros-meta-aporte"
              >Aporta {{ aporte }} {{ metas.nombreFrecuencia(meta) }}</span
            >
          }
        </div>
      }
    </div>

    <!-- marca de agua MJ, pequeña y abajo -->
    <div class="mj-watermark" aria-hidden="true">MJ</div>
  `,
  styleUrl: './ahorros.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaAhorros {
  protected readonly cuenta = inject(CuentaService);
  protected readonly metas = inject(MetasStore);
  protected readonly ui = inject(MovilUiService);
  /** DEMO: rendimiento de referencia */
  protected readonly porcentaje = '+5.2%';
}
