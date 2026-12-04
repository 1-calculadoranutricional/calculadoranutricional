import test from 'node:test';
import assert from 'node:assert/strict';
import { COLORES_VDR } from '../src/app/data/nutrients.data';
import {
  calcularEdadDesdeTexto,
  calcularTotalesComida,
  convertir,
  dividirNombrePerfil,
  evaluarMetaOLimite,
  soloLetras,
} from '../src/app/utils/nutrition.utils';

test('calcularEdadDesdeTexto parses valid DD/MM/YYYY dates and rejects invalid calendar dates', () => {
  const today = new Date();
  const pastYear = today.getFullYear() - 29;
  assert.equal(calcularEdadDesdeTexto(`01/01/${pastYear}`), 29);

  // Impossible calendar rollover dates & future years must yield null
  assert.equal(calcularEdadDesdeTexto('29/02/2023'), null);
  assert.equal(calcularEdadDesdeTexto('31/04/2020'), null);
  assert.equal(calcularEdadDesdeTexto('14/13/1997'), null);
  assert.equal(calcularEdadDesdeTexto('1997-01-14'), null);
  assert.equal(calcularEdadDesdeTexto(`01/01/${today.getFullYear() + 2}`), null);
});

test('soloLetras keeps Unicode letters and spaces while stripping digits and symbols', () => {
  assert.equal(soloLetras('Ana Sofía 2026!'), 'Ana Sofía ');
  assert.equal(soloLetras('Beto-🥗'), 'Beto');
  assert.equal(soloLetras('__proto__'), 'proto');
});

test('dividirNombrePerfil splits first name and surname onto separate parts cleanly', () => {
  assert.deepEqual(dividirNombrePerfil('Alejandro Díaz'), {
    nombrePrincipal: 'Alejandro',
    apellido: 'Díaz',
  });
  assert.deepEqual(dividirNombrePerfil('  Agustín   Díaz  '), {
    nombrePrincipal: 'Agustín',
    apellido: 'Díaz',
  });
  assert.deepEqual(dividirNombrePerfil('Ana María Gómez'), {
    nombrePrincipal: 'Ana',
    apellido: 'María Gómez',
  });
  assert.deepEqual(dividirNombrePerfil('Valentina'), {
    nombrePrincipal: 'Valentina',
    apellido: '',
  });
  assert.deepEqual(dividirNombrePerfil('123!'), {
    nombrePrincipal: '',
    apellido: '',
  });
});

test('convertir transforms metric mass/energy/volume units accurately', () => {
  assert.equal(convertir(1000, 'mg', 'g'), 1);
  assert.equal(convertir(1, 'g', 'mg'), 1000);
  assert.ok(Math.abs(convertir(100, 'kcal', 'kJ') - 418.4) < 1e-9);
  assert.equal(convertir(500, 'ml', 'L', 'Agua'), 0.5);
});

test('calcularTotalesComida derives solidos_totales dynamically as peso minus water', () => {
  const totales = calcularTotalesComida([
    {
      peso: 200,
      alimento: {
        nombre: 'Arroz cocido',
        composicion: {
          Energía: 130,
          Agua: 68.4,
          Proteínas: 2.7,
        },
      },
    },
  ]);

  assert.equal(totales['Energía'], 260);
  assert.equal(totales['Agua'], 136.8);
  assert.ok(Math.abs((totales['Sólidos totales'] ?? 0) - 63.2) < 0.001);
});

test('evaluarMetaOLimite enforces clinical zero-limit alerts and VDR targets', () => {
  const exceededZero = evaluarMetaOLimite(0.5, 0, 25, false, true);
  assert.equal(exceededZero.color, COLORES_VDR.rojo);
  assert.equal(exceededZero.porcTxt, 'Excedido');
  assert.equal(exceededZero.icono, '❌');

  const safeZero = evaluarMetaOLimite(0, 0, 25, false, true);
  assert.equal(safeZero.color, COLORES_VDR.verde);
  assert.equal(safeZero.porcTxt, '0.0%');
  assert.equal(safeZero.icono, '✔️');
});
