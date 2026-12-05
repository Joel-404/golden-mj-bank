import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CuentaService } from '../../../../core/services/cuenta.service';
import { PerfilService } from '../../../../core/services/perfil.service';
import { CountUpDirective } from '../../../../shared/directives/count-up.directive';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { FechaRelativaPipe } from '../../../../shared/pipes/fecha-relativa.pipe';
import { MovilUiService } from '../../services/movil-ui.service';
import { PresionDirective } from '../../../../shared/directives/presion.directive';

/** Página principal: saldo, transacciones, tarjetas y accesos rápidos */
@Component({
  selector: 'gm-pagina-inicio',
  imports: [PresionDirective, CopPipe, CountUpDirective, FechaRelativaPipe],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaInicio {
  protected readonly cuenta = inject(CuentaService);
  protected readonly perfil = inject(PerfilService);
  protected readonly ui = inject(MovilUiService);

  protected readonly mostrarOtros = signal(false);
  private readonly otrosPanel = viewChild<ElementRef<HTMLElement>>('otrosPanel');

  protected alternarOtros(): void {
    this.mostrarOtros.update((v) => !v);
    // al aparecer, lleva el panel a la vista
    if (this.mostrarOtros()) {
      setTimeout(() =>
        this.otrosPanel()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
      );
    }
  }
}
