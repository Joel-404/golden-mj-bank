import { Injectable, signal } from '@angular/core';
import { Moneda } from '../models/banca.models';
import { MONEDAS_REFERENCIA } from '../data/datos-demo';

/** Tasas de cambio con base USD (open.er-api.com). Si falla, quedan las de referencia. */
@Injectable({ providedIn: 'root' })
export class MercadoService {
  readonly monedas = signal<Moneda[]>(MONEDAS_REFERENCIA);
  readonly estado = signal('Datos de referencia');

  async cargar(): Promise<void> {
    try {
      const respuesta = await fetch('https://open.er-api.com/v6/latest/USD');
      const datos = await respuesta.json();
      if (datos?.result !== 'success') return;
      this.monedas.set([
        { codigo: 'COP', nombre: 'Peso colombiano', valor: datos.rates.COP },
        { codigo: 'USD', nombre: 'Dólar estadounidense', valor: 1 },
        { codigo: 'EUR', nombre: 'Euro', valor: datos.rates.EUR },
        { codigo: 'CAD', nombre: 'Dólar canadiense', valor: datos.rates.CAD },
      ]);
      this.estado.set('Actualizado en tiempo real');
    } catch {
      this.estado.set('Sin conexión: datos de referencia');
    }
  }
}
