import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

interface Onda {
  d: string;
  stroke: 'gA' | 'gB' | string;
  ancho: number;
  opacidad: number;
  filtro: 'soft' | 'strong';
}

interface Destello {
  r: number;
  color: string;
  dur: string;
  begin: string;
  camino: string;
  filtro: 'soft' | 'strong';
}

/* Las mismas ondas que antes estaban copiadas en 5 plantillas distintas */
const HORIZONTAL: {
  viewBox: string;
  blur: [number, number];
  x2: string;
  ondas: Onda[];
  destellos: Destello[];
} = {
  viewBox: '0 0 1600 900',
  blur: [2.2, 5],
  x2: '100%',
  ondas: [
    {
      d: 'M -100,760 C 250,640 420,560 560,470 C 700,380 780,300 1000,150 C 1150,50 1300,-40 1700,-140',
      stroke: 'gA',
      ancho: 1.3,
      opacidad: 0.55,
      filtro: 'soft',
    },
    {
      d: 'M -100,830 C 260,700 440,610 590,510 C 740,410 820,330 1040,180 C 1190,80 1340,-10 1700,-100',
      stroke: 'gB',
      ancho: 1.6,
      opacidad: 0.6,
      filtro: 'soft',
    },
    {
      d: 'M -100,900 C 270,760 460,660 610,555 C 770,445 850,360 1080,205 C 1230,105 1370,20 1700,-60',
      stroke: '#f4d98b',
      ancho: 0.9,
      opacidad: 0.5,
      filtro: 'strong',
    },
    {
      d: 'M -100,960 C 300,820 500,710 640,600 C 800,480 890,400 1120,235 C 1270,135 1400,55 1700,-20',
      stroke: '#d4af37',
      ancho: 1.1,
      opacidad: 0.4,
      filtro: 'soft',
    },
    {
      d: 'M 700,900 C 850,760 950,650 1080,520 C 1220,390 1300,300 1450,140 C 1550,35 1620,-30 1750,-140',
      stroke: '#8a6a1f',
      ancho: 1,
      opacidad: 0.32,
      filtro: 'soft',
    },
    {
      d: 'M 780,900 C 920,780 1010,680 1140,560 C 1270,440 1350,350 1500,200 C 1600,95 1660,30 1780,-70',
      stroke: '#fff6da',
      ancho: 0.7,
      opacidad: 0.35,
      filtro: 'strong',
    },
  ],
  destellos: [
    {
      r: 2.4,
      color: '#fff6da',
      dur: '9s',
      begin: '0s',
      filtro: 'strong',
      camino:
        'M -100,830 C 260,700 440,610 590,510 C 740,410 820,330 1040,180 C 1190,80 1340,-10 1700,-100',
    },
    {
      r: 1.8,
      color: '#f4d98b',
      dur: '13s',
      begin: '2s',
      filtro: 'soft',
      camino:
        'M -100,960 C 300,820 500,710 640,600 C 800,480 890,400 1120,235 C 1270,135 1400,55 1700,-20',
    },
    {
      r: 2,
      color: '#f4d98b',
      dur: '11s',
      begin: '5s',
      filtro: 'soft',
      camino:
        'M 780,900 C 920,780 1010,680 1140,560 C 1270,440 1350,350 1500,200 C 1600,95 1660,30 1780,-70',
    },
  ],
};

const VERTICAL: typeof HORIZONTAL = {
  viewBox: '0 0 900 1600',
  blur: [2, 4.5],
  x2: '60%',
  ondas: [
    {
      d: 'M -80,1400 C 150,1180 260,980 340,780 C 420,580 470,420 620,220 C 720,90 800,10 950,-140',
      stroke: 'gA',
      ancho: 1.2,
      opacidad: 0.5,
      filtro: 'soft',
    },
    {
      d: 'M -60,1500 C 180,1260 300,1050 380,840 C 460,630 510,460 660,250 C 760,110 840,20 980,-120',
      stroke: 'gB',
      ancho: 1.4,
      opacidad: 0.55,
      filtro: 'soft',
    },
    {
      d: 'M -40,1600 C 220,1340 340,1120 420,900 C 500,680 550,500 700,280 C 800,140 880,40 1000,-100',
      stroke: '#f4d98b',
      ancho: 0.8,
      opacidad: 0.42,
      filtro: 'strong',
    },
    {
      d: 'M 300,1600 C 460,1360 540,1180 620,960 C 700,740 740,560 860,340 C 940,190 1000,90 1080,-40',
      stroke: '#8a6a1f',
      ancho: 1,
      opacidad: 0.28,
      filtro: 'soft',
    },
  ],
  destellos: [
    {
      r: 2.1,
      color: '#fff6da',
      dur: '10s',
      begin: '0s',
      filtro: 'strong',
      camino:
        'M -60,1500 C 180,1260 300,1050 380,840 C 460,630 510,460 660,250 C 760,110 840,20 980,-120',
    },
    {
      r: 1.7,
      color: '#f4d98b',
      dur: '14s',
      begin: '3s',
      filtro: 'soft',
      camino:
        'M -40,1600 C 220,1340 340,1120 420,900 C 500,680 550,500 700,280 C 800,140 880,40 1000,-100',
    },
  ],
};

let contadorInstancias = 0;

/**
 * Fondo de ondas doradas con destellos. Cada instancia genera IDs únicos para
 * sus filtros y degradados: antes, al haber dos SVG con id="softGlow" en la
 * misma página, el navegador mezclaba los filtros.
 */
@Component({
  selector: 'gm-gold-waves',
  templateUrl: './gold-waves.html',
  styleUrl: './gold-waves.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class GoldWaves {
  readonly orientacion = input<'horizontal' | 'vertical'>('vertical');

  protected readonly id = `gw${++contadorInstancias}`;
  protected readonly config = computed(() =>
    this.orientacion() === 'horizontal' ? HORIZONTAL : VERTICAL,
  );

  protected url(nombre: string): string {
    return nombre.startsWith('#') ? nombre : `url(#${this.id}-${nombre})`;
  }
}
