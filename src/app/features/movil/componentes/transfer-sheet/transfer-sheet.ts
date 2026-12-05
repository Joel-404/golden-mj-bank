import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CuentaService } from '../../../../core/services/cuenta.service';
import { PresionDirective } from '../../../../shared/directives/presion.directive';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { MovilUiService, TipoEnvio } from '../../services/movil-ui.service';

/** Hoja inferior "Mover dinero": muestra tus cuentas y las tres formas de mover plata */
@Component({
  selector: 'gm-transfer-sheet',
  imports: [CopPipe, PresionDirective],
  templateUrl: './transfer-sheet.html',
  styleUrl: './transfer-sheet.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferSheet {
  protected readonly ui = inject(MovilUiService);
  protected readonly cuenta = inject(CuentaService);

  protected readonly opciones: { tipo: TipoEnvio; titulo: string; detalle: string }[] = [
    { tipo: 'a-ahorros', titulo: 'Enviar a mis cuentas', detalle: 'Principal → Ahorros' },
    { tipo: 'desde-ahorros', titulo: 'Traer desde mis cuentas', detalle: 'Ahorros → Principal' },
    { tipo: 'amigo', titulo: 'Enviar a un amigo', detalle: 'Llega al instante' },
  ];
}
