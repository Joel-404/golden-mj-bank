/**
 * Reglas del cajero: denominaciones, límites y cómo se arma el fajo de billetes.
 * Son funciones puras (sin Angular), por eso tienen pruebas unitarias propias.
 */

/** Billetes que maneja el cajero, de mayor a menor */
export const DENOMINACIONES = [100_000, 50_000, 20_000, 10_000] as const;
export type Denominacion = (typeof DENOMINACIONES)[number];

export const MULTIPLO_RETIRO = 10_000;
export const RETIRO_MAXIMO = 2_000_000;
export const DEPOSITO_MAXIMO = 5_000_000;
export const BILLETES_DEPOSITO_MAXIMO = 40;

/** Montos de retiro rápido, como los botones laterales de un cajero real */
export const MONTOS_RAPIDOS = [20_000, 50_000, 100_000, 200_000, 300_000, 500_000, 1_000_000];

export interface GrupoBilletes {
  denominacion: Denominacion;
  cantidad: number;
}

/**
 * Valida un monto de retiro. Devuelve el mensaje de error o null si es válido.
 */
export function validarRetiro(monto: number, saldo: number): string | null {
  if (!monto) return 'Ingresa un valor.';
  if (monto % MULTIPLO_RETIRO !== 0) return 'El valor debe ser múltiplo de $10.000.';
  if (monto > RETIRO_MAXIMO) return 'El máximo por retiro es $2.000.000.';
  if (monto > saldo) return 'Saldo insuficiente.';
  return null;
}

/**
 * Arma el fajo con la menor cantidad de billetes posible (algoritmo voraz).
 * Ej: 380.000 → 3×100.000 + 1×50.000 + 1×20.000 + 1×10.000
 */
export function desglosarBilletes(monto: number): GrupoBilletes[] {
  let restante = monto;
  const grupos: GrupoBilletes[] = [];
  for (const denominacion of DENOMINACIONES) {
    const cantidad = Math.floor(restante / denominacion);
    if (cantidad > 0) {
      grupos.push({ denominacion, cantidad });
      restante -= cantidad * denominacion;
    }
  }
  return grupos;
}

/** Convierte los grupos en una lista plana (un elemento por billete) para animarlos uno a uno */
export function aplanarBilletes(grupos: GrupoBilletes[]): Denominacion[] {
  return grupos.flatMap((g) => Array.from({ length: g.cantidad }, () => g.denominacion));
}

/** Agrupa una lista de billetes sueltos (los que se insertan al consignar) */
export function agruparBilletes(billetes: Denominacion[]): GrupoBilletes[] {
  return DENOMINACIONES.map((denominacion) => ({
    denominacion,
    cantidad: billetes.filter((b) => b === denominacion).length,
  })).filter((g) => g.cantidad > 0);
}
