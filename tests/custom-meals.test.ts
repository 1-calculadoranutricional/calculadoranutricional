import test from 'node:test';
import assert from 'node:assert/strict';
import {
  actualizarCantidadItemComida,
  construirComidaPersonalizada,
  construirItemSuplementoManual,
  expandirItemsComidaPersonalizada,
  normalizarComidaPersonalizada,
  resumirComidaPersonalizada,
} from '../src/app/utils/custom-meal.utils';
import { calcularTotalesComida } from '../src/app/utils/nutrition.utils';
import { ComidaItem } from '../src/app/models/nutrition.model';

const HUEVO: ComidaItem = {
  alimento: {
    id: 'huevo_entero_cocido',
    nombre: 'Huevo entero cocido',
    categoria: 'Huevos',
    subcategoria: 'Huevo entero',
    composicion: {
      Agua: 74.62,
      Energía: 155,
      Proteínas: 12.58,
      Carbohidratos: 1.12,
      'Grasas totales': 10.61,
      'Vitamina C': 0,
    },
  },
  peso: 100,
};

const AVENA: ComidaItem = {
  alimento: {
    id: 'avena_arrollada',
    nombre: 'Avena arrollada',
    categoria: 'Cereales',
    subcategoria: 'Cereales de desayuno y copos',
    composicion: {
      Agua: 8.2,
      Energía: 389,
      Proteínas: 16.89,
      Carbohidratos: 66.27,
      'Grasas totales': 6.9,
    },
  },
  peso: 50,
};

test('construirItemSuplementoManual builds valid Vitamina C and protein supplement entries with solids/energy', () => {
  const vitC = construirItemSuplementoManual('Vitamina C', 500, 'mg');
  assert.equal(vitC.ok, true);
  if (vitC.ok) {
    assert.equal(vitC.item.alimento.esManual, true);
    assert.equal(vitC.item.alimento.displayManual, 'Vitamina C 500 mg');
    assert.equal(vitC.item.peso, 100);
    assert.equal(Object.keys(vitC.item.alimento.composicion)[0], 'Vitamina C');
    assert.equal(vitC.item.alimento.composicion['Vitamina C'], 500);
    assert.equal(vitC.item.alimento.composicion['Sólidos totales'], 0.5);
  }

  const vitD = construirItemSuplementoManual('Vitamina D', 25, 'µg');
  assert.equal(vitD.ok, true);
  if (vitD.ok) {
    assert.equal(vitD.item.alimento.displayManual, 'Vitamina D 25 µg');
    assert.equal(vitD.item.alimento.composicion['Vitamina D'], 25);
  }

  const whey = construirItemSuplementoManual('Proteínas', 25, 'g');
  assert.equal(whey.ok, true);
  if (whey.ok) {
    assert.equal(whey.item.alimento.composicion['Proteínas'], 25);
    assert.equal(whey.item.alimento.composicion['Energía'], 100);
    assert.equal(whey.item.alimento.composicion['Sólidos totales'], 25);
  }

  assert.equal(construirItemSuplementoManual('Sólidos totales', 10, 'g').ok, false);
  assert.equal(construirItemSuplementoManual('Vitamina C', 0, 'mg').ok, false);
  assert.equal(construirItemSuplementoManual('Vitamina C', 500, 'kcal').ok, false);
});

test('construirComidaPersonalizada combines foods and supplements, rejects invalid inputs, and computes accurate totals', () => {
  const emptyMeal = construirComidaPersonalizada({
    nombre: 'Vacío',
    etiqueta: 'Desayuno',
    items: [],
  });
  assert.equal(emptyMeal.ok, false);

  const vitC = construirItemSuplementoManual('Vitamina C', 500, 'mg');
  assert.equal(vitC.ok, true);
  if (!vitC.ok) return;

  const built = construirComidaPersonalizada({
    nombre: 'Desayuno proteico',
    etiqueta: 'Desayuno',
    items: [HUEVO, AVENA, vitC.item],
  });
  assert.equal(built.ok, true);
  if (!built.ok) return;

  assert.equal(built.comida.etiqueta, 'Desayuno');
  assert.equal(built.comida.items.length, 3);

  const resumen = resumirComidaPersonalizada(built.comida.items);
  assert.equal(resumen.cantidadItems, 3);
  assert.equal(resumen.cantidadAlimentos, 2);
  assert.equal(resumen.cantidadSuplementos, 1);
  assert.equal(resumen.pesoAlimentosG, 150);
  // 155 kcal (100g huevo) + 194.5 kcal (50g avena) = 349.5 -> rounded 350
  assert.equal(resumen.energiaKcal, 350);

  const expandidosExactos = expandirItemsComidaPersonalizada(built.comida);
  const totales = calcularTotalesComida(expandidosExactos);
  assert.equal(totales['Vitamina C'], 500);
  assert.ok(Math.abs((totales['Energía'] ?? 0) - 349.5) < 0.01);
  // Solids: (100 - 74.62) + (50 - 4.1) + 0.5 = 25.38 + 45.9 + 0.5 = 71.78
  assert.ok(Math.abs((totales['Sólidos totales'] ?? 0) - 71.78) < 0.05);

  const expandidosDobles = expandirItemsComidaPersonalizada(built.comida, 300);
  const totalesDobles = calcularTotalesComida(expandidosDobles);
  assert.equal(expandidosDobles[0].peso, 200);
  assert.equal(expandidosDobles[1].peso, 100);
  assert.equal(expandidosDobles[2].alimento.displayManual, 'Vitamina C 1000 mg');
  assert.equal(totalesDobles['Vitamina C'], 1000);
});

test('actualizarCantidadItemComida and normalizarComidaPersonalizada enforce safety and prototype guards', () => {
  const vitC = construirItemSuplementoManual('Vitamina C', 500, 'mg');
  assert.equal(vitC.ok, true);
  if (!vitC.ok) return;

  const updatedVit = actualizarCantidadItemComida(vitC.item, 1000);
  assert.equal(updatedVit.ok, true);
  if (updatedVit.ok) {
    assert.equal(updatedVit.item.alimento.displayManual, 'Vitamina C 1000 mg');
    assert.equal(updatedVit.item.alimento.composicion['Vitamina C'], 1000);
    assert.equal(updatedVit.item.alimento.composicion['Sólidos totales'], 1);
  }

  const updatedHuevo = actualizarCantidadItemComida(HUEVO, 150);
  assert.equal(updatedHuevo.ok, true);
  if (updatedHuevo.ok) {
    assert.equal(updatedHuevo.item.peso, 150);
  }

  assert.equal(actualizarCantidadItemComida(HUEVO, 1_000_001).ok, false);

  const rawUntrusted = JSON.parse(
    '{"id":"meal_x","nombre":"Cena segura","etiqueta":"Cena","items":[{"peso":120,"alimento":{"nombre":"Pollo","composicion":{"__proto__":999,"constructor":5,"Proteínas":30}}}]}',
  ) as unknown;
  const sanitized = normalizarComidaPersonalizada(rawUntrusted, 0);
  assert.ok(sanitized);
  assert.equal(sanitized.etiqueta, 'Cena');
  assert.equal(Object.hasOwn(sanitized.items[0].alimento.composicion, '__proto__'), false);
  assert.equal(Object.hasOwn(sanitized.items[0].alimento.composicion, 'constructor'), false);
  assert.equal(sanitized.items[0].alimento.composicion['Proteínas'], 30);

  assert.equal(normalizarComidaPersonalizada({ nombre: '', items: [HUEVO] }, 0), null);
  assert.equal(normalizarComidaPersonalizada({ nombre: 'Sin items', items: [] }, 0), null);
});
