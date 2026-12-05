import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TITULAR_DEMO } from '../../../../core/data/datos-demo';
import { CuentaService } from '../../../../core/services/cuenta.service';
import { CountUpDirective } from '../../../../shared/directives/count-up.directive';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { PantallaHeader } from '../../components/pantalla-header/pantalla-header';
import { Recibo } from '../../components/recibo/recibo';

/**
 * Consulta de saldo: el número "corre" desde cero, se puede ocultar con el ojo
 * (como en Nequi/BBVA) y muestra entradas vs. salidas del mes.
 */
@Component({
  selector: 'app-saldo',
  imports: [CopPipe, CountUpDirective, PantallaHeader, Recibo],
  templateUrl: './saldo.html',
  styleUrls: ['../../cajero-comun.css', './saldo.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Saldo {
  protected readonly cuenta = inject(CuentaService);
  private readonly router = inject(Router);

  protected readonly visible = signal(true);
  protected readonly imprimiendo = signal(false);
  protected readonly numeroCuenta = TITULAR_DEMO.numeroCuenta;
  /** Referencia fija mientras la pantalla está abierta */
  protected readonly referencia = 'GMJ-' + Math.floor(10_000 + Math.random() * 89_999);

  /** Ancho de cada barra (%) relativo al mayor de los dos */
  protected readonly flujo = computed(() => {
    const { entradas, salidas } = this.cuenta.resumenMes();
    const mayor = Math.max(entradas, salidas, 1);
    return {
      entradas,
      salidas,
      anchoEntradas: (entradas / mayor) * 100,
      anchoSalidas: (salidas / mayor) * 100,
    };
  });

  protected alternarVisible(): void {
    this.visible.update((v) => !v);
  }

  protected alMenu(): void {
    this.router.navigate(['/cajero']);
  }
}
