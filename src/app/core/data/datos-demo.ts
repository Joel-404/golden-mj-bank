import { Amigo, MetaAhorro, Moneda, Movimiento, Rango, Tarjeta } from '../models/banca.models';

/*
 * DATOS DE DEMOSTRACIÓN
 * Todo lo de este archivo es de ejemplo y se reemplaza por consultas reales
 * (Supabase o la API de golden-DB). Tenerlo en un solo lugar evita buscar
 * placeholders regados por los componentes.
 */

export const TITULAR_DEMO = {
  nombre: 'Mary J. Golden',
  tipoCuenta: 'Cuenta personal',
  rango: 'Plata',
  numeroCuenta: '•••• 7781',
};

export const SALDO_INICIAL_DEMO = 600_000;
export const SALDO_AHORROS_INICIAL_DEMO = 0;

const haceHoras = (horas: number): string => new Date(Date.now() - horas * 3_600_000).toISOString();

export const MOVIMIENTOS_DEMO: Movimiento[] = [
  {
    id: 'm1',
    tipo: 'entrada',
    titulo: 'Recarga de saldo',
    fecha: haceHoras(2),
    monto: 200_000,
    canal: 'app',
    referencia: 'GMJ-48213',
  },
  {
    id: 'm2',
    tipo: 'salida',
    titulo: 'Envío a J. Pérez',
    fecha: haceHoras(5),
    monto: 45_000,
    canal: 'transferencia',
    referencia: 'GMJ-48190',
  },
  {
    id: 'm3',
    tipo: 'salida',
    titulo: 'Compra Shopify',
    fecha: haceHoras(27),
    monto: 89_900,
    canal: 'compra',
    referencia: 'GMJ-47702',
  },
  {
    id: 'm4',
    tipo: 'entrada',
    titulo: 'Reembolso',
    fecha: haceHoras(33),
    monto: 12_000,
    canal: 'app',
    referencia: 'GMJ-47655',
  },
  {
    id: 'm5',
    tipo: 'salida',
    titulo: 'Retiro en cajero',
    fecha: haceHoras(74),
    monto: 100_000,
    canal: 'cajero',
    referencia: 'GMJ-46021',
  },
  {
    id: 'm6',
    tipo: 'entrada',
    titulo: 'Consignación en cajero',
    fecha: haceHoras(120),
    monto: 350_000,
    canal: 'cajero',
    referencia: 'GMJ-45310',
  },
];

export const RANGOS_DEMO: Rango[] = [
  { nombre: 'Hierro', estado: 'completado', mensaje: 'El inicio de tu imperio.', color: '#a19d94' },
  {
    nombre: 'Bronce',
    estado: 'completado',
    mensaje: 'Has forjado disciplina. Excelente trabajo.',
    color: '#cd7f32',
  },
  {
    nombre: 'Plata',
    estado: 'actual',
    mensaje: 'Casi todo en tus manos, vamos por más.',
    color: '#e5e4e2',
  },
  {
    nombre: 'Golden Boy',
    estado: 'bloqueado',
    mensaje: 'Ya lo tienes todo, ¡Disfrútalo!.',
    color: '#d4af37',
  },
];

export const TARJETAS_DEMO: Tarjeta[] = [
  {
    id: '1',
    tipo: 'golden',
    ultimosDigitos: '4098',
    nombreTarjeta: 'marry',
    colorFondo: 'linear-gradient(135deg, #d4af37, #8a6a1f)',
    titular: 'MARY J GOLDEN',
    numeroCompleto: '4532 1187 3345 4098',
    fechaCaducidad: '08/29',
    cvc: '345',
  },
  {
    id: '2',
    tipo: 'golden',
    ultimosDigitos: '8210',
    nombreTarjeta: 'popins',
    colorFondo: 'linear-gradient(135deg, #1f1f1f, #0a0a0a)',
    titular: 'MARY J GOLDEN',
    numeroCompleto: '5412 7534 9081 8210',
    fechaCaducidad: '02/28',
    cvc: '712',
  },
];

export const AMIGOS_DEMO: Amigo[] = [
  {
    nombre: 'Golden Boy',
    iniciales: 'GB',
    ultimosDigitosId: '1',
    colorFondo: 'linear-gradient(135deg, #d4af37, #8a6a1f)',
    rango: 'Golden Boy',
  },
  {
    nombre: 'Bad Bunny',
    iniciales: 'BB',
    ultimosDigitosId: '2',
    colorFondo: 'linear-gradient(135deg, #1f1f1f, #0a0a0a)',
    rango: 'Plata',
  },
  {
    nombre: 'La Rosalia',
    iniciales: 'LR',
    ultimosDigitosId: '3',
    colorFondo: 'linear-gradient(135deg, #e5e4e2, #a19d94)',
    rango: 'Plata',
  },
  {
    nombre: 'Bryant Myers',
    iniciales: 'BM',
    ultimosDigitosId: '4',
    colorFondo: 'linear-gradient(135deg, #cd7f32, #a19d94)',
    rango: 'Bronce',
  },
  {
    nombre: 'Nathaly Gisela',
    iniciales: 'NG',
    ultimosDigitosId: '5',
    colorFondo: 'linear-gradient(135deg, #e5e4e2, #a19d94)',
    rango: 'Bronce',
  },
];

export const METAS_DEMO: MetaAhorro[] = [
  { id: 'viaje-cartagena', titulo: 'Viaje a Cartagena', objetivo: 500_000, ahorrado: 180_000 },
];

export const MONEDAS_REFERENCIA: Moneda[] = [
  { codigo: 'COP', nombre: 'Peso colombiano', valor: 4100 },
  { codigo: 'USD', nombre: 'Dólar estadounidense', valor: 1 },
  { codigo: 'EUR', nombre: 'Euro', valor: 0.92 },
  { codigo: 'CAD', nombre: 'Dólar canadiense', valor: 1.36 },
];

/** Gasto mensual de referencia para la vista de Estadísticas */
export const GASTO_DEMO = { actual: 385_000, anterior: 312_000 };
