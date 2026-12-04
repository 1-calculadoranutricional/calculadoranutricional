import { calcularEdadDesdeTexto, dividirNombrePerfil, soloLetras } from './nutrition.utils';

describe('Profile pure helpers', () => {
  it('computes valid ages from DD/MM/YYYY and rejects impossible calendar dates', () => {
    const today = new Date();
    const pastYear = today.getFullYear() - 28;
    const fechaValida = `01/01/${pastYear}`;
    expect(calcularEdadDesdeTexto(fechaValida)).toBe(28);

    // Non-leap Feb 29, Feb 31, month 13, invalid format, and future years must return null
    expect(calcularEdadDesdeTexto('29/02/2023')).toBeNull();
    expect(calcularEdadDesdeTexto('31/02/2000')).toBeNull();
    expect(calcularEdadDesdeTexto('10/13/2000')).toBeNull();
    expect(calcularEdadDesdeTexto('1997-01-14')).toBeNull();
    expect(calcularEdadDesdeTexto(`01/01/${today.getFullYear() + 5}`)).toBeNull();
    expect(calcularEdadDesdeTexto('')).toBeNull();
  });

  it('strips non-letter characters cleanly while preserving Spanish accents and spaces', () => {
    expect(soloLetras('Sofía Pérez 123!')).toBe('Sofía Pérez ');
    expect(soloLetras('María-José 🧑‍⚕️')).toBe('MaríaJosé ');
    expect(soloLetras('__proto__')).toBe('proto');
  });

  it('splits profile names into single-line first name and surname below', () => {
    expect(dividirNombrePerfil('Alejandro Díaz')).toEqual({
      nombrePrincipal: 'Alejandro',
      apellido: 'Díaz',
    });
    expect(dividirNombrePerfil('  Mariana   Suárez ')).toEqual({
      nombrePrincipal: 'Mariana',
      apellido: 'Suárez',
    });
    expect(dividirNombrePerfil('Luciana')).toEqual({
      nombrePrincipal: 'Luciana',
      apellido: '',
    });
  });
});
