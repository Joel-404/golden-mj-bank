

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
 
@Component({
  selector: 'app-cajero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-cajero.html',
  styleUrls: ['./dashboard-cajero.css']
})
export class DashboardCajero {
 
  constructor(private router: Router) {}
 
  /**
   * Navega a la ruta del servicio elegido.
   * Ajusta los paths ('/retirar', '/ingresar', etc.) a como los tengas
   * declarados en tu app.routes.ts.
   */
  ir(servicio: 'retirar' | 'ingresar' | 'movimientos' | 'saldo'): void {
    this.router.navigate(['/', servicio]);
  }
}
 