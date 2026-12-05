import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface NodoEnvio {
  titulo: string;
  detalle: string;
  /** Para contactos: iniciales y color del avatar */
  iniciales?: string;
  fondo?: string;
  /** Para cuentas propias */
  icono?: 'principal' | 'ahorros';
}

/**
 * Muestra de dónde sale y a dónde llega el dinero: dos avatares unidos por
 * un camino dorado. Con [enviando]="true" unas monedas viajan en arco.
 */
@Component({
  selector: 'gm-envio-ruta',
  templateUrl: './envio-ruta.html',
  styleUrl: './envio-ruta.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.enviando]': 'enviando()' },
})
export class EnvioRuta {
  readonly origen = input.required<NodoEnvio>();
  readonly destino = input.required<NodoEnvio>();
  readonly enviando = input(false);

  protected readonly monedas = [0, 1, 2, 3, 4];
}
