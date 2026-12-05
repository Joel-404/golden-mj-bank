import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CuentaService } from '../../../../core/services/cuenta.service';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { BotonLateral } from '../../components/boton-lateral/boton-lateral';

type Servicio = 'retirar' | 'ingresar' | 'movimientos' | 'saldo';

const RETIRO_RAPIDO = 100_000;

/** Menú principal del cajero: los 4 servicios + retiro rápido */
@Component({
  selector: 'app-menu-cajero',
  imports: [BotonLateral, CopPipe],
  templateUrl: './menu.html',
  styleUrls: ['../../cajero-comun.css', './menu.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuCajero {
  private readonly router = inject(Router);
  protected readonly cuenta = inject(CuentaService);

  protected readonly retiroRapido = RETIRO_RAPIDO;

  protected readonly servicios: { id: Servicio; texto: string; lado: 'izq' | 'der' }[] = [
    { id: 'retirar', texto: 'Retirar', lado: 'izq' },
    { id: 'ingresar', texto: 'Consignar', lado: 'der' },
    { id: 'movimientos', texto: 'Movimientos', lado: 'izq' },
    { id: 'saldo', texto: 'Saldo', lado: 'der' },
  ];

  protected ir(servicio: Servicio): void {
    this.router.navigate(['/cajero', servicio]);
  }

  /** Salta directo a la confirmación del retiro, como el "Retiro rápido" de Bancolombia */
  protected retirarRapido(): void {
    this.router.navigate(['/cajero/retirar'], { queryParams: { monto: RETIRO_RAPIDO } });
  }
}
