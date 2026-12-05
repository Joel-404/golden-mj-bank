import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { CanalMovimiento, Movimiento, TipoMovimiento } from '../../../../core/models/banca.models';
import { CuentaService } from '../../../../core/services/cuenta.service';
import { CountUpDirective } from '../../../../shared/directives/count-up.directive';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { PantallaHeader } from '../../components/pantalla-header/pantalla-header';

type Filtro = 'todos' | TipoMovimiento;

interface GrupoDia {
  dia: string;
  movimientos: Movimiento[];
}

const NOMBRE_CANAL: Record<CanalMovimiento, string> = {
  cajero: 'Cajero automático',
  app: 'App Golden MJ',
  transferencia: 'Transferencia',
  compra: 'Compra con tarjeta',
  ahorro: 'Bolsillo de ahorros',
};

/**
 * Historial de movimientos estilo PayPal: filtros con indicador deslizante,
 * agrupado por día y cada movimiento se despliega para ver el detalle.
 */
@Component({
  selector: 'app-movimientos',
  imports: [CopPipe, CountUpDirective, DatePipe, PantallaHeader],
  templateUrl: './movimientos.html',
  styleUrls: ['../../cajero-comun.css', './movimientos.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Movimientos {
  protected readonly cuenta = inject(CuentaService);
  private readonly router = inject(Router);

  protected readonly filtros: { id: Filtro; texto: string }[] = [
    { id: 'todos', texto: 'Todos' },
    { id: 'entrada', texto: 'Entradas' },
    { id: 'salida', texto: 'Salidas' },
  ];
  protected readonly filtro = signal<Filtro>('todos');
  protected readonly abierto = signal<string | null>(null);
  protected readonly nombreCanal = NOMBRE_CANAL;

  protected readonly indiceFiltro = computed(() =>
    this.filtros.findIndex((f) => f.id === this.filtro()),
  );

  protected readonly grupos = computed<GrupoDia[]>(() => {
    const lista = this.cuenta
      .movimientos()
      .filter((m) => this.filtro() === 'todos' || m.tipo === this.filtro())
      .slice(0, 20);

    const porDia = new Map<string, Movimiento[]>();
    for (const m of lista) {
      const dia = this.nombreDia(m.fecha);
      porDia.set(dia, [...(porDia.get(dia) ?? []), m]);
    }
    return [...porDia].map(([dia, movimientos]) => ({ dia, movimientos }));
  });

  protected alternar(id: string): void {
    this.abierto.update((actual) => (actual === id ? null : id));
  }

  protected alMenu(): void {
    this.router.navigate(['/cajero']);
  }

  private nombreDia(iso: string): string {
    const fecha = new Date(iso);
    const hoy = new Date();
    const ayer = new Date();
    ayer.setDate(hoy.getDate() - 1);
    if (fecha.toDateString() === hoy.toDateString()) return 'Hoy';
    if (fecha.toDateString() === ayer.toDateString()) return 'Ayer';
    return fecha.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
  }
}
