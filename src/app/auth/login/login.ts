import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {

  @ViewChild('pinRef') pinRef!: ElementRef<HTMLInputElement>;

  usuario = '';
  pin = '';

  constructor(private router: Router) {}

  /** Enfoca el input oculto del PIN al hacer clic en cualquiera de los puntos */
  focusPin(): void {
    this.pinRef.nativeElement.focus();
  }

  /** Se asegura de que el PIN solo contenga dígitos y máximo 4 caracteres */
  onPinChange(value: string): void {
    this.pin = value.replace(/\D/g, '').slice(0, 4);
  }

  onLogin(): void {
    if (this.pin.length < 4) {
      return;
    }

    // Tu lógica original de autenticación
    console.log('Login intentado con', { usuario: this.usuario, pin: this.pin });

    // Navegación al cajero para que siga funcionando el flujo
    this.router.navigate(['/cajero']);
  }

  /** Botón temporal de prueba: salta directo al login de la versión móvil */
  irAMovil(): void {
    this.router.navigate(['/login-movil']);
  }
}
