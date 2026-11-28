import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login-movil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-movil.html',
  styleUrls: ['./login-movil.css']
})
export class LoginMovil {

  @ViewChild('pinRef') pinRef!: ElementRef<HTMLInputElement>;

  usuario = '';
  pin = '';

  constructor(private router: Router) {}

  /** Enfoca el input oculto del PIN al tocar cualquiera de los puntos */
  focusPin(): void {
    this.pinRef.nativeElement.focus();
  }

  /** Se asegura de que el PIN solo tenga dígitos y máximo 4 caracteres */
  onPinChange(value: string): void {
    this.pin = value.replace(/\D/g, '').slice(0, 4);
  }

  onLogin(): void {
    if (this.pin.length < 4) {
      return;
    }

    // Aquí va tu validación real de usuario/PIN (Supabase, API, etc.)
    console.log('Login móvil intentado con', { usuario: this.usuario, pin: this.pin });

    // Una vez validado, entra a la interfaz del celular
    this.router.navigate(['/movil']);
  }
}
