import { Injectable, effect, inject, signal } from '@angular/core';
import { METAS_DEMO } from '../../../core/data/datos-demo';
import { FrecuenciaAporte, MetaAhorro } from '../../../core/models/banca.models';
import { AlmacenamientoService } from '../../../core/services/almacenamiento.service';
import { formatearCop } from '../../../shared/pipes/cop.pipe';

const CLAVE = 'gmj.metas.v1';
const DIAS_POR_FRECUENCIA: Record<FrecuenciaAporte, number> = {
  diaria: 1,
  quincenal: 15,
  mensual: 30,
};
const NOMBRE_FRECUENCIA: Record<FrecuenciaAporte, string> = {
  diaria: 'diario',
  quincenal: 'quincenal',
  mensual: 'mensual',
};

/**
 * Metas de ahorro: lista, crear/editar/eliminar y los cálculos de cuánto
 * aportar. Lo usan la página de Ahorros y la vista de Metas.
 */
@Injectable({ providedIn: 'root' })
export class MetasStore {
  private readonly almacenamiento = inject(AlmacenamientoService);
  readonly metas = signal<MetaAhorro[]>(
    this.almacenamiento.leer<MetaAhorro[]>(CLAVE) ?? METAS_DEMO,
  );

  constructor() {
    effect(() => this.almacenamiento.guardar(CLAVE, this.metas()));
  }

  guardar(meta: Omit<MetaAhorro, 'id' | 'ahorrado'> & { id?: string }): void {
    const existente = this.metas().find((m) => m.id === meta.id);
    const completa: MetaAhorro = {
      ...meta,
      id: existente?.id ?? `meta-${Date.now()}`,
      ahorrado: existente?.ahorrado ?? 0,
    };
    this.metas.update((lista) =>
      existente ? lista.map((m) => (m.id === completa.id ? completa : m)) : [...lista, completa],
    );
  }

  eliminar(id: string): void {
    this.metas.update((lista) => lista.filter((m) => m.id !== id));
  }

  progreso(meta: MetaAhorro): number {
    return Math.min(100, Math.round((meta.ahorrado / meta.objetivo) * 100));
  }

  nombreFrecuencia(meta: MetaAhorro): string {
    return NOMBRE_FRECUENCIA[meta.frecuenciaAporte ?? 'mensual'];
  }

  /** Cuánto hay que aportar en cada periodo para llegar a la fecha final (null si no tiene fecha) */
  aporteSugerido(meta: MetaAhorro): string | null {
    if (!meta.fechaFin) return null;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const limite = new Date(`${meta.fechaFin}T00:00:00`);
    const dias = Math.max(1, Math.ceil((limite.getTime() - hoy.getTime()) / 86_400_000));
    const aportes = Math.max(
      1,
      Math.ceil(dias / DIAS_POR_FRECUENCIA[meta.frecuenciaAporte ?? 'mensual']),
    );
    return formatearCop(Math.ceil(Math.max(0, meta.objetivo - meta.ahorrado) / aportes));
  }
}
