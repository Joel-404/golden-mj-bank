import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface Movimiento {
  tipo: 'entrada' | 'salida';
  titulo: string;
  fecha: string;
  monto: number;
  montoFormateado: string;
  
}
interface RangoUser {
  nombre: string;
  estado: 'completado' | 'actual' | 'bloqueado';
  mensaje: string;
  color: string;
}
interface Tarjeta {
  id: string;
  tipo: 'mastercard' | 'golden';
  ultimosDigitos: string;
  nombreTarjeta: string;
  colorFondo: string;
  titular: string;
  numeroCompleto: string;
  fechaCaducidad: string;
  cvc: string;
}

interface Amigo {
  nombre: string;
  iniciales: string;
  ultimosDigitosId: string;
  colorFondo: string;
  rango: string;
}

interface MetaAhorro {
  id: string;
  titulo: string;
  objetivo: number;
  ahorrado: number;
  fechaInicio?: string;
  fechaFin?: string;
  frecuenciaAporte?: FrecuenciaAporte;
}

type FrecuenciaAporte = 'diaria' | 'quincenal' | 'mensual';

type Pagina = 'home' | 'ahorros' | 'amigos';
type IconoNav = Pagina | 'transferencias';
type VistaExpandida = 'ninguna' | 'rangos' | 'cartera' | 'metas' | 'mapa' | 'estadisticas' | 'soporte' | 'configuracion';

/** Orden real de las páginas dentro del carrusel — define el índice de cada una */
const ORDEN_PAGINAS: Pagina[] = ['home', 'ahorros', 'amigos'];

@Component({
  selector: 'app-dashboard-movil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-movil.html',
  styleUrls: ['./dashboard-movil.css']
})
export class DashboardMovil {

  /** Referencia al marco del celular: sirve para calcular la posición del botón dentro de él */
  @ViewChild('deviceFrameRef') deviceFrameRef!: ElementRef<HTMLElement>;

  /** Referencia al panel de "otros": sirve para llevarlo a la vista cuando se abre */
  @ViewChild('otrosPanelRef') otrosPanelRef?: ElementRef<HTMLElement>;

  /** Referencia al input oculto del PIN de seguridad de la cartera */
  @ViewChild('pinCarteraRef') pinCarteraRef?: ElementRef<HTMLInputElement>;

  /** Página que se está mostrando actualmente en el carrusel (controla el slide) */
  paginaIndex = 0;

  /** Ícono que debe verse iluminado en el nav inferior (puede ser distinto de la página mientras el popover está abierto) */
  iconoActivo: IconoNav = 'home';

  mostrarOtros = false;
  mostrarTransferPopover = false;

  /** Drawer de perfil, se abre desde el ícono de la esquina superior izquierda */
  mostrarPerfil = false;

  saldo = 600000;

  periodoEstadisticas: '30' | '60' | '90' | 'anterior' = '30';
  gastoActual = 385000;
  gastoAnterior = 312000;
  monedasMercado = [
    { codigo: 'COP', nombre: 'Peso colombiano', valor: 4100 },
    { codigo: 'USD', nombre: 'Dólar estadounidense', valor: 1 },
    { codigo: 'EUR', nombre: 'Euro', valor: .92 },
    { codigo: 'CAD', nombre: 'Dólar canadiense', valor: 1.36 }
  ];
  mercadoActualizado = 'Datos de referencia';

  seleccionarPeriodoEstadisticas(periodo: '30' | '60' | '90' | 'anterior'): void {
    this.periodoEstadisticas = periodo;
  }

  get gastoPeriodoActual(): number { return Math.round(this.gastoActual * ({ '30': 1, '60': 1.8, '90': 2.5, anterior: 12 })[this.periodoEstadisticas]); }
  get gastoPeriodoAnterior(): number { return Math.round(this.gastoAnterior * ({ '30': 1, '60': 1.8, '90': 2.5, anterior: 12 })[this.periodoEstadisticas]); }
  get maxGastoPeriodo(): number { return Math.max(this.gastoPeriodoActual, this.gastoPeriodoAnterior, 1); }

  // ================= GRÁFICA DE LÍNEA POLIGONAL: periodo actual (continua) vs anterior (punteada) =================
  /** Patrón de variación diaria, de ejemplo — se reemplaza por el historial real de gastos */
  private patronDiarioActual = [0.5, 0.7, 0.55, 0.85, 0.65, 1, 0.78];
  private patronDiarioAnterior = [0.42, 0.5, 0.68, 0.48, 0.75, 0.6, 0.82];

