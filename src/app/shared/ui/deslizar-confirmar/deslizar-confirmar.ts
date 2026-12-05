import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

/** A partir de qué porcentaje del recorrido se considera confirmado */
const UMBRAL = 0.82;

/**
 * "Desliza para enviar": evita envíos por un toque accidental,
 * igual que Revolut o Nequi. También funciona con teclado (Enter / Espacio).
 */
@Component({
  selector: 'gm-deslizar-confirmar',
  templateUrl: './deslizar-confirmar.html',
  styleUrl: './deslizar-confirmar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeslizarConfirmar {
  readonly texto = input('Desliza para enviar');
  readonly confirmado = output<void>();

  protected readonly x = signal(0);
  protected readonly arrastrando = signal(false);
  protected readonly listo = signal(false);

  private readonly pista = viewChild.required<ElementRef<HTMLElement>>('pista');
  private readonly perilla = viewChild.required<ElementRef<HTMLElement>>('perilla');
  private inicioX = 0;

  /** 0 → 1: qué tanto se ha deslizado (para desvanecer el texto) */
  protected progreso(): number {
    return this.x() / Math.max(1, this.recorrido());
  }

  protected empezar(evento: PointerEvent): void {
    if (this.listo()) return;
    this.arrastrando.set(true);
    this.inicioX = evento.clientX - this.x();
    (evento.target as HTMLElement).setPointerCapture(evento.pointerId);
  }

  protected mover(evento: PointerEvent): void {
    if (!this.arrastrando()) return;
    this.x.set(Math.min(this.recorrido(), Math.max(0, evento.clientX - this.inicioX)));
  }

  protected soltar(): void {
    if (!this.arrastrando()) return;
    this.arrastrando.set(false);
    if (this.progreso() >= UMBRAL) this.confirmar();
    else this.x.set(0); // vuelve con un rebote (transición CSS)
  }

  protected confirmar(): void {
    if (this.listo()) return;
    this.x.set(this.recorrido());
    this.listo.set(true);
    navigator.vibrate?.([10, 40, 18]);
    setTimeout(() => this.confirmado.emit(), 260);
  }

  private recorrido(): number {
    return this.pista().nativeElement.clientWidth - this.perilla().nativeElement.offsetWidth - 8;
  }
}
