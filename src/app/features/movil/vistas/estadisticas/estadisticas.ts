import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { GASTO_DEMO } from '../../../../core/data/datos-demo';
import { MercadoService } from '../../../../core/services/mercado.service';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';

type Periodo = '30' | '60' | '90' | 'anterior';

const MULTIPLICADOR: Record<Periodo, number> = { '30': 1, '60': 1.8, '90': 2.5, anterior: 12 };
/** DEMO: variación diaria de ejemplo; se reemplaza por el historial real de gastos */
const PATRON_ACTUAL = [0.5, 0.7, 0.55, 0.85, 0.65, 1, 0.78];
const PATRON_ANTERIOR = [0.42, 0.5, 0.68, 0.48, 0.75, 0.6, 0.82];
const ANCHO = 280;
const ALTO = 96;

/** Estadísticas: gráfica de gasto (periodo actual vs anterior) y tasas de cambio */
@Component({
  selector: 'gm-vista-estadisticas',
  imports: [CopPipe, DecimalPipe],
  templateUrl: './estadisticas.html',
  styleUrl: './estadisticas.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaEstadisticas {
  protected readonly mercado = inject(MercadoService);

  protected readonly periodos: { id: Periodo; texto: string }[] = [
    { id: '30', texto: '30d' },
    { id: '60', texto: '60d' },
    { id: '90', texto: '90d' },
    { id: 'anterior', texto: 'Año' },
  ];
  protected readonly periodo = signal<Periodo>('30');

  protected readonly gastoActual = computed(() =>
    Math.round(GASTO_DEMO.actual * MULTIPLICADOR[this.periodo()]),
  );
  protected readonly gastoAnterior = computed(() =>
    Math.round(GASTO_DEMO.anterior * MULTIPLICADOR[this.periodo()]),
  );

  private readonly serieActual = computed(() => this.serie(this.gastoActual(), PATRON_ACTUAL));
  private readonly serieAnterior = computed(() =>
    this.serie(this.gastoAnterior(), PATRON_ANTERIOR),
  );

  protected readonly puntosActual = computed(() => this.puntos(this.serieActual()));
  protected readonly puntosAnterior = computed(() => this.puntos(this.serieAnterior()));
  /** Área bajo la línea actual (relleno degradado) */
  protected readonly areaActual = computed(
    () => `0,${ALTO + 6} ${this.puntosActual()} ${ANCHO},${ALTO + 6}`,
  );

  private readonly lineaActual = viewChild<ElementRef<SVGPolylineElement>>('lineaActual');

  constructor() {
    void this.mercado.cargar();

    // al abrir y al cambiar de periodo, la línea se "dibuja" de izquierda a derecha
    effect(() => {
      this.periodo();
      const linea = this.lineaActual()?.nativeElement;
      if (!linea || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      linea.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: 1100,
        delay: 150,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        fill: 'backwards',
      });
    });
  }

  private serie(total: number, patron: number[]): number[] {
    const promedio = total / patron.length;
    return patron.map((factor) => Math.round(promedio * factor));
  }

  private puntos(serie: number[]): string {
    const maximo = Math.max(...this.serieActual(), ...this.serieAnterior(), 1);
    const paso = ANCHO / (serie.length - 1);
    return serie
      .map(
        (valor, i) => `${(i * paso).toFixed(1)},${(ALTO - (valor / maximo) * ALTO + 6).toFixed(1)}`,
      )
      .join(' ');
  }
}