  get serieGastoActual(): number[] {
    const promedio = this.gastoPeriodoActual / this.patronDiarioActual.length;
    return this.patronDiarioActual.map(factor => Math.round(promedio * factor));
  }

  get serieGastoAnterior(): number[] {
    const promedio = this.gastoPeriodoAnterior / this.patronDiarioAnterior.length;
    return this.patronDiarioAnterior.map(factor => Math.round(promedio * factor));
  }

  private construirPuntosGrafica(serie: number[]): string {
    const ancho = 280;
    const alto = 96;
    const maxValor = Math.max(...this.serieGastoActual, ...this.serieGastoAnterior, 1);
    const paso = ancho / (serie.length - 1);

    return serie
      .map((valor, indice) => {
        const x = indice * paso;
        const y = alto - (valor / maxValor) * alto + 6;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }

  get puntosLineaActual(): string { return this.construirPuntosGrafica(this.serieGastoActual); }
  get puntosLineaAnterior(): string { return this.construirPuntosGrafica(this.serieGastoAnterior); }

  async cargarMercado(): Promise<void> {
    try {
      const respuesta = await fetch('https://open.er-api.com/v6/latest/USD');
      const datos = await respuesta.json();
      if (datos?.result !== 'success') return;
      this.monedasMercado = [
        { codigo: 'COP', nombre: 'Peso colombiano', valor: datos.rates.COP },
        { codigo: 'USD', nombre: 'Dólar estadounidense', valor: 1 },
        { codigo: 'EUR', nombre: 'Euro', valor: datos.rates.EUR },
        { codigo: 'CAD', nombre: 'Dólar canadiense', valor: datos.rates.CAD }
      ];
      this.mercadoActualizado = 'Actualizado en tiempo real';
    } catch { this.mercadoActualizado = 'Sin conexión: datos de referencia'; }
  }

  // ================= VARIABLES DE AHORROS =================
  saldoAhorros = 0;
  porcentajeAhorro = '+5.2%';
  mostrarOperacionAhorro = false;
  tipoOperacionAhorro: 'agregar' | 'retirar' = 'agregar';
  montoOperacionAhorro = '';

  get saldoAhorrosFormateado(): string {
    return '$' + this.saldoAhorros.toLocaleString('es-CO');
  }

  agregarAhorro(): void {
    this.abrirOperacionAhorro('agregar');
  }

  retirarAhorro(): void {
    this.abrirOperacionAhorro('retirar');
  }

  abrirOperacionAhorro(tipo: 'agregar' | 'retirar'): void {
    this.tipoOperacionAhorro = tipo;
    this.montoOperacionAhorro = '';
    this.mostrarOperacionAhorro = true;
  }
  cerrarOperacionAhorro(): void { this.mostrarOperacionAhorro = false; }
  agregarDigitoAhorro(digito: string): void {
    if (this.montoOperacionAhorro.length < 10) this.montoOperacionAhorro += digito;
  }
  borrarDigitoAhorro(): void { this.montoOperacionAhorro = this.montoOperacionAhorro.slice(0, -1); }
  get montoOperacionNumero(): number { return Number(this.montoOperacionAhorro || 0); }
  get montoOperacionFormateado(): string { return '$' + this.montoOperacionNumero.toLocaleString('es-CO'); }
  confirmarOperacionAhorro(): void {
    const monto = this.montoOperacionNumero;
    if (!monto || (this.tipoOperacionAhorro === 'agregar' && monto > this.saldo) || (this.tipoOperacionAhorro === 'retirar' && monto > this.saldoAhorros)) return;
    if (this.tipoOperacionAhorro === 'agregar') { this.saldo -= monto; this.saldoAhorros += monto; }
    else { this.saldo += monto; this.saldoAhorros -= monto; }
    this.cerrarOperacionAhorro();
  }

  // Datos de ejemplo — se reemplazan por la consulta real a Supabase más adelante
  movimientos: Movimiento[] = [
    { tipo: 'entrada', titulo: 'Recarga de saldo', fecha: 'Hoy, 10:24 am', monto: 200000, montoFormateado: '+ $200.000' },
    { tipo: 'salida',  titulo: 'Envío a J. Pérez',  fecha: 'Hoy, 08:10 am', monto: 45000,  montoFormateado: '- $45.000' },
    { tipo: 'salida',  titulo: 'Compra Shopify',    fecha: 'Ayer, 6:47 pm', monto: 89900,  montoFormateado: '- $89.900' },
    { tipo: 'entrada', titulo: 'Reembolso',         fecha: 'Ayer, 1:15 pm', monto: 12000,  montoFormateado: '+ $12.000' }
  ];

  // ================= DATOS DE RANGOS =================
  rangosLista: RangoUser[] = [
    { nombre: 'Hierro', estado: 'completado', mensaje: 'El inicio de tu imperio.', color: '#a19d94' },
    { nombre: 'Bronce', estado: 'completado', mensaje: 'Has forjado disciplina. Excelente trabajo.', color: '#cd7f32' },
    { nombre: 'Plata', estado: 'actual', mensaje: 'Casi todo en tus manos, vamos por más.', color: '#e5e4e2' },
    { nombre: 'Golden Boy', estado: 'bloqueado', mensaje: 'Ya lo tienes todo, ¡Disfrútalo!.', color: '#d4af37' }
  ];

  // ================= TARJETAS DEL USUARIO =================
  tarjetasLista: Tarjeta[] = [
    { id: '1', tipo: 'golden', ultimosDigitos: '4098', nombreTarjeta: 'marry', colorFondo: 'linear-gradient(135deg, #d4af37, #8a6a1f)',
      titular: 'MARY J GOLDEN', numeroCompleto: '4532 1187 3345 4098', fechaCaducidad: '08/29', cvc: '345' },
    { id: '2', tipo: 'golden', ultimosDigitos: '8210', nombreTarjeta: 'popins', colorFondo: 'linear-gradient(135deg, #1f1f1f, #0a0a0a)',
      titular: 'MARY J GOLDEN', numeroCompleto: '5412 7534 9081 8210', fechaCaducidad: '02/28', cvc: '712' }
  ];

  // ================= AMIGOS =================
  amigosLista: Amigo[] = [
    { nombre: 'Golden Boy', iniciales: 'GB', ultimosDigitosId: '1', colorFondo: 'linear-gradient(135deg, #d4af37, #8a6a1f)', rango: 'Golden Boy' },
    { nombre: 'Bad Bunny', iniciales: 'BB', ultimosDigitosId: '2', colorFondo: 'linear-gradient(135deg, #1f1f1f, #0a0a0a)', rango: 'Plata' },
    { nombre: 'La Rosalia', iniciales: 'LR', ultimosDigitosId: '3', colorFondo: 'linear-gradient(135deg, #e5e4e2, #a19d94)', rango: 'Plata' },
    { nombre: 'Bryant Myers', iniciales: 'BM', ultimosDigitosId: '4', colorFondo: 'linear-gradient(135deg, #cd7f32, #a19d94)', rango: 'Bronce' },
    { nombre: 'Nathaly Gisela', iniciales: 'NG', ultimosDigitosId: '5', colorFondo: 'linear-gradient(135deg, #e5e4e2, #a19d94)', rango: 'Bronce' },
  ];

  agregarAmigo(): void {
    console.log('Navegando a agregar amigo...');
  }

  // ================= META DE AHORRO (placeholder para la vista de Metas) =================
  metasLista: MetaAhorro[] = [{ id: 'viaje-cartagena', titulo: 'Viaje a Cartagena', objetivo: 500000, ahorrado: 180000 }];
  menuMetaAbiertoId: string | null = null;
  metaEditandoId: string | null = null;

  get metaActual(): MetaAhorro {
    return this.metasLista[0] ?? { id: 'sin-meta', titulo: 'Crea tu primera meta', objetivo: 1, ahorrado: 0 };
  }

  progresoDeMeta(meta: MetaAhorro): number { return Math.min(100, Math.round((meta.ahorrado / meta.objetivo) * 100)); }
  get progresoMeta(): number { return this.progresoDeMeta(this.metaActual); }

  get metaObjetivoFormateado(): string {
    return '$' + this.metaActual.objetivo.toLocaleString('es-CO');
  }

  get metaAhorradoFormateado(): string {
    return '$' + this.metaActual.ahorrado.toLocaleString('es-CO');
  }

  get metaFechasFormateadas(): string | null {
    if (!this.metaActual.fechaInicio && !this.metaActual.fechaFin) {
      return null;
    }
    const formatear = (f?: string) => f ? new Date(f + 'T00:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short' }) : '—';
    return `${formatear(this.metaActual.fechaInicio)} → ${formatear(this.metaActual.fechaFin)}`;
  }

  // Formulario para crear/editar la meta, con fechas opcionales
  mostrarFormMeta = false;
  nuevaMetaTitulo = '';
  nuevaMetaObjetivo: number | null = null;
  nuevaMetaFechaInicio = '';
  nuevaMetaFechaFin = '';
  nuevaMetaFrecuencia: FrecuenciaAporte = 'mensual';

  abrirFormularioMeta(meta?: MetaAhorro): void {
    this.metaEditandoId = meta?.id ?? null;
    this.nuevaMetaTitulo = meta?.titulo ?? '';
    this.nuevaMetaObjetivo = meta?.objetivo ?? null;
    this.nuevaMetaFechaInicio = meta?.fechaInicio ?? '';
    this.nuevaMetaFechaFin = meta?.fechaFin ?? '';
    this.nuevaMetaFrecuencia = meta?.frecuenciaAporte ?? 'mensual';
    this.menuMetaAbiertoId = null;
    this.mostrarFormMeta = true;
  }
  cancelarFormularioMeta(): void { this.mostrarFormMeta = false; this.metaEditandoId = null; }
  toggleMenuMeta(id: string): void { this.menuMetaAbiertoId = this.menuMetaAbiertoId === id ? null : id; }
  eliminarMeta(id: string): void { this.metasLista = this.metasLista.filter(meta => meta.id !== id); this.menuMetaAbiertoId = null; }

  guardarMeta(): void {
    if (!this.nuevaMetaTitulo.trim() || !this.nuevaMetaObjetivo || this.nuevaMetaObjetivo <= 0) {
      return;
    }

    const existente = this.metasLista.find(meta => meta.id === this.metaEditandoId);
    const meta: MetaAhorro = {
      id: existente?.id ?? `meta-${Date.now()}`,
      titulo: this.nuevaMetaTitulo.trim(),
      objetivo: this.nuevaMetaObjetivo,
      ahorrado: existente?.ahorrado ?? 0,
      fechaInicio: this.nuevaMetaFechaInicio || undefined,
      fechaFin: this.nuevaMetaFechaFin || undefined,
      frecuenciaAporte: this.nuevaMetaFrecuencia
    };
    this.metasLista = existente ? this.metasLista.map(item => item.id === meta.id ? meta : item) : [...this.metasLista, meta];
    this.cancelarFormularioMeta();
  }

  nombreFrecuencia(meta: MetaAhorro): string {
    return ({ diaria: 'diario', quincenal: 'quincenal', mensual: 'mensual' })[meta.frecuenciaAporte ?? 'mensual'];
  }

  aportesRestantes(meta: MetaAhorro): number | null {
    if (!meta.fechaFin) return null;
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const limite = new Date(`${meta.fechaFin}T00:00:00`);
    const dias = Math.max(1, Math.ceil((limite.getTime() - hoy.getTime()) / 86_400_000));
    const intervalo = ({ diaria: 1, quincenal: 15, mensual: 30 })[meta.frecuenciaAporte ?? 'mensual'];
    return Math.max(1, Math.ceil(dias / intervalo));
  }

  aporteProgramado(meta: MetaAhorro): number | null {
    const aportes = this.aportesRestantes(meta);
    return aportes ? Math.ceil(Math.max(0, meta.objetivo - meta.ahorrado) / aportes) : null;
  }

  aporteProgramadoFormateado(meta: MetaAhorro): string | null {
    const aporte = this.aporteProgramado(meta);
    return aporte === null ? null : '$' + aporte.toLocaleString('es-CO');
  }

  // ================= SEGURIDAD: ver información completa de una tarjeta =================
  /** Tarjeta cuya info completa se pidió ver (dispara el pedido de PIN) */
  tarjetaSeleccionadaId: string | null = null;
  /** Tarjetas reveladas durante la sesión; se conservan aunque se cierre Cartera. */
  tarjetasConInfoVisible: string[] = [];

  mostrarPinCartera = false;
  pinCartera = '';
  animandoPinCartera = false;
  mostrarCheckPinCartera = false;

  /** El usuario toca "Ver información" en una tarjeta: pide el PIN antes de mostrar nada */
  pedirInfoTarjeta(id: string): void {
    this.tarjetaSeleccionadaId = id;
    this.pinCartera = '';
    this.animandoPinCartera = false;
    this.mostrarCheckPinCartera = false;
    this.mostrarPinCartera = true;

    setTimeout(() => this.pinCarteraRef?.nativeElement.focus());
  }

  cerrarPinCartera(): void {
    this.mostrarPinCartera = false;
    this.tarjetaSeleccionadaId = null;
    this.pinCartera = '';
    this.animandoPinCartera = false;
    this.mostrarCheckPinCartera = false;
  }

  focusPinCartera(): void {
    this.pinCarteraRef?.nativeElement.focus();
  }

  tieneInfoTarjetaVisible(id: string): boolean { return this.tarjetasConInfoVisible.includes(id); }
  ocultarInfoTarjeta(id: string): void { this.tarjetasConInfoVisible = this.tarjetasConInfoVisible.filter(tarjetaId => tarjetaId !== id); }

  onPinCarteraChange(valor: string): void {
    this.pinCartera = valor.replace(/\D/g, '').slice(0, 4);

    if (this.pinCartera.length === 4 && !this.animandoPinCartera) {
      // Aquí iría la validación real del PIN contra tu backend.
      // Por ahora, cualquier PIN de 4 dígitos dispara la animación de desbloqueo.
      this.animandoPinCartera = true;

      // 1) Los puntos se absorben hacia el centro (ver animación en el CSS, ~0.9s)
      setTimeout(() => {
        this.mostrarCheckPinCartera = true;
      }, 900);

      // 2) Aparece el chulito dorado y, al terminar su animación, se revela la info
      setTimeout(() => {
        if (this.tarjetaSeleccionadaId && !this.tieneInfoTarjetaVisible(this.tarjetaSeleccionadaId)) {
          this.tarjetasConInfoVisible = [...this.tarjetasConInfoVisible, this.tarjetaSeleccionadaId];
        }
        this.mostrarPinCartera = false;
        this.tarjetaSeleccionadaId = null;
        this.pinCartera = '';
        this.animandoPinCartera = false;
        this.mostrarCheckPinCartera = false;
      }, 1650);
    }
  }

  // ===================== VISTAS EXPANDIBLES =====================
  vistaActiva: VistaExpandida = 'ninguna';
  vistaAbierta = false;
  mostrarLoader = false;
  origenX = '50%';
  origenY = '50%';

  constructor(private router: Router) {}

  get saldoFormateado(): string {
    return '$' + this.saldo.toLocaleString('es-CO');
  }

  // ================= FUNCIONES BÁSICAS DE BOTONES =================
  agregarFondos(): void { this.router.navigate(['/agregar-fondos']); }
  enviarDinero(): void { this.router.navigate(['/enviar']); }
  toggleOtros(): void {
    this.mostrarOtros = !this.mostrarOtros;

    // Solo hacemos "tracking" cuando el panel APARECE, no cuando se cierra
    if (this.mostrarOtros) {
      setTimeout(() => {
        this.otrosPanelRef?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  }
  ir(destino: string): void { this.router.navigate(['/', destino]); }

  // ================= PERFIL (drawer deslizable de izquierda a derecha) =================
  abrirPerfil(): void {
    this.mostrarPerfil = true;
  }

  cerrarPerfil(): void {
    this.mostrarPerfil = false;
  }

  // ================= FUNCIONES DE LA BARRA INFERIOR Y OVERLAY =================
  irAPagina(pagina: Pagina): void {
    this.paginaIndex = ORDEN_PAGINAS.indexOf(pagina);
    this.iconoActivo = pagina;
  }

  toggleTransferPopover(): void {
    this.mostrarTransferPopover = !this.mostrarTransferPopover;
    this.iconoActivo = this.mostrarTransferPopover ? 'transferencias' : ORDEN_PAGINAS[this.paginaIndex];
  }

  cerrarTransferPopover(): void {
    this.mostrarTransferPopover = false;
    this.iconoActivo = ORDEN_PAGINAS[this.paginaIndex];
  }

  enviarOtroBanco(): void {
    this.cerrarTransferPopover();
    this.router.navigate(['/transferencias/enviar']);
  }

  recibirOtroBanco(): void {
    this.cerrarTransferPopover();
    this.router.navigate(['/transferencias/recibir']);
  }

  // ================= FUNCIONES DE ANIMACIONES MÁGICAS =================
  abrirVista(event: MouseEvent, vista: Exclude<VistaExpandida, 'ninguna'>): void {
    const frame = this.deviceFrameRef.nativeElement;
    const rect = frame.getBoundingClientRect();
    this.origenX = `${event.clientX - rect.left}px`;
    this.origenY = `${event.clientY - rect.top}px`;

    this.vistaActiva = vista;
    this.mostrarLoader = true;
    if (vista === 'estadisticas') void this.cargarMercado();

    setTimeout(() => {
      this.vistaAbierta = true;
    }, 50);

    setTimeout(() => {
      this.mostrarLoader = false;
    }, 2500);
  }

  cerrarVista(): void {
    if (this.vistaActiva === 'cartera') {
      this.tarjetasConInfoVisible = [];
    }
    if (this.vistaActiva === 'metas') {
      this.cancelarFormularioMeta();
      this.menuMetaAbiertoId = null;
    }
    this.vistaAbierta = false;

    setTimeout(() => {
      this.vistaActiva = 'ninguna';
    }, 500);
  }
}