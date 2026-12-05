import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GoldWaves } from '../../../shared/ui/gold-waves/gold-waves';
import { LoginForm } from '../login-form/login-form';
import { crearFlujoAcceso } from '../flujo-acceso';

/** Login de pantalla completa que da paso al cajero */
@Component({
  selector: 'app-login-escritorio',
  imports: [GoldWaves, LoginForm, RouterLink],
  template: `
    <main class="stage">
      <gm-gold-waves orientacion="horizontal" />
      <gm-login-form [estado]="acceso.estado()" (ingresar)="acceso.ingresar($event)" />

      <!-- botón de prueba, temporal mientras desarrollas: acceso directo a la versión móvil -->
      <a class="test-mobile-btn" routerLink="/login-movil">Ver versión móvil (prueba)</a>
    </main>
  `,
  styleUrl: './login-escritorio.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginEscritorio {
  protected readonly acceso = crearFlujoAcceso('/cajero');
}
