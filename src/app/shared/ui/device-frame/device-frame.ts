import { ChangeDetectionStrategy, Component, ElementRef, viewChild } from '@angular/core';

/**
 * Marco de iPhone con Dynamic Island. Lo usan el login móvil y el dashboard
 * (antes cada uno copiaba ~100 líneas de CSS del marco).
 *
 *   <gm-device-frame> ...contenido de la pantalla... </gm-device-frame>
 */
@Component({
  selector: 'gm-device-frame',
  template: `
    <div class="page-backdrop">
      <div class="device-frame" #marco>
        <div class="dynamic-island"><span class="camera-dot"></span></div>
        <ng-content />
      </div>
    </div>
  `,
  styleUrl: './device-frame.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeviceFrame {
  private readonly marco = viewChild.required<ElementRef<HTMLElement>>('marco');

  /** Rectángulo de la pantalla: sirve para calcular desde dónde se expanden las vistas */
  rect(): DOMRect {
    return this.marco().nativeElement.getBoundingClientRect();
  }
}
