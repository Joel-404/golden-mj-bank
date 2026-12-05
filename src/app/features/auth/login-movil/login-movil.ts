import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DeviceFrame } from '../../../shared/ui/device-frame/device-frame';
import { GoldWaves } from '../../../shared/ui/gold-waves/gold-waves';
import { LoginForm } from '../login-form/login-form';
import { crearFlujoAcceso } from '../flujo-acceso';

/** Login dentro del marco de iPhone que da paso al dashboard móvil */
@Component({
  selector: 'app-login-movil',
  imports: [DeviceFrame, GoldWaves, LoginForm],
  template: `
    <gm-device-frame>
      <div class="stage">
        <gm-gold-waves orientacion="vertical" />
        <gm-login-form
          [compacto]="true"
          [estado]="acceso.estado()"
          (ingresar)="acceso.ingresar($event)"
        />
      </div>
    </gm-device-frame>
  `,
  styles: `
    .stage {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background:
        radial-gradient(
          ellipse 700px 550px at 50% 38%,
          rgba(255, 236, 180, 0.1) 0%,
          rgba(255, 236, 180, 0.035) 32%,
          transparent 65%
        ),
        radial-gradient(
          ellipse 900px 1400px at 50% 50%,
          #14100a 0%,
          var(--negro) 55%,
          var(--negro-profundo) 100%
        );
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginMovil {
  protected readonly acceso = crearFlujoAcceso('/movil');
}
