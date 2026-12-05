import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GoldWaves } from '../../../../shared/ui/gold-waves/gold-waves';
import { MovilUiService } from '../../services/movil-ui.service';
import { VistaAjustes } from '../../vistas/ajustes/ajustes';
import { VistaCartera } from '../../vistas/cartera/cartera';
import { VistaEstadisticas } from '../../vistas/estadisticas/estadisticas';
import { VistaMapa } from '../../vistas/mapa/mapa';
import { VistaMetas } from '../../vistas/metas/metas';
import { VistaRangos } from '../../vistas/rangos/rangos';

/**
 * Contenedor de las vistas a pantalla completa (Rangos, Cartera, Metas...).
 * Se abre como un círculo que crece desde el botón tocado, muestra una
 * animación de carga propia de cada vista y luego el contenido.
 */
@Component({
  selector: 'gm-vista-expandida',
  imports: [
    GoldWaves,
    VistaRangos,
    VistaCartera,
    VistaMetas,
    VistaMapa,
    VistaEstadisticas,
    VistaAjustes,
  ],
  templateUrl: './vista-expandida.html',
  styleUrl: './vista-expandida.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaExpandidaComponent {
  protected readonly ui = inject(MovilUiService);
}
