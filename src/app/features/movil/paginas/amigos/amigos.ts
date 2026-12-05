import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Amigo } from '../../../../core/models/banca.models';
import { PerfilService } from '../../../../core/services/perfil.service';
import { PresionDirective } from '../../../../shared/directives/presion.directive';
import { MovilUiService } from '../../services/movil-ui.service';

/**
 * Página de amigos: buscador, fila de "Recientes" con anillo dorado
 * (como el "Enviar de nuevo" de PayPal) y la lista completa con su rango.
 */
@Component({
  selector: 'gm-pagina-amigos',
  imports: [PresionDirective],
  templateUrl: './amigos.html',
  styleUrl: './amigos.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaAmigos {
  protected readonly perfil = inject(PerfilService);
  protected readonly ui = inject(MovilUiService);

  protected readonly busqueda = signal('');

  /** DEMO: los primeros 4 hacen de "recientes" hasta tener historial real */
  protected readonly recientes = computed(() => this.perfil.amigos().slice(0, 4));

  protected readonly filtrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    return this.perfil.amigos().filter((a) => a.nombre.toLowerCase().includes(q));
  });

  /** Color de cada rango (Plata, Bronce...) para el anillo y la etiqueta */
  private readonly colores = computed(
    () => new Map(this.perfil.rangos().map((r) => [r.nombre, r.color])),
  );

  protected colorRango(amigo: Amigo): string {
    return this.colores().get(amigo.rango) ?? '#d4af37';
  }

  protected enviar(amigo: Amigo): void {
    this.ui.abrirEnvio({ tipo: 'amigo', amigo });
  }
}
