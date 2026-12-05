import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { Movimiento } from '../../../../core/models/banca.models';
import { CuentaService } from '../../../../core/services/cuenta.service';
import { CountUpDirective } from '../../../../shared/directives/count-up.directive';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { SuccessCheck } from '../../../../shared/ui/success-check/success-check';
import { PantallaHeader } from '../../components/pantalla-header/pantalla-header';
import { Procesando } from '../../components/procesando/procesando';
import { Recibo } from '../../components/recibo/recibo';
import { CajeroService } from '../../cajero.service';
import {
  BILLETES_DEPOSITO_MAXIMO,
  DENOMINACIONES,
  DEPOSITO_MAXIMO,
  Denominacion,
  agruparBilletes,
} from '../../utils/billetes';

/** insertar → contando → confirmar → procesando → listo */
type Paso = 'insertar' | 'contando' | 'confirmar' | 'procesando' | 'listo';

interface Vuelo {
  id: number;
  denominacion: Denominacion;
}

/**
 * Consignación en efectivo: el usuario "mete" billetes en la ranura,
 * el cajero los cuenta y pide confirmar (como los depositarios reales).
 */
@Component({
  selector: 'app-ingresar',
  imports: [CopPipe, CountUpDirective, PantallaHeader, Procesando, Recibo, SuccessCheck],
  templateUrl: './ingresar.html',
  styleUrls: ['../../cajero-comun.css', './ingresar.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Ingresar {
  protected readonly cuenta = inject(CuentaService);
  private readonly cajero = inject(CajeroService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly paso = signal<Paso>('insertar');
  protected readonly insertados = signal<Denominacion[]>([]);
  protected readonly vuelos = signal<Vuelo[]>([]);
  protected readonly movimiento = signal<Movimiento | null>(null);
  protected readonly aviso = signal('');

  protected readonly denominaciones = DENOMINACIONES;
  protected readonly total = computed(() => this.insertados().reduce((s, b) => s + b, 0));
  protected readonly grupos = computed(() => agruparBilletes(this.insertados()));
  protected readonly mensajesProceso = [
    'Validando billetes…',
    'Registrando consignación…',
    'Actualizando tu saldo…',
  ];

  private siguienteId = 0;

  protected insertar(denominacion: Denominacion): void {
    if (this.insertados().length >= BILLETES_DEPOSITO_MAXIMO) {
      this.avisar(`Máximo ${BILLETES_DEPOSITO_MAXIMO} billetes por consignación`);
      return;
    }
    if (this.total() + denominacion > DEPOSITO_MAXIMO) {
      this.avisar('Superas el máximo de $5.000.000 por consignación');
      return;
    }
    this.insertados.update((lista) => [...lista, denominacion]);

    // billete que "vuela" hacia la ranura; se borra cuando termina su animación
    const vuelo = { id: this.siguienteId++, denominacion };
    this.vuelos.update((v) => [...v, vuelo]);
    this.despues(750, () => this.vuelos.update((v) => v.filter((x) => x.id !== vuelo.id)));
  }

  protected deshacer(): void {
    this.insertados.update((lista) => lista.slice(0, -1));
  }

  protected contar(): void {
    this.paso.set('contando');
    this.despues(2300, () => this.paso.set('confirmar'));
  }

  protected confirmar(): void {
    this.paso.set('procesando');
    this.despues(2700, () => {
      const resultado = this.cuenta.depositar(this.total());
      if (resultado.ok) {
        this.movimiento.set(resultado.movimiento);
        this.paso.set('listo');
      }
    });
  }

  /** "Devolver billetes": cancela y vuelve al menú */
  protected alMenu(): void {
    this.router.navigate(['/cajero']);
  }

  protected finalizar(): void {
    this.cajero.finalizar('usuario');
  }

  private avisar(texto: string): void {
    this.aviso.set(texto);
    this.despues(2200, () => this.aviso.set(''));
  }

  private despues(ms: number, accion: () => void): void {
    const id = setTimeout(accion, ms);
    this.destroyRef.onDestroy(() => clearTimeout(id));
  }
}
