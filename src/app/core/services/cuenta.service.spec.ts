import { TestBed } from '@angular/core/testing';
import { CuentaService } from './cuenta.service';
import { SALDO_INICIAL_DEMO } from '../data/datos-demo';

describe('CuentaService', () => {
  let cuenta: CuentaService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    cuenta = TestBed.inject(CuentaService);
  });

  it('arranca con el saldo de demostración', () => {
    expect(cuenta.saldo()).toBe(SALDO_INICIAL_DEMO);
  });

  it('un retiro descuenta el saldo y queda de primero en los movimientos', () => {
    const resultado = cuenta.retirar(100_000);
    expect(resultado.ok).toBe(true);
    expect(cuenta.saldo()).toBe(SALDO_INICIAL_DEMO - 100_000);
    expect(cuenta.movimientos()[0].tipo).toBe('salida');
    expect(cuenta.movimientos()[0].monto).toBe(100_000);
  });

  it('no deja retirar más de lo que hay', () => {
    const resultado = cuenta.retirar(SALDO_INICIAL_DEMO + 1);
    expect(resultado.ok).toBe(false);
    expect(cuenta.saldo()).toBe(SALDO_INICIAL_DEMO);
  });

  it('mover a ahorros conserva el total', () => {
    const totalAntes = cuenta.saldoTotal();
    cuenta.moverAAhorros(50_000);
    expect(cuenta.saldoAhorros()).toBe(50_000);
    expect(cuenta.saldoTotal()).toBe(totalAntes);
  });
});
