import { TestBed } from '@angular/core/testing';
import foodsJson from '../../../public/assets/data/foods.json';
import {
  construirAlimentoPersonalizado,
  normalizarAlimento,
  parseFoodsJson,
} from '../data/foods.data';
import { resolverNombreNutriente } from '../data/nutrients.data';
import { FoodsCatalog } from './foods-catalog';
import { NutritionStore } from './nutrition-store';

describe('Custom foods & FoodsCatalog persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('normalizes portion nutrition facts to 100 g and validates constraints', () => {
    const missingName = construirAlimentoPersonalizado({
      nombre: '   ',
      categoria: 'Lácteos',
      porcionReferenciaG: 26,
      composicionPorPorcion: { Proteínas: 6.7 },
    });
    expect(missingName.ok).toBe(false);

    const missingCat = construirAlimentoPersonalizado({
      nombre: 'Leche en polvo',
      categoria: '',
      porcionReferenciaG: 26,
      composicionPorPorcion: { Proteínas: 6.7 },
    });
    expect(missingCat.ok).toBe(false);

    const tooMuchWater = construirAlimentoPersonalizado({
      nombre: 'Agua extra',
      categoria: 'Bebidas',
      porcionReferenciaG: 50,
      composicionPorPorcion: { Agua: 55 },
    });
    expect(tooMuchWater.ok).toBe(false);

    const validMilk = construirAlimentoPersonalizado({
      nombre: 'Leche en polvo fortificada',
      categoria: 'Lácteos',
      subcategoria: 'Leches',
      porcionReferenciaG: 25,
      composicionPorPorcion: {
        Agua: 0.75,
        Proteínas: 6.5,
        Carbohidratos: 9.5,
        'Grasas totales': 6.5,
        'Calcio (Ca)': 250,
        'Vitamina D': 2.5,
      },
    });
    expect(validMilk.ok).toBe(true);
    if (validMilk.ok) {
      expect(validMilk.alimento.esPersonalizado).toBe(true);
      expect(validMilk.alimento.subcategoria).toBe('Leches');
      expect(validMilk.alimento.composicion['Agua']).toBeCloseTo(3, 2);
      expect(validMilk.alimento.composicion['Proteínas']).toBeCloseTo(26, 2);
      expect(validMilk.alimento.composicion['Carbohidratos']).toBeCloseTo(38, 2);
      expect(validMilk.alimento.composicion['Grasas totales']).toBeCloseTo(26, 2);
      expect(validMilk.alimento.composicion['Calcio (Ca)']).toBeCloseTo(1000, 2);
      expect(validMilk.alimento.composicion['Vitamina D']).toBeCloseTo(10, 2);
      // Auto-calculated energy: 26*4 + 38*4 + 26*9 = 104 + 152 + 234 = 490 kcal
      expect(validMilk.alimento.composicion['Energía']).toBeCloseTo(490, 2);
    }

    const aminoOverProtein = construirAlimentoPersonalizado({
      nombre: 'Proteína inflada',
      categoria: 'Suplementos nutricionales',
      porcionReferenciaG: 100,
      composicionPorPorcion: {
        Proteínas: 10,
        Leucina: 12000, // 12 g > 10 g
      },
    });
    expect(aminoOverProtein.ok).toBe(false);

    const fibSugOverCarbs = construirAlimentoPersonalizado({
      nombre: 'Barra imposible',
      categoria: 'Cereales',
      porcionReferenciaG: 100,
      composicionPorPorcion: {
        Carbohidratos: 20,
        'Fibra total': 12,
        'Azúcares añadidos': 12,
      },
    });
    expect(fibSugOverCarbs.ok).toBe(false);

    const lipidOverFat = construirAlimentoPersonalizado({
      nombre: 'Aceite imposible',
      categoria: 'Grasas y aceites',
      porcionReferenciaG: 100,
      composicionPorPorcion: {
        'Grasas totales': 10,
        'Grasas saturadas': 6,
        'Omega 6 (ácido linoleico)': 5,
      },
    });
    expect(lipidOverFat.ok).toBe(false);

    const overMass = construirAlimentoPersonalizado({
      nombre: 'Masa imposible',
      categoria: 'Cereales',
      porcionReferenciaG: 100,
      composicionPorPorcion: {
        Agua: 50,
        Carbohidratos: 60,
      },
    });
    expect(overMass.ok).toBe(false);

    const badSubcat = construirAlimentoPersonalizado({
      nombre: 'Subcategoría cruzada',
      categoria: 'Frutas',
      subcategoria: 'Vacuno',
      porcionReferenciaG: 100,
      composicionPorPorcion: { Energía: 50 },
    });
    expect(badSubcat.ok).toBe(false);

    const fiberAdjustedFood = construirAlimentoPersonalizado({
      nombre: 'Avena integral',
      categoria: 'Cereales',
      subcategoria: 'Cereales de desayuno y copos',
      porcionReferenciaG: 100,
      composicionPorPorcion: {
        Proteínas: 10,
        Carbohidratos: 60,
        'Fibra total': 10,
        'Grasas totales': 5,
      },
    });
    expect(fiberAdjustedFood.ok).toBe(true);
    if (fiberAdjustedFood.ok) {
      // 10*4 + (60-10)*4 + 10*2 + 5*9 = 40 + 200 + 20 + 45 = 305 kcal
      expect(fiberAdjustedFood.alimento.composicion['Energía']).toBeCloseTo(305, 2);
    }
  });

  it('persists custom foods in localStorage, rejects duplicate names, and supports update & delete', () => {
    TestBed.configureTestingModule({});
    const catalog = TestBed.inject(FoodsCatalog);
    catalog.setAlimentos(parseFoodsJson(foodsJson));

    const addRes = catalog.agregarAlimentoPersonalizado({
      nombre: 'Leche en polvo fortificada',
      categoria: 'Lácteos',
      subcategoria: 'Leches',
      porcionReferenciaG: 100,
      composicionPorPorcion: {
        Agua: 3,
        Energía: 496,
        Proteínas: 26,
        Carbohidratos: 38,
        'Grasas totales': 26,
        'Calcio (Ca)': 950,
      },
    });
    expect(addRes.ok).toBe(true);
    if (!addRes.ok) return;

    expect(catalog.alimentosPersonalizados().length).toBe(1);
    expect(catalog.alimentos().some((a) => a.nombre === 'Leche en polvo fortificada')).toBe(true);

    const dupCustom = catalog.agregarAlimentoPersonalizado({
      nombre: 'leche en polvo fortificada',
      categoria: 'Lácteos',
      composicionPorPorcion: { Energía: 400 },
    });
    expect(dupCustom.ok).toBe(false);

    const dupBase = catalog.agregarAlimentoPersonalizado({
      nombre: 'Arroz blanco cocido',
      categoria: 'Cereales',
      composicionPorPorcion: { Energía: 130 },
    });
    expect(dupBase.ok).toBe(false);

    const updRes = catalog.actualizarAlimentoPersonalizado(addRes.alimento.id!, {
      nombre: 'Leche en polvo entera fortificada',
      categoria: 'Lácteos',
      subcategoria: 'Leches',
      porcionReferenciaG: 100,
      composicionPorPorcion: {
        Agua: 3,
        Energía: 500,
        Proteínas: 26.5,
      },
    });
    expect(updRes.ok).toBe(true);
    expect(catalog.alimentosPersonalizados()[0].nombre).toBe('Leche en polvo entera fortificada');
    expect(catalog.alimentosPersonalizados()[0].subcategoria).toBe('Leches');

    // Simulate page reload with fresh TestBed instance reading localStorage
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const reloadedCatalog = TestBed.inject(FoodsCatalog);
    expect(reloadedCatalog.alimentosPersonalizados().length).toBe(1);
    expect(reloadedCatalog.alimentosPersonalizados()[0].nombre).toBe(
      'Leche en polvo entera fortificada',
    );
    expect(reloadedCatalog.alimentosPersonalizados()[0].subcategoria).toBe('Leches');
    expect(reloadedCatalog.alimentosPersonalizados()[0].composicion['Energía']).toBe(500);

    const deleted = reloadedCatalog.eliminarAlimentoPersonalizado(addRes.alimento.id!);
    expect(deleted).toBe(true);
    expect(reloadedCatalog.alimentosPersonalizados().length).toBe(0);
  });

  it('hardens deserialization against malformed localStorage items, prototype keys, and excessive name lengths', () => {
    expect(resolverNombreNutriente('constructor')).toBe('constructor');
    expect(resolverNombreNutriente('toString')).toBe('toString');

    const tooLong = construirAlimentoPersonalizado({
      nombre: 'A'.repeat(121),
      categoria: 'Cereales',
      composicionPorPorcion: { Energía: 100 },
    });
    expect(tooLong.ok).toBe(false);

    const parsedProto = JSON.parse(
      '{"nombre":"Alimento Seguro","composicion":{"__proto__":99,"constructor":50,"Energía":120}}',
    ) as unknown;
    const normalized = normalizarAlimento(parsedProto, 0);
    expect(Object.prototype.hasOwnProperty.call(normalized.composicion, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(normalized.composicion, 'constructor')).toBe(false);
    expect(normalized.composicion['Energía']).toBe(120);

    localStorage.setItem(
      'calculadora_nutricional_state_v2',
      JSON.stringify({
        vdr: { __proto__: 999, constructor: 50, Energía: 2100 },
        distribucionVDR: { __proto__: 100, Desayuno: 25, Almuerzo: 25, Merienda: 25, Cena: 25 },
        datosComidas: {
          Desayuno: [
            null,
            { peso: -10, alimento: { nombre: 'Negativo', composicion: { Energía: 100 } } },
            { peso: '100', alimento: { nombre: 'StringPeso', composicion: { Energía: 100 } } },
            {
              peso: 150,
              alimento: JSON.parse(
                '{"nombre":"Avena Segura","composicion":{"__proto__":40,"prototype":20,"Energía":380}}',
              ),
            },
          ],
          Almuerzo: 'invalid-array',
        },
      }),
    );

    TestBed.configureTestingModule({});
    const store = TestBed.inject(NutritionStore);
    expect(store.vdr()['Energía']).toBe(2100);
    expect(Object.prototype.hasOwnProperty.call(store.vdr(), '__proto__')).toBe(false);
    expect(store.datosComidas()['Almuerzo']).toEqual([]);
    const desayuno = store.datosComidas()['Desayuno'];
    expect(desayuno.length).toBe(1);
    expect(desayuno[0].alimento.nombre).toBe('Avena Segura');
    expect(desayuno[0].peso).toBe(150);
    expect(Object.prototype.hasOwnProperty.call(desayuno[0].alimento.composicion, '__proto__')).toBe(
      false,
    );
    expect(desayuno[0].alimento.composicion['Energía']).toBe(380);
  });
});
