import { agruparBilletes, aplanarBilletes, desglosarBilletes, validarRetiro } from './billetes';

describe('billetes del cajero', () => {
  describe('validarRetiro', () => {
    it('acepta un múltiplo de 10.000 dentro del saldo', () => {
      expect(validarRetiro(100_000, 600_000)).toBeNull();
    });

    it('rechaza montos que no son múltiplo de 10.000', () => {
      expect(validarRetiro(15_000, 600_000)).toContain('múltiplo');
    });

    it('rechaza montos por encima del máximo', () => {
      expect(validarRetiro(2_010_000, 9_000_000)).toContain('máximo');
    });

    it('rechaza montos mayores al saldo', () => {
      expect(validarRetiro(700_000, 600_000)).toContain('insuficiente');
    });

    it('pide un valor cuando el monto es 0', () => {
      expect(validarRetiro(0, 600_000)).toBe('Ingresa un valor.');
    });
  });

  describe('desglosarBilletes', () => {
    it('usa la menor cantidad de billetes', () => {
      expect(desglosarBilletes(380_000)).toEqual([
        { denominacion: 100_000, cantidad: 3 },
        { denominacion: 50_000, cantidad: 1 },
        { denominacion: 20_000, cantidad: 1 },
        { denominacion: 10_000, cantidad: 1 },
      ]);
    });

    it('la suma del desglose siempre da el monto', () => {
      for (const monto of [10_000, 90_000, 470_000, 2_000_000]) {
        const total = desglosarBilletes(monto).reduce((s, g) => s + g.denominacion * g.cantidad, 0);
        expect(total).toBe(monto);
      }
    });
  });

  it('aplanar y agrupar son operaciones inversas', () => {
    const grupos = desglosarBilletes(270_000);
    expect(agruparBilletes(aplanarBilletes(grupos))).toEqual(grupos);
  });
});
