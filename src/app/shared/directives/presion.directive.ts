import { Directive, ElementRef, PLATFORM_ID, inject, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Respuesta táctil al tocar un botón, como en las apps bancarias nativas:
 *  - una onda dorada que nace exactamente donde tocaste (ripple)
 *  - el botón se "hunde" un instante y rebota
 *  - una vibración cortita en celulares que lo soportan
 *
 * Uso:  <button gmPresion>...</button>
 *       <button gmPresion="circulo">...</button>   (onda recortada en círculo)
 */
@Directive({
  selector: '[gmPresion]',
  host: { '(pointerdown)': 'alPresionar($event)' },
})
export class PresionDirective {
  /** 'circulo' recorta la onda en círculo (íconos sin fondo) */
  readonly gmPresion = input<'' | 'circulo'>('');
  /** Qué tanto se hunde el botón (1 = nada) */
  readonly escala = input(0.95);
  readonly color = input('rgba(244, 217, 139, 0.32)');

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly enNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  private capa: HTMLSpanElement | null = null;

  protected alPresionar(evento: PointerEvent): void {
    if (!this.enNavegador || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if ((this.el as HTMLButtonElement).disabled) return;

    // 1) el botón se hunde y rebota
    this.el.animate(
      [
        { transform: 'scale(1)' },
        { transform: `scale(${this.escala()})`, offset: 0.35 },
        { transform: 'scale(1)' },
      ],
      { duration: 320, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
    );

    // 2) onda dorada desde el punto de contacto
    const capa = this.obtenerCapa();
    const rect = this.el.getBoundingClientRect();
    const tam = Math.max(rect.width, rect.height) * 2.2;
    const onda = document.createElement('span');
    Object.assign(onda.style, {
      position: 'absolute',
      left: `${evento.clientX - rect.left - tam / 2}px`,
      top: `${evento.clientY - rect.top - tam / 2}px`,
      width: `${tam}px`,
      height: `${tam}px`,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${this.color()} 0%, transparent 65%)`,
      pointerEvents: 'none',
    });
    capa.appendChild(onda);
    onda
      .animate(
        [
          { transform: 'scale(0)', opacity: 1 },
          { transform: 'scale(1)', opacity: 0 },
        ],
        { duration: 600, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' },
      )
      .finished.then(() => onda.remove())
      .catch(() => onda.remove());

    // 3) vibración háptica corta (solo celulares compatibles)
    navigator.vibrate?.(8);
  }

  /** Capa que recorta la onda sin poner overflow:hidden al botón (no corta sus sombras ni adornos) */
  private obtenerCapa(): HTMLSpanElement {
    if (this.capa) return this.capa;
    if (getComputedStyle(this.el).position === 'static') this.el.style.position = 'relative';
    const capa = document.createElement('span');
    capa.setAttribute('aria-hidden', 'true');
    Object.assign(capa.style, {
      position: 'absolute',
      inset: '0',
      overflow: 'hidden',
      borderRadius: this.gmPresion() === 'circulo' ? '50%' : 'inherit',
      pointerEvents: 'none',
    });
    this.el.appendChild(capa);
    this.capa = capa;
    return capa;
  }
}
