import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { DeviceFrame } from '../../../shared/ui/device-frame/device-frame';
import { GoldWaves } from '../../../shared/ui/gold-waves/gold-waves';
import { EnvioFlujo } from '../componentes/envio-flujo/envio-flujo';
import { PresionDirective } from '../../../shared/directives/presion.directive';
import { Aviso } from '../componentes/aviso/aviso';
import { BottomNav } from '../componentes/bottom-nav/bottom-nav';
import { PerfilDrawer } from '../componentes/perfil-drawer/perfil-drawer';
import { TransferSheet } from '../componentes/transfer-sheet/transfer-sheet';
import { VistaExpandidaComponent } from '../componentes/vista-expandida/vista-expandida';
import { PaginaAhorros } from '../paginas/ahorros/ahorros';
import { PaginaAmigos } from '../paginas/amigos/amigos';
import { PaginaInicio } from '../paginas/inicio/inicio';
import { MovilUiService } from '../services/movil-ui.service';

/**
 * Dashboard móvil. Antes: un componente de 3.100 líneas (HTML + CSS + TS).
 * Ahora solo arma las piezas: marco del celular, carrusel de 3 páginas y
 * los paneles flotantes. Cada pieza vive en su propia carpeta.
 */
@Component({
  selector: 'app-dashboard-movil',
  imports: [
    DeviceFrame,
    GoldWaves,
    PaginaInicio,
    PaginaAhorros,
    PaginaAmigos,
    BottomNav,
    TransferSheet,
    PerfilDrawer,
    EnvioFlujo,
    PresionDirective,
    VistaExpandidaComponent,
    Aviso,
  ],
  templateUrl: './dashboard-movil.html',
  styleUrl: './dashboard-movil.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MovilUiService],
})
export class DashboardMovil {
  protected readonly ui = inject(MovilUiService);
  private readonly marco = viewChild.required(DeviceFrame);

  constructor() {
    afterNextRender(() => this.ui.registrarPantalla(() => this.marco().rect()));
    inject(DestroyRef).onDestroy(() => this.ui.destruir());
  }
}
