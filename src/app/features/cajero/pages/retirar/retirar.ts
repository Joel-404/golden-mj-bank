import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { Movimiento } from '../../../../core/models/banca.models';
import { CuentaService } from '../../../../core/services/cuenta.service';
import { SesionService } from '../../../../core/services/sesion.service';
import { CopPipe, formatearCop } from '../../../../shared/pipes/cop.pipe';
import { NumericKeypad } from '../../../../shared/ui/numeric-keypad/numeric-keypad';
import { EstadoPin, PinDots } from '../../../../shared/ui/pin-dots/pin-dots';
import { SuccessCheck } from '../../../../shared/ui/success-check/success-check';
import { BotonLateral } from '../../components/boton-lateral/boton-lateral';
import { Dispensador } from '../../components/dispensador/dispensador';
import { PantallaHeader } from '../../components/pantalla-header/pantalla-header';
import { Procesando } from '../../components/procesando/procesando';
import { Recibo } from '../../components/recibo/recibo';
import { CajeroService } from '../../cajero.service';
import {
  MONTOS_RAPIDOS,
  RETIRO_MAXIMO,
  aplanarBilletes,
  desglosarBilletes,
  validarRetiro,
} from '../../utils/billetes';

/**
 * Flujo del retiro, paso a paso:
 *   monto → (otro valor) → confirmar → pin → procesando → dispensando → listo
 */
type Paso = 'monto' | 'otro' | 'confirmar' | 'pin' | 'procesando' | 'dispensando' | 'listo';

@Component({
  selector: 'app-retirar',
  imports: [
    BotonLateral,
    CopPipe,
    Dispensador,
    NumericKeypad,
    PantallaHeader,
    PinDots,
    Procesando,
    Recibo,
    SuccessCheck,
  ],
  templateUrl: './retirar.html',
  styleUrls: ['../../cajero-comun.css', './retirar.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Retirar implements OnInit {
  /** Llega desde "Retiro rápido": /cajero/retirar?monto=100000 */
  readonly montoInicial = input(0, { alias: 'monto', transform: numberAttribute });

  protected readonly cuenta = inject(CuentaService);
  protected readonly sesion = inject(SesionService);
  private readonly cajero = inject(CajeroService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly paso = signal<Paso>('monto');
  protected readonly monto = signal(0);
  /** Lo que se va escribiendo en "Otro valor" */
  protected readonly digitado = signal('');
  protected readonly pin = signal('');
  protected readonly estadoPin = signal<EstadoPin>('normal');
  protected readonly movimiento = signal<Movimiento | null>(null);

  protected readonly montosIzq = MONTOS_RAPIDOS.slice(0, 4);
  protected readonly montosDer = MONTOS_RAPIDOS.slice(4);
  protected readonly maximo = RETIRO_MAXIMO;

  protected readonly montoDigitado = computed(() => Number(this.digitado() || 0));
  protected readonly errorDigitado = computed(() =>
    this.digitado() ? validarRetiro(this.montoDigitado(), this.cuenta.saldo()) : null,
  );
  protected readonly billetes = computed(() => aplanarBilletes(desglosarBilletes(this.monto())));
  protected readonly desglose = computed(() =>
    desglosarBilletes(this.monto())
      .map((g) => `${g.cantidad} × ${formatearCop(g.denominacion)}`)
      .join('  ·  '),
  );

  private readonly cifra = viewChild<ElementRef<HTMLElement>>('cifra');

  protected readonly mensajesProceso = [
    'Verificando tu cuenta…',
    'Autorizando el retiro…',
    'Preparando billetes…',
  ];

  ngOnInit(): void {
    // Si viene de "Retiro rápido", salta directo a confirmar
    const inicial = this.montoInicial();
    if (inicial && !validarRetiro(inicial, this.cuenta.saldo())) this.elegirMonto(inicial);
  }

  // ---------- paso: monto ----------
  protected elegirMonto(valor: number): void {
    this.monto.set(valor);
    this.paso.set('confirmar');
  }

  protected abrirOtroValor(): void {
    this.digitado.set('');
    this.paso.set('otro');
  }

  // ---------- paso: otro valor ----------
  protected agregarDigito(d: string): void {
    if (this.digitado().length >= 7 || (d === '0' && !this.digitado())) return;
    this.digitado.update((v) => v + d);
    // cada dígito nuevo hace un pequeño "pop" dorado
    this.cifra()?.nativeElement.animate(
      [
        { transform: 'scale(0.94)', filter: 'brightness(1.6)' },
        { transform: 'none', filter: 'none' },
      ],
      { duration: 280, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
    );
  }

  protected borrarDigito(): void {
    this.digitado.update((v) => v.slice(0, -1));
  }

  protected confirmarOtroValor(): void {
    if (this.errorDigitado() || !this.digitado()) return;
    this.elegirMonto(this.montoDigitado());
  }

  // ---------- paso: pin ----------
  protected pedirPin(): void {
    this.pin.set('');
    this.estadoPin.set('normal');
    this.paso.set('pin');
  }

  protected digitoPin(d: string): void {
    if (this.estadoPin() !== 'normal' || this.pin().length >= 4) return;
    this.pin.update((p) => p + d);
    if (this.pin().length === 4) this.verificarPin();
  }

  protected borrarPin(): void {
    if (this.estadoPin() === 'normal') this.pin.update((p) => p.slice(0, -1));
  }

  private verificarPin(): void {
    if (this.sesion.validarPin(this.pin())) {
      this.estadoPin.set('exito');
      this.despues(1400, () => this.procesar());
      return;
    }

    this.estadoPin.set('error');
    if (this.sesion.intentosRestantes() <= 0) {
      this.despues(700, () => this.cajero.finalizar('seguridad'));
      return;
    }
    this.despues(650, () => {
      this.pin.set('');
      this.estadoPin.set('normal');
    });
  }

  // ---------- procesar y entregar ----------
  private procesar(): void {
    this.paso.set('procesando');
    this.despues(2700, () => {
      const resultado = this.cuenta.retirar(this.monto());
      if (!resultado.ok) {
        // Caso raro (el saldo cambió en otra pestaña): vuelve al inicio
        this.paso.set('monto');
        return;
      }
      this.movimiento.set(resultado.movimiento);
      this.paso.set('dispensando');
    });
  }

  protected dineroTomado(): void {
    this.paso.set('listo');
  }

  // ---------- navegación ----------
  protected volver(): void {
    const anterior: Partial<Record<Paso, Paso>> = {
      otro: 'monto',
      confirmar: 'monto',
      pin: 'confirmar',
    };
    const destino = anterior[this.paso()];
    if (destino) this.paso.set(destino);
    else this.alMenu();
  }

  protected alMenu(): void {
    this.router.navigate(['/cajero']);
  }

  protected finalizar(): void {
    this.cajero.finalizar('usuario');
  }

  /** setTimeout que se cancela solo si el usuario sale de la pantalla */
  private despues(ms: number, accion: () => void): void {
    const id = setTimeout(accion, ms);
    this.destroyRef.onDestroy(() => clearTimeout(id));
  }
}
