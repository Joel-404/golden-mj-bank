import { Pipe, PipeTransform } from '@angular/core';
import { TipoMovimiento } from '../../core/models/banca.models';

const formateador = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

/** Formatea un número como pesos colombianos: 600000 → "$600.000" */
export function formatearCop(valor: number): string {
  return '$' + formateador.format(Math.round(valor));
}

/**
 * Uso: {{ saldo | cop }}  →  $600.000
 *      {{ mov.monto | cop: mov.tipo }}  →  + $200.000 / - $45.000
 */
@Pipe({ name: 'cop' })
export class CopPipe implements PipeTransform {
  transform(valor: number | null | undefined, tipo?: TipoMovimiento): string {
    const texto = formatearCop(valor ?? 0);
    if (tipo === 'entrada') return '+ ' + texto;
    if (tipo === 'salida') return '- ' + texto;
    return texto;
  }
}
