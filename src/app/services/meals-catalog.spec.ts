import { TestBed } from '@angular/core/testing';
import foodsJson from '../../../public/assets/data/foods.json';
import { parseFoodsJson } from '../data/foods.data';
import {
  construirComidaPersonalizada,
  construirItemSuplementoManual,
  expandirItemsComidaPersonalizada,
  normalizarComidaPersonalizada,
} from '../utils/custom-meal.utils';
import { FoodsCatalog } from './foods-catalog';
import { MealsCatalog } from './meals-catalog';
import { NutritionStore } from './nutrition-store';

const ALIMENTOS = parseFoodsJson(foodsJson);

describe('Saved composite meals & MealsCatalog persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('builds composite meals with catalog foods and supplements, persists in localStorage, and supports update & delete', () => {
    TestBed.configureTestingModule({});
    const foodsCatalog = TestBed.inject(FoodsCatalog);
    foodsCatalog.setAlimentos(ALIMENTOS);
    const mealsCatalog = TestBed.inject(MealsCatalog);

    const arroz = ALIMENTOS.find((a) => a.id === 'arroz_blanco_cocido')!;
    const vitC = construirItemSuplementoManual('Vitamina C', 500, 'mg');
    expect(vitC.ok).toBe(true);
    if (!vitC.ok) return;

    const addRes = mealsCatalog.agregarComida({
      nombre: 'Almuerzo energético',
      etiqueta: 'Almuerzo',
      items: [{ alimento: arroz, peso: 200 }, vitC.item],
    });
    expect(addRes.ok).toBe(true);
    if (!addRes.ok) return;

    expect(mealsCatalog.comidas().length).toBe(1);
    expect(mealsCatalog.comidas()[0].etiqueta).toBe('Almuerzo');
    expect(mealsCatalog.comidas()[0].items.length).toBe(2);

    // Duplicate name rejected case-insensitively
    const dupRes = mealsCatalog.agregarComida({
      nombre: 'almuerzo energético',
      etiqueta: 'Cena',
      items: [{ alimento: arroz, peso: 100 }],
    });
    expect(dupRes.ok).toBe(false);

    // Update name and tag
    const updRes = mealsCatalog.actualizarComida(addRes.comida.id, {
      nombre: 'Almuerzo proteico',
      etiqueta: 'General',
      items: [{ alimento: arroz, peso: 150 }, vitC.item],
    });
    expect(updRes.ok).toBe(true);
    expect(mealsCatalog.comidas()[0].nombre).toBe('Almuerzo proteico');
    expect(mealsCatalog.comidas()[0].etiqueta).toBe('General');

    // Reload MealsCatalog from localStorage
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const reloaded = TestBed.inject(MealsCatalog);
    expect(reloaded.comidas().length).toBe(1);
    expect(reloaded.comidas()[0].nombre).toBe('Almuerzo proteico');
    expect(reloaded.comidas()[0].items[0].peso).toBe(150);
    expect(reloaded.comidas()[0].items[1].alimento.displayManual).toBe('Vitamina C 500 mg');

    expect(reloaded.eliminarComida(addRes.comida.id)).toBe(true);
    expect(reloaded.comidas().length).toBe(0);
  });

  it('rejects prototype-pollution keys and malformed meal payloads from localStorage', () => {
    const arroz = ALIMENTOS.find((a) => a.id === 'arroz_blanco_cocido')!;

    const parsedProto = JSON.parse(
      JSON.stringify({
        nombre: 'Comida segura',
        etiqueta: 'Desayuno',
        items: [
          null,
          { peso: -5, alimento: { nombre: 'Inválido', composicion: { Energía: 100 } } },
          {
            peso: 120,
            alimento: JSON.parse(
              '{"nombre":"Avena limpia","composicion":{"__proto__":99,"constructor":25,"Proteínas":12}}',
            ),
          },
        ],
      }),
    ) as unknown;

    const normalized = normalizarComidaPersonalizada(parsedProto, 0);
    expect(normalized).toBeTruthy();
    expect(normalized!.items.length).toBe(1);
    expect(
      Object.prototype.hasOwnProperty.call(normalized!.items[0].alimento.composicion, '__proto__'),
    ).toBe(false);
    expect(
      Object.prototype.hasOwnProperty.call(
        normalized!.items[0].alimento.composicion,
        'constructor',
      ),
    ).toBe(false);
    expect(normalized!.items[0].alimento.composicion['Proteínas']).toBe(12);

    localStorage.setItem(
      'calculadora_nutricional_custom_meals_v1',
      JSON.stringify([
        { nombre: '', items: [{ alimento: arroz, peso: 100 }] },
        { nombre: 'Sin items', items: [] },
        normalized,
      ]),
    );

    TestBed.configureTestingModule({});
    const mealsCatalog = TestBed.inject(MealsCatalog);
    expect(mealsCatalog.comidas().length).toBe(1);
    expect(mealsCatalog.comidas()[0].nombre).toBe('Comida segura');
  });

  it('expands saved meals proportionally and inserts items atomically into NutritionStore respecting 7-digit caps', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(NutritionStore);
    const arroz = ALIMENTOS.find((a) => a.id === 'arroz_blanco_cocido')!;
    const vitC = construirItemSuplementoManual('Vitamina C', 200, 'mg');
    expect(vitC.ok).toBe(true);
    if (!vitC.ok) return;

    const mealRes = construirComidaPersonalizada({
      nombre: 'Combo prueba',
      etiqueta: 'Desayuno',
      items: [{ alimento: arroz, peso: 100 }, vitC.item],
    });
    expect(mealRes.ok).toBe(true);
    if (!mealRes.ok) return;

    // Proportional scaling to 200 g of food doubles both rice (200 g) and Vitamin C (400 mg)
    const scaled = expandirItemsComidaPersonalizada(mealRes.comida, 200);
    const insertRes = store.agregarItemsDeComida('Desayuno', scaled, mealRes.comida.nombre);
    expect(insertRes.ok).toBe(true);
    expect(store.obtenerItemsComida('Desayuno').length).toBe(2);
    expect(store.calcularComida('Desayuno')['Vitamina C']).toBeCloseTo(400, 1);

    // Atomic overflow check: if second item pushes nutrient past MAX_NUTRIENTE_TOTAL, neither item is added
    const overflowRes = store.agregarItemsDeComida(
      'Desayuno',
      [
        { alimento: arroz, peso: 50 },
        {
          alimento: { nombre: 'Concentrado extremo', composicion: { Energía: 9_999_999 } },
          peso: 200,
        },
      ],
      'Combo excesivo',
    );
    expect(overflowRes.ok).toBe(false);
    expect(store.obtenerItemsComida('Desayuno').length).toBe(2);
  });
});
