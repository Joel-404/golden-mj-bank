import { CopPipe } from './cop.pipe';

describe('CopPipe', () => {
  const pipe = new CopPipe();

  it('formatea pesos con punto de miles', () => {
    expect(pipe.transform(600000)).toBe('$600.000');
  });

  it('agrega el signo según el tipo de movimiento', () => {
    expect(pipe.transform(45000, 'salida')).toBe('- $45.000');
    expect(pipe.transform(200000, 'entrada')).toBe('+ $200.000');
  });
});
