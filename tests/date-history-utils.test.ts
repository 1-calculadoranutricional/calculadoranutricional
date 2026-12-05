import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getLocalDateString,
  isValidDateString,
  parseDateString,
  formatDateReadable,
  formatMonthYearHeader,
  getMsUntilNextMidnight,
  construirClaveComida,
  desglosarClaveComida,
  generarGrillaMes
} from '../src/app/utils/date-history.utils.js';

describe('Date History Utils (node:test)', () => {
  it('formatea correctamente una fecha local en YYYY-MM-DD sin desfasaje UTC', () => {
    const d = new Date(2026, 11, 4, 23, 45, 0); // 4 de diciembre de 2026 a las 23:45 local
    const str = getLocalDateString(d);
    assert.equal(str, '2026-12-04');
  });

  it('valida formatos válidos e inválidos de YYYY-MM-DD', () => {
    assert.equal(isValidDateString('2026-12-04'), true);
    assert.equal(isValidDateString('2024-02-29'), true); // año bisiesto
    assert.equal(isValidDateString('2023-02-29'), false); // no bisiesto
    assert.equal(isValidDateString('2026-13-01'), false); // mes inválido
    assert.equal(isValidDateString('2026-00-10'), false);
    assert.equal(isValidDateString('invalid-date'), false);
    assert.equal(isValidDateString(''), false);
    assert.equal(isValidDateString('1850-01-01'), false); // fuera de rango (1900-2100)
  });

  it('parsea cadenas de fecha como fecha local a las 00:00:00', () => {
    const parsed = parseDateString('2026-12-04');
    assert.ok(parsed instanceof Date);
    assert.equal(parsed.getFullYear(), 2026);
    assert.equal(parsed.getMonth(), 11);
    assert.equal(parsed.getDate(), 4);
    assert.equal(parsed.getHours(), 0);
  });

  it('devuelve null al parsear fechas inválidas', () => {
    assert.equal(parseDateString('not-a-date'), null);
    assert.equal(parseDateString('2026-02-30'), null);
  });

  it('formatea fechas de manera legible en español', () => {
    const formattedHoy = formatDateReadable('2026-12-04', '2026-12-04');
    assert.equal(formattedHoy, 'Hoy, 4 de diciembre');

    const formattedOtro = formatDateReadable('2026-12-04', '2026-12-05');
    assert.ok(formattedOtro.includes('Viernes, 4 de diciembre de 2026'));
  });

  it('formatea el encabezado de mes y año', () => {
    const header = formatMonthYearHeader(2026, 11);
    assert.equal(header, 'Diciembre 2026');
  });

  it('calcula milisegundos positivos hasta la próxima medianoche local', () => {
    const now = new Date(2026, 11, 4, 14, 0, 0);
    const ms = getMsUntilNextMidnight(now);
    assert.ok(ms > 0);
    // Debe ser alrededor de 10 horas: 10 * 3600 * 1000 = 36_000_000 ms
    assert.ok(ms > 35_900_000 && ms < 36_100_000);
  });

  it('construye y desglosa claves de almacenamiento fechadas y legadas', () => {
    const claveFechada = construirClaveComida('usr_1', '2026-12-04', 'desayuno');
    assert.equal(claveFechada, 'usr_1-2026-12-04-desayuno');

    const desglosadaFechada = desglosarClaveComida(claveFechada);
    assert.deepEqual(desglosadaFechada, {
      userKey: 'usr_1',
      fecha: '2026-12-04',
      comida: 'desayuno',
      esFechada: true
    });

    const claveLegada = 'usr_1-almuerzo';
    const desglosadaLegada = desglosarClaveComida(claveLegada);
    assert.deepEqual(desglosadaLegada, {
      userKey: 'usr_1',
      comida: 'almuerzo',
      esFechada: false
    });
  });

  it('genera la grilla de mes con Lunes como primer día y múltiplos de 7 celdas', () => {
    // Diciembre 2026: 1 de dic 2026 es Martes.
    // Lunes previo debe ser 30 de Noviembre 2026.
    const grilla = generarGrillaMes(2026, 11, '2026-12-04', '2026-12-04');
    assert.equal(grilla.length % 7, 0);
    assert.ok(grilla.length >= 35);

    // Primera celda es 30 de noviembre
    assert.equal(grilla[0].diaNumero, 30);
    assert.equal(grilla[0].esMesActual, false);

    // Celda de 4 de diciembre está seleccionada y es hoy
    const celda4 = grilla.find(c => c.fechaStr === '2026-12-04');
    assert.ok(celda4);
    assert.equal(celda4.esMesActual, true);
    assert.equal(celda4.esHoy, true);
    assert.equal(celda4.esSeleccionada, true);
  });
});
