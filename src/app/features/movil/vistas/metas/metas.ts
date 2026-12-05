import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FrecuenciaAporte, MetaAhorro } from '../../../../core/models/banca.models';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { MetasStore } from '../../services/metas.store';

interface FormularioMeta {
  id?: string;
  titulo: string;
  objetivo: number | null;
  fechaInicio: string;
  fechaFin: string;
  frecuencia: FrecuenciaAporte;
}

const FORMULARIO_VACIO: FormularioMeta = {
  titulo: '',
  objetivo: null,
  fechaInicio: '',
  fechaFin: '',
  frecuencia: 'mensual',
};

/** Vista de Metas: lista con menú (editar / eliminar) y formulario de crear/editar */
@Component({
  selector: 'gm-vista-metas',
  imports: [FormsModule, CopPipe],
  templateUrl: './metas.html',
  styleUrl: './metas.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaMetas {
  protected readonly store = inject(MetasStore);

  protected readonly menuAbierto = signal<string | null>(null);
  protected readonly mostrarFormulario = signal(false);
  protected form: FormularioMeta = { ...FORMULARIO_VACIO };

  protected abrirFormulario(meta?: MetaAhorro): void {
    this.form = meta
      ? {
          id: meta.id,
          titulo: meta.titulo,
          objetivo: meta.objetivo,
          fechaInicio: meta.fechaInicio ?? '',
          fechaFin: meta.fechaFin ?? '',
          frecuencia: meta.frecuenciaAporte ?? 'mensual',
        }
      : { ...FORMULARIO_VACIO };
    this.menuAbierto.set(null);
    this.mostrarFormulario.set(true);
  }

  protected alternarMenu(id: string): void {
    this.menuAbierto.update((actual) => (actual === id ? null : id));
  }

  protected eliminar(id: string): void {
    this.store.eliminar(id);
    this.menuAbierto.set(null);
  }

  protected guardar(): void {
    const { id, titulo, objetivo, fechaInicio, fechaFin, frecuencia } = this.form;
    if (!titulo.trim() || !objetivo || objetivo <= 0) return;
    this.store.guardar({
      id,
      titulo: titulo.trim(),
      objetivo,
      fechaInicio: fechaInicio || undefined,
      fechaFin: fechaFin || undefined,
      frecuenciaAporte: frecuencia,
    });
    this.mostrarFormulario.set(false);
  }
}
