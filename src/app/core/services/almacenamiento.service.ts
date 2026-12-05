import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Envoltorio de localStorage / sessionStorage que no se rompe con SSR
 * (en el servidor no existe `window`, así que simplemente no guarda nada).
 */
@Injectable({ providedIn: 'root' })
export class AlmacenamientoService {
  private readonly enNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  leer<T>(clave: string, tipo: 'local' | 'sesion' = 'local'): T | null {
    if (!this.enNavegador) return null;
    try {
      const crudo = this.storage(tipo).getItem(clave);
      return crudo ? (JSON.parse(crudo) as T) : null;
    } catch {
      return null;
    }
  }

  guardar<T>(clave: string, valor: T, tipo: 'local' | 'sesion' = 'local'): void {
    if (!this.enNavegador) return;
    try {
      this.storage(tipo).setItem(clave, JSON.stringify(valor));
    } catch {
      /* almacenamiento lleno o bloqueado: la app sigue funcionando en memoria */
    }
  }

  borrar(clave: string, tipo: 'local' | 'sesion' = 'local'): void {
    if (!this.enNavegador) return;
    try {
      this.storage(tipo).removeItem(clave);
    } catch {
      /* sin acceso al almacenamiento */
    }
  }

  private storage(tipo: 'local' | 'sesion'): Storage {
    return tipo === 'local' ? localStorage : sessionStorage;
  }
}
