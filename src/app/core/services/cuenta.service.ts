import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  CanalMovimiento,
  Movimiento,
  ResultadoOperacion,
  TipoMovimiento,
} from '../models/banca.models';
import {
  MOVIMIENTOS_DEMO,
  SALDO_AHORROS_INICIAL_DEMO,
  SALDO_INICIAL_DEMO,
} from '../data/datos-demo';
import { AlmacenamientoService } from './almacenamiento.service';

interface EstadoCuenta {
  saldo: number;
  saldoAhorros: number;
  movimientos: Movimiento[];
}

const CLAVE_ALMACENAMIENTO = 'gmj.cuenta.v1';

/**
 * Única fuente de verdad del dinero del usuario.
 * El cajero y la app móvil leen y modifican el saldo desde aquí, así que un
 * retiro hecho en el cajero se ve de inmediato en el dashboard del celular.
 *
 * Cuando se conecte Supabase, solo cambia este servicio: los componentes no.
 */
@Injectable({ providedIn: 'root' })
export class CuentaService {
  private readonly almacenamiento = inject(AlmacenamientoService);

  private readonly estado = signal<EstadoCuenta>(
    this.almacenamiento.leer<EstadoCuenta>(CLAVE_ALMACENAMIENTO) ?? {
      saldo: SALDO_INICIAL_DEMO,
      saldoAhorros: SALDO_AHORROS_INICIAL_DEMO,
      movimientos: MOVIMIENTOS_DEMO,
    },
  );

  readonly saldo = computed(() => this.estado().saldo);
  readonly saldoAhorros = computed(() => this.estado().saldoAhorros);
  readonly saldoTotal = computed(() => this.saldo() + this.saldoAhorros());

  /** Movimientos ordenados del más reciente al más antiguo */
  readonly movimientos = computed(() =>
    [...this.estado().movimientos].sort((a, b) => b.fecha.localeCompare(a.fecha)),
  );

  /** Totales del mes en curso, para las gráficas */
  readonly resumenMes = computed(() => {
    const ahora = new Date();
    const delMes = this.movimientos().filter((m) => {
      const fecha = new Date(m.fecha);
      return fecha.getMonth() === ahora.getMonth() && fecha.getFullYear() === ahora.getFullYear();
    });
    const sumar = (tipo: TipoMovimiento) =>
      delMes.filter((m) => m.tipo === tipo).reduce((total, m) => total + m.monto, 0);
    return { entradas: sumar('entrada'), salidas: sumar('salida') };
  });

  constructor() {
    // Persiste cada cambio para que la demo sobreviva a una recarga de página
    effect(() => this.almacenamiento.guardar(CLAVE_ALMACENAMIENTO, this.estado()));
  }

  retirar(
    monto: number,
    titulo = 'Retiro en cajero',
    canal: CanalMovimiento = 'cajero',
  ): ResultadoOperacion {
    if (monto <= 0) return { ok: false, error: 'El monto debe ser mayor a cero.' };
    if (monto > this.saldo())
      return { ok: false, error: 'Saldo insuficiente para esta operación.' };
    return this.registrar('salida', monto, titulo, canal, (e) => ({
      ...e,
      saldo: e.saldo - monto,
    }));
  }

  depositar(
    monto: number,
    titulo = 'Consignación en cajero',
    canal: CanalMovimiento = 'cajero',
  ): ResultadoOperacion {
    if (monto <= 0) return { ok: false, error: 'El monto debe ser mayor a cero.' };
    return this.registrar('entrada', monto, titulo, canal, (e) => ({
      ...e,
      saldo: e.saldo + monto,
    }));
  }

  moverAAhorros(monto: number): ResultadoOperacion {
    if (monto <= 0 || monto > this.saldo()) return { ok: false, error: 'Saldo insuficiente.' };
    return this.registrar('salida', monto, 'Abono a ahorros', 'ahorro', (e) => ({
      ...e,
      saldo: e.saldo - monto,
      saldoAhorros: e.saldoAhorros + monto,
    }));
  }

  retirarDeAhorros(monto: number): ResultadoOperacion {
    if (monto <= 0 || monto > this.saldoAhorros())
      return { ok: false, error: 'No tienes ese monto en ahorros.' };
    return this.registrar('entrada', monto, 'Retiro de ahorros', 'ahorro', (e) => ({
      ...e,
      saldo: e.saldo + monto,
      saldoAhorros: e.saldoAhorros - monto,
    }));
  }

  /** Vuelve a los datos de ejemplo (útil durante el desarrollo) */
  reiniciarDemo(): void {
    this.estado.set({
      saldo: SALDO_INICIAL_DEMO,
      saldoAhorros: SALDO_AHORROS_INICIAL_DEMO,
      movimientos: MOVIMIENTOS_DEMO,
    });
  }

  private registrar(
    tipo: TipoMovimiento,
    monto: number,
    titulo: string,
    canal: CanalMovimiento,
    aplicar: (estado: EstadoCuenta) => EstadoCuenta,
  ): ResultadoOperacion {
    const movimiento: Movimiento = {
      // crypto.randomUUID no existe fuera de HTTPS/localhost (p. ej. probando desde el celular por la red local)
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      tipo,
      titulo,
      fecha: new Date().toISOString(),
      monto,
      canal,
      referencia: 'GMJ-' + Math.floor(10_000 + Math.random() * 89_999),
    };
    this.estado.update((e) => ({ ...aplicar(e), movimientos: [movimiento, ...e.movimientos] }));
    return { ok: true, movimiento };
  }
}
