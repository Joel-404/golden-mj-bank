import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Amigo, Movimiento } from '../../../../core/models/banca.models';
import { CuentaService } from '../../../../core/services/cuenta.service';
import { PerfilService } from '../../../../core/services/perfil.service';
import { PresionDirective } from '../../../../shared/directives/presion.directive';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { FechaRelativaPipe } from '../../../../shared/pipes/fecha-relativa.pipe';
import { DeslizarConfirmar } from '../../../../shared/ui/deslizar-confirmar/deslizar-confirmar';
import { NumericKeypad } from '../../../../shared/ui/numeric-keypad/numeric-keypad';
import { SuccessCheck } from '../../../../shared/ui/success-check/success-check';
import { MovilUiService } from '../../services/movil-ui.service';
import { EnvioRuta, NodoEnvio } from '../envio-ruta/envio-ruta';

type Paso = 'destinatario' | 'monto' | 'confirmar' | 'enviando' | 'listo';

const MONTOS_RAPIDOS = [10_000, 50_000, 100_000];
const NOTAS = ['Comida', 'Arriendo', 'Regalo', 'Deuda'];
const DURACION_ENVIO_MS = 1900;

/**
 * Flujo completo para mover dinero, igual para los tres casos:
 *   - enviar a un amigo
 *   - enviar a mis cuentas (principal → ahorros)
 *   - traer desde mis cuentas (ahorros → principal)
 *
 * destinatario → monto → confirmar (deslizar) → enviando → listo
 */
@Component({
  selector: 'gm-envio-flujo',
  imports: [
    CopPipe,
    FechaRelativaPipe,
    NumericKeypad,
    SuccessCheck,
    DeslizarConfirmar,
    EnvioRuta,
    PresionDirective,
  ],
  templateUrl: './envio-flujo.html',
  styleUrl: './envio-flujo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnvioFlujo {
  protected readonly ui = inject(MovilUiService);
  protected readonly cuenta = inject(CuentaService);
  protected readonly perfil = inject(PerfilService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly paso = signal<Paso>('monto');
  protected readonly amigo = signal<Amigo | null>(null);
  protected readonly digitos = signal('');
  protected readonly nota = signal<string | null>(null);
  protected readonly busqueda = signal('');
  protected readonly movimiento = signal<Movimiento | null>(null);
  protected readonly errorEnvio = signal('');

  protected readonly montosRapidos = MONTOS_RAPIDOS;
  protected readonly notas = NOTAS;

  protected readonly tipo = computed(() => this.ui.envio()?.tipo ?? 'amigo');
  protected readonly monto = computed(() => Number(this.digitos() || 0));

  protected readonly disponible = computed(() =>
    this.tipo() === 'desde-ahorros' ? this.cuenta.saldoAhorros() : this.cuenta.saldo(),
  );

  protected readonly error = computed(() =>
    this.monto() > this.disponible() ? 'No tienes saldo suficiente' : this.errorEnvio(),
  );

  protected readonly titulo = computed(
    () =>
      ({
        amigo: 'Enviar dinero',
        'a-ahorros': 'Enviar a ahorros',
        'desde-ahorros': 'Traer a tu saldo',
      })[this.tipo()],
  );

  private readonly principal = computed<NodoEnvio>(() => ({
    titulo: 'Principal',
    detalle: this.formatear(this.cuenta.saldo()),
    icono: 'principal',
  }));

  private readonly ahorros = computed<NodoEnvio>(() => ({
    titulo: 'Ahorros',
    detalle: this.formatear(this.cuenta.saldoAhorros()),
    icono: 'ahorros',
  }));

  protected readonly origen = computed(() =>
    this.tipo() === 'desde-ahorros' ? this.ahorros() : this.principal(),
  );

  protected readonly destino = computed<NodoEnvio>(() => {
    if (this.tipo() === 'a-ahorros') return this.ahorros();
    if (this.tipo() === 'desde-ahorros') return this.principal();
    const a = this.amigo();
    return {
      titulo: a?.nombre ?? '',
      detalle: `ID •••• ${a?.ultimosDigitosId ?? ''}`,
      iniciales: a?.iniciales,
      fondo: a?.colorFondo,
    };
  });

  protected readonly amigosFiltrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    return this.perfil.amigos().filter((a) => a.nombre.toLowerCase().includes(q));
  });

  constructor() {
    // Cada vez que se abre, arranca limpio en el paso que corresponde
    effect(() => {
      const solicitud = this.ui.envio();
      if (!solicitud) return;
      this.amigo.set(solicitud.amigo ?? null);
      this.digitos.set('');
      this.nota.set(null);
      this.busqueda.set('');
      this.errorEnvio.set('');
      this.movimiento.set(null);
      this.paso.set(solicitud.tipo === 'amigo' && !solicitud.amigo ? 'destinatario' : 'monto');
    });
  }

  // ---------- destinatario ----------
  protected elegirAmigo(amigo: Amigo): void {
    this.amigo.set(amigo);
    this.paso.set('monto');
  }

  // ---------- monto ----------
  protected agregarDigito(d: string): void {
    if (this.digitos().length >= 9 || (d === '0' && !this.digitos())) return;
    this.digitos.update((v) => v + d);
    this.errorEnvio.set('');
  }

  protected borrar(): void {
    this.digitos.update((v) => v.slice(0, -1));
    this.errorEnvio.set('');
  }

  protected sumar(valor: number): void {
    this.digitos.set(String(this.monto() + valor));
  }

  protected todo(): void {
    this.digitos.set(String(this.disponible()));
  }

  protected alternarNota(nota: string): void {
    this.nota.update((actual) => (actual === nota ? null : nota));
  }

  protected continuar(): void {
    if (this.monto() > 0 && !this.error()) this.paso.set('confirmar');
  }

  // ---------- enviar ----------
  protected enviar(): void {
    this.paso.set('enviando');
    this.despues(DURACION_ENVIO_MS, () => {
      const monto = this.monto();
      const amigo = this.amigo();
      const resultado =
        this.tipo() === 'a-ahorros'
          ? this.cuenta.moverAAhorros(monto)
          : this.tipo() === 'desde-ahorros'
            ? this.cuenta.retirarDeAhorros(monto)
            : this.cuenta.retirar(
                monto,
                `Envío a ${amigo?.nombre}${this.nota() ? ' · ' + this.nota() : ''}`,
                'transferencia',
              );

      if (!resultado.ok) {
        this.errorEnvio.set(resultado.error);
        this.paso.set('monto');
        return;
      }
      this.movimiento.set(resultado.movimiento);
      this.paso.set('listo');
    });
  }

  // ---------- navegación ----------
  protected atras(): void {
    const p = this.paso();
    if (p === 'confirmar') this.paso.set('monto');
    else if (p === 'monto' && this.tipo() === 'amigo' && !this.ui.envio()?.amigo)
      this.paso.set('destinatario');
    else this.ui.cerrarEnvio();
  }

  private formatear(valor: number): string {
    return '$' + valor.toLocaleString('es-CO');
  }

  private despues(ms: number, accion: () => void): void {
    const id = setTimeout(accion, ms);
    this.destroyRef.onDestroy(() => clearTimeout(id));
  }
}
