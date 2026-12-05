/**
 * Modelos del dominio bancario. Antes estaban declarados dentro de
 * dashboard-movil.ts; aquí los comparten el cajero y la app móvil.
 */

export type TipoMovimiento = 'entrada' | 'salida';

/** Por dónde se hizo la operación: sirve para el ícono y el detalle */
export type CanalMovimiento = 'cajero' | 'app' | 'transferencia' | 'compra' | 'ahorro';

export interface Movimiento {
  id: string;
  tipo: TipoMovimiento;
  titulo: string;
  /** Fecha en formato ISO; el texto "Hoy, 10:24 a. m." lo genera el pipe fechaRelativa */
  fecha: string;
  monto: number;
  canal: CanalMovimiento;
  referencia: string;
}

export type EstadoRango = 'completado' | 'actual' | 'bloqueado';

export interface Rango {
  nombre: string;
  estado: EstadoRango;
  mensaje: string;
  color: string;
}

export interface Tarjeta {
  id: string;
  tipo: 'mastercard' | 'golden';
  ultimosDigitos: string;
  nombreTarjeta: string;
  colorFondo: string;
  titular: string;
  numeroCompleto: string;
  fechaCaducidad: string;
  cvc: string;
}

export interface Amigo {
  nombre: string;
  iniciales: string;
  ultimosDigitosId: string;
  colorFondo: string;
  rango: string;
}

export type FrecuenciaAporte = 'diaria' | 'quincenal' | 'mensual';

export interface MetaAhorro {
  id: string;
  titulo: string;
  objetivo: number;
  ahorrado: number;
  fechaInicio?: string;
  fechaFin?: string;
  frecuenciaAporte?: FrecuenciaAporte;
}

export interface Moneda {
  codigo: string;
  nombre: string;
  valor: number;
}

/** Resultado de cualquier operación de dinero: o sale bien con su movimiento, o trae el error */
export type ResultadoOperacion =
  { ok: true; movimiento: Movimiento } | { ok: false; error: string };
