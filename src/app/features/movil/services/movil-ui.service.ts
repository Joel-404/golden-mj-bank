import { Injectable, signal } from '@angular/core';
import { Amigo } from '../../../core/models/banca.models';

export type Pagina = 'home' | 'ahorros' | 'amigos';
export type IconoNav = Pagina | 'transferencias';
export type VistaExpandida =
  'rangos' | 'cartera' | 'metas' | 'mapa' | 'estadisticas' | 'soporte' | 'configuracion';
/** amigo: enviar a un contacto · a-ahorros / desde-ahorros: mover entre mis cuentas */
export type TipoEnvio = 'amigo' | 'a-ahorros' | 'desde-ahorros';

export interface SolicitudEnvio {
  tipo: TipoEnvio;
  /** Si no viene, el flujo empieza pidiendo a quién enviar */
  amigo?: Amigo;
}

/** Orden real de las páginas dentro del carrusel: define el índice de cada una */
export const ORDEN_PAGINAS: Pagina[] = ['home', 'ahorros', 'amigos'];

const DURACION_LOADER_MS = 2500;
const DURACION_CIERRE_MS = 500;

/**
 * Estado de la interfaz del dashboard móvil (qué página, qué panel abierto...).
 *
 * Antes todo esto vivía en un componente de 486 líneas. Ahora cada pieza
 * (nav, páginas, vistas, drawer) es un componente pequeño que inyecta este
 * servicio en lugar de pasarse decenas de @Input/@Output.
 * Se provee en DashboardMovil, así que nace y muere con esa pantalla.
 */
@Injectable()
export class MovilUiService {
  // ---------- carrusel y nav ----------
  readonly paginaIndex = signal(0);
  /** Puede ser distinto de la página mientras el popover de transferencias está abierto */
  readonly iconoActivo = signal<IconoNav>('home');

  // ---------- paneles ----------
  readonly transferAbierto = signal(false);
  readonly perfilAbierto = signal(false);
  /** Flujo de envío abierto (a un amigo o entre mis cuentas) */
  readonly envio = signal<SolicitudEnvio | null>(null);
  readonly aviso = signal<string | null>(null);

  // ---------- vistas expandibles ----------
  readonly vistaActiva = signal<VistaExpandida | null>(null);
  readonly vistaAbierta = signal(false);
  readonly mostrarLoader = signal(false);
  readonly origen = signal({ x: '50%', y: '50%' });

  /** El dashboard registra cómo medir la pantalla del celular */
  private medirPantalla: () => DOMRect | null = () => null;
  private temporizadores: ReturnType<typeof setTimeout>[] = [];

  registrarPantalla(medir: () => DOMRect): void {
    this.medirPantalla = medir;
  }

  irAPagina(pagina: Pagina): void {
    this.paginaIndex.set(ORDEN_PAGINAS.indexOf(pagina));
    this.iconoActivo.set(pagina);
  }

  alternarTransfer(): void {
    this.transferAbierto.update((v) => !v);
    this.iconoActivo.set(
      this.transferAbierto() ? 'transferencias' : ORDEN_PAGINAS[this.paginaIndex()],
    );
  }

  cerrarTransfer(): void {
    this.transferAbierto.set(false);
    this.iconoActivo.set(ORDEN_PAGINAS[this.paginaIndex()]);
  }

  abrirEnvio(solicitud: SolicitudEnvio): void {
    this.cerrarTransfer();
    this.envio.set(solicitud);
  }

  cerrarEnvio(): void {
    this.envio.set(null);
  }

  /** Abre una vista con el efecto de "círculo que se expande" desde donde se tocó */
  abrirVista(evento: MouseEvent, vista: VistaExpandida): void {
    const pantalla = this.medirPantalla();
    if (pantalla) {
      this.origen.set({
        x: `${evento.clientX - pantalla.left}px`,
        y: `${evento.clientY - pantalla.top}px`,
      });
    }
    this.perfilAbierto.set(false);
    this.vistaActiva.set(vista);
    this.mostrarLoader.set(true);
    this.despues(50, () => this.vistaAbierta.set(true));
    this.despues(DURACION_LOADER_MS, () => this.mostrarLoader.set(false));
  }

  cerrarVista(): void {
    this.vistaAbierta.set(false);
    this.despues(DURACION_CIERRE_MS, () => this.vistaActiva.set(null));
  }

  /** Mensaje flotante para funciones que todavía no existen (antes navegaban a rutas inexistentes) */
  avisar(texto: string): void {
    this.aviso.set(texto);
    this.despues(2200, () => this.aviso.set(null));
  }

  proximamente(funcion: string): void {
    this.avisar(`${funcion} · próximamente`);
  }

  destruir(): void {
    this.temporizadores.forEach(clearTimeout);
  }

  private despues(ms: number, accion: () => void): void {
    this.temporizadores.push(setTimeout(accion, ms));
  }
}
