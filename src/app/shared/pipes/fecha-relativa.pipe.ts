import { Pipe, PipeTransform } from '@angular/core';

const hora = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' });
const fechaCorta = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });

/** "Hoy, 10:24 a. m." / "Ayer, 6:47 p. m." / "12 nov, 1:15 p. m." */
export function fechaRelativa(iso: string): string {
  const fecha = new Date(iso);
  const hoy = new Date();
  const ayer = new Date();
  ayer.setDate(hoy.getDate() - 1);

  const mismoDia = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const prefijo = mismoDia(fecha, hoy)
    ? 'Hoy'
    : mismoDia(fecha, ayer)
      ? 'Ayer'
      : fechaCorta.format(fecha);
  return `${prefijo}, ${hora.format(fecha)}`;
}

@Pipe({ name: 'fechaRelativa' })
export class FechaRelativaPipe implements PipeTransform {
  transform(iso: string): string {
    return fechaRelativa(iso);
  }
}
