import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CuentaService } from '../../../../core/services/cuenta.service';
import { PerfilService } from '../../../../core/services/perfil.service';
import { SesionService } from '../../../../core/services/sesion.service';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { MovilUiService } from '../../services/movil-ui.service';
import { PresionDirective } from '../../../../shared/directives/presion.directive';

/** Drawer de perfil: se desliza de izquierda a derecha */
@Component({
  selector: 'gm-perfil-drawer',
  imports: [PresionDirective, CopPipe],
  template: `
    @if (ui.perfilAbierto()) {
      <div
        class="perfil-backdrop"
        animate.enter="fade-in"
        animate.leave="fade-out"
        (click)="ui.perfilAbierto.set(false)"
      ></div>
      <aside class="perfil-drawer" animate.enter="entra" animate.leave="sale" aria-label="Perfil">
        <div class="perfil-avatar-grande">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4">
            <circle cx="12" cy="8.2" r="3.6" />
            <path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5" />
          </svg>
        </div>
        <div class="perfil-resumen">
          <p class="perfil-nombre">{{ sesion.usuario() || perfil.titular().nombre }}</p>
          <span>{{ perfil.titular().tipoCuenta }} · Nivel {{ perfil.titular().rango }}</span>
        </div>
        <div class="perfil-saldo-resumen">
          <span>Saldo disponible</span>
          <strong>{{ cuenta.saldo() | cop }}</strong>
        </div>

        <button
          gmPresion
          class="perfil-opcion"
          type="button"
          (click)="ui.proximamente('Editar información')"
        >
          <span>Editar información</span><b>›</b>
        </button>
        <button
          gmPresion
          class="perfil-opcion"
          type="button"
          (click)="ui.abrirVista($event, 'configuracion')"
        >
          <span>Seguridad</span><b>›</b>
        </button>
        <button
          gmPresion
          class="perfil-opcion"
          type="button"
          (click)="ui.abrirVista($event, 'soporte')"
        >
          <span>Ayuda y soporte</span><b>›</b>
        </button>
        <button gmPresion class="perfil-opcion salir" type="button" (click)="cerrarSesion()">
          <span>Cerrar sesión</span><b>›</b>
        </button>
      </aside>
    }
  `,
  styles: `
    :host {
      display: contents;
    }
    .perfil-backdrop {
      position: absolute;
      inset: 0;
      z-index: 80;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      border-radius: 42px;
    }
    .perfil-drawer {
      position: absolute;
      top: 0;
      left: 0;
      bottom: 0;
      z-index: 81;
      width: 76%;
      max-width: 270px;
      background: var(--superficie);
      border-right: 1px solid rgba(244, 217, 139, 0.15);
      border-radius: 0 32px 32px 0;
      box-shadow: 15px 0 40px rgba(0, 0, 0, 0.6);
      padding: 4.2rem 1.6rem 2rem;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .perfil-avatar-grande {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      border: 1.5px solid rgba(244, 217, 139, 0.35);
      background: rgba(244, 217, 139, 0.05);
      color: var(--dorado-claro);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1rem;
      box-shadow: 0 0 20px rgba(212, 175, 55, 0.2);
    }
    .perfil-avatar-grande svg {
      width: 30px;
      height: 30px;
    }
    .perfil-resumen {
      margin-bottom: 0.7rem;
    }
    .perfil-resumen span {
      color: var(--texto-secundario);
      font-size: 0.7rem;
    }
    .perfil-nombre {
      color: var(--dorado-claro);
      font-family: var(--fuente-serif);
      font-size: 1.2rem;
      letter-spacing: 1px;
      margin: 0 0 0.4rem;
    }
    .perfil-saldo-resumen {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      padding: 1rem 0;
      margin-bottom: 0.8rem;
      border-top: 1px solid rgba(244, 217, 139, 0.12);
      border-bottom: 1px solid rgba(244, 217, 139, 0.12);
      color: var(--texto-secundario);
      font-size: 0.7rem;
    }
    .perfil-saldo-resumen strong {
      color: var(--dorado-claro);
      font-family: var(--fuente-serif);
      font-size: 1.4rem;
      font-weight: 400;
    }
    .salir {
      margin-top: auto;
      color: var(--rojo-error);
    }
    .fade-in {
      animation: fadeIn 0.3s ease;
    }
    .fade-out {
      animation: fadeOut 0.3s ease forwards;
    }
    .entra {
      animation: entra 0.4s var(--ease-premium);
    }
    .sale {
      animation: sale 0.3s ease-in forwards;
    }
    @keyframes fadeIn {
      from {
        opacity: 0;
      }
    }
    @keyframes fadeOut {
      to {
        opacity: 0;
      }
    }
    @keyframes entra {
      from {
        transform: translateX(-100%);
      }
    }
    @keyframes sale {
      to {
        transform: translateX(-100%);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerfilDrawer {
  protected readonly ui = inject(MovilUiService);
  protected readonly cuenta = inject(CuentaService);
  protected readonly perfil = inject(PerfilService);
  protected readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  protected cerrarSesion(): void {
    this.sesion.cerrar();
    this.router.navigate(['/login-movil']);
  }
}
