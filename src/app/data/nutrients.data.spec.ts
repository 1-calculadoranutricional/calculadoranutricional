import { TestBed } from '@angular/core/testing';
import foodsJson from '../../../public/assets/data/foods.json';
import { parseFoodsJson } from './foods.data';
import {
  CATEGORIAS,
  NUTRIENTES,
  NUTRIENTES_PLANOS,
  NUTRIENTES_POR_ID,
  resolverNombreNutriente,
} from './nutrients.data';
import { FoodsCatalog } from '../services/foods-catalog';
import { calcularTotalesComida } from '../utils/nutrition.utils';

describe('NUTRIENTES & JSON migration', () => {
  it('loads nutrients.json with Peso Total, Principales (4 macros/energy), and 58 total entries', () => {
    expect(Array.isArray(NUTRIENTES['Peso Total'])).toBe(true);
    const pesoTotal = NUTRIENTES['Peso Total'] as { id: string; nombre: string; unidad: string }[];
    expect(pesoTotal.map((n) => n.nombre)).toEqual(['Agua', 'Sólidos totales']);

    // 2 (Peso Total) + 27 (Macronutrientes) + 29 (Micronutrientes) = 58
    expect(NUTRIENTES_PLANOS.length).toBe(58);

    const ids = NUTRIENTES_PLANOS.map((n) => n.id);
    expect(ids.every((id) => typeof id === 'string' && id.length > 0)).toBe(true);
    expect(new Set(ids).size).toBe(NUTRIENTES_PLANOS.length);
    expect(NUTRIENTES_POR_ID['energia']?.nombre).toBe('Energía');
    expect(NUTRIENTES_POR_ID['carbohidratos']?.nombre).toBe('Carbohidratos');
    expect(NUTRIENTES_POR_ID['fibra_total']?.nombre).toBe('Fibra total');
    expect(NUTRIENTES_POR_ID['grasas_totales']?.nombre).toBe('Grasas totales');
    expect(NUTRIENTES_POR_ID['proteinas']?.nombre).toBe('Proteínas');
    expect(NUTRIENTES_POR_ID['ara']?.nombre).toBe('ARA (ácido araquidónico)');
    expect(NUTRIENTES_POR_ID['l_carnitina']?.nombre).toBe('L-Carnitina');
    expect(NUTRIENTES_POR_ID['mioinositol']?.nombre).toBe('Mioinositol');
    expect(resolverNombreNutriente('vitamina_b9')).toBe('Vitamina B9 (folato)');
  });

  it('orders Macronutrientes with amino acids first, grasas totales penultimate, and carbohidratos last', () => {
    const macros = NUTRIENTES['Macronutrientes'] as Record<string, unknown>;
    expect(Object.keys(macros)).toEqual([
      'Principales',
      'Componentes de proteínas',
      'Componentes de grasas totales',
      'Componentes de carbohidratos',
    ]);
    const principales = macros['Principales'] as { nombre: string; unidad: string }[];
    expect(principales.map((n) => n.nombre)).toEqual([
      'Energía',
      'Proteínas',
      'Carbohidratos',
      'Grasas totales',
    ]);
    expect(
      Object.keys(macros['Componentes de proteínas'] as Record<string, unknown>),
    ).toEqual(['Aminoácidos esenciales', 'Aminoácidos condicionalmente esenciales']);
    expect(
      Object.keys(macros['Componentes de grasas totales'] as Record<string, unknown>),
    ).toEqual(['Ácidos grasos esenciales', 'Ácidos grasos condicionalmente esenciales']);
    expect(
      (macros['Componentes de carbohidratos'] as { nombre: string }[]).map((n) => n.nombre),
    ).toEqual(['Fibra total']);

    const micros = NUTRIENTES['Micronutrientes'] as Record<string, unknown>;
    expect(Object.keys(micros)).toEqual([
      'Vitaminas',
      'Minerales',
      'Nutrientes condicionalmente esenciales tipo vitamina',
      'Nutriente esencial tipo vitamina',
    ]);
    expect(Object.keys(micros['Vitaminas'] as Record<string, unknown>)).toEqual([
      'Vitaminas liposolubles',
      'Vitaminas hidrosolubles',
    ]);
    expect(Object.keys(micros['Minerales'] as Record<string, unknown>)).toEqual([
      'Macrominerales',
      'Oligoelementos',
    ]);
    expect(
      Array.isArray(micros['Nutrientes condicionalmente esenciales tipo vitamina']),
    ).toBe(true);
    expect(Array.isArray(micros['Nutriente esencial tipo vitamina'])).toBe(true);
  });

  it('includes all essential and conditionally essential items across all ages and pathologies with consistent descriptions', () => {
    const nombres = new Set(NUTRIENTES_PLANOS.map((n) => n.nombre));

    const condicionalesIncluidos = [
      'Arginina',
      'Cisteína',
      'Glutamina',
      'Glicina',
      'Prolina',
      'Serina',
      'Taurina',
      'Tirosina',
      'ARA (ácido araquidónico)',
      'EPA (ácido eicosapentaenoico)',
      'DHA (ácido docosahexaenoico)',
      'L-Carnitina',
      'Mioinositol',
    ];
    for (const inc of condicionalesIncluidos) {
      expect(nombres.has(inc)).toBe(true);
    }

    expect(nombres.has('Energía')).toBe(true);
    expect(nombres.has('Proteínas')).toBe(true);
    expect(nombres.has('Carbohidratos')).toBe(true);
    expect(nombres.has('Fibra total')).toBe(true);
    expect(nombres.has('Grasas totales')).toBe(true);
    expect(nombres.has('Vitamina B9 (folato)')).toBe(true);
    expect(nombres.has('Cloruro (Cl)')).toBe(true);
    expect(nombres.has('Colina')).toBe(true);

    for (const n of NUTRIENTES_PLANOS) {
      expect(n.descripcion.trim().length).toBeGreaterThan(30);
      expect(n.descripcion).not.toMatch(/\ben el adulto\b/i);
    }

    const ara = NUTRIENTES_PLANOS.find((n) => n.nombre === 'ARA (ácido araquidónico)');
    const epa = NUTRIENTES_PLANOS.find((n) => n.nombre === 'EPA (ácido eicosapentaenoico)');
    const dha = NUTRIENTES_PLANOS.find((n) => n.nombre === 'DHA (ácido docosahexaenoico)');
    expect(ara?.unidad).toBe('mg');
    expect(epa?.unidad).toBe('mg');
    expect(dha?.unidad).toBe('mg');

    const colina = NUTRIENTES_PLANOS.find((n) => n.nombre === 'Colina');
    expect(colina?.niveles).toEqual(['Micronutrientes', 'Nutriente esencial tipo vitamina']);

    const carnitina = NUTRIENTES_PLANOS.find((n) => n.nombre === 'L-Carnitina');
    const mioinositol = NUTRIENTES_PLANOS.find((n) => n.nombre === 'Mioinositol');
    expect(carnitina?.niveles).toEqual([
      'Micronutrientes',
      'Nutrientes condicionalmente esenciales tipo vitamina',
    ]);
    expect(mioinositol?.niveles).toEqual([
      'Micronutrientes',
      'Nutrientes condicionalmente esenciales tipo vitamina',
    ]);
  });

  it('parses foods.json, resolves stable nutrient IDs, and rejects malformed records', () => {
    const alimentos = parseFoodsJson(foodsJson);
    expect(alimentos.length).toBe(10);
    expect(CATEGORIAS.length).toBe(14);
    expect(CATEGORIAS).toContain('Legumbres');
    expect(CATEGORIAS).toContain('Pescados y mariscos');
    expect(CATEGORIAS).toContain('Frutos secos y semillas');
    expect(alimentos.every((a) => !a.categoria || CATEGORIAS.includes(a.categoria))).toBe(true);

    const huevo = alimentos[0];
    expect(huevo.nombre).toBe('Huevo entero crudo');
    expect(huevo.composicion['Agua']).toBeCloseTo(76.15, 2);
    expect(huevo.composicion['Energía']).toBeCloseTo(143, 2);
    expect(huevo.composicion['Proteínas']).toBeCloseTo(12.56, 2);
    expect(huevo.composicion['Carbohidratos']).toBeCloseTo(0.72, 2);
    expect(huevo.composicion['Grasas totales']).toBeCloseTo(9.51, 2);
    expect(huevo.composicion['Colina']).toBeCloseTo(293.8, 2);
    expect(huevo.composicion['Yodo (I)']).toBeCloseTo(49.2, 2);
    expect(huevo.composicion['Molibdeno (Mo)']).toBeUndefined();
    expect(huevo.composicion['L-Carnitina']).toBeUndefined();

    const totales = calcularTotalesComida([{ alimento: huevo, peso: 100 }], false);
    expect(totales['Agua']).toBeCloseTo(76.15, 2);
    expect(totales['Sólidos totales']).toBeCloseTo(23.85, 2);
    expect(totales['Proteínas']).toBeCloseTo(12.56, 2);
    expect(totales['Carbohidratos']).toBeCloseTo(0.72, 2);
    expect(totales['Grasas totales']).toBeCloseTo(9.51, 2);
    expect(totales['Energía']).toBeCloseTo(143, 2);
    expect(totales['Leucina']).toBeCloseTo(1086, 2);
    expect(totales['DHA (ácido docosahexaenoico)']).toBeCloseTo(58, 2);
    expect(totales['Colina']).toBeCloseTo(293.8, 2);

    // Raw id-keyed food composition is also resolved inside calcularTotalesComida
    const totalesRaw = calcularTotalesComida(
      [
        {
          alimento: {
            nombre: 'Raw ID food',
            composicion: { agua: 80, energia: 50, proteinas: 5 },
          },
          peso: 100,
        },
      ],
      false,
    );
    expect(totalesRaw['Agua']).toBeCloseTo(80, 2);
    expect(totalesRaw['Sólidos totales']).toBeCloseTo(20, 2);
    expect(totalesRaw['Energía']).toBeCloseTo(50, 2);
    expect(totalesRaw['Proteínas']).toBeCloseTo(5, 2);

    expect(() => parseFoodsJson({})).toThrow();
    expect(() => parseFoodsJson([{ nombre: '', composicion: {} }])).toThrow();
    expect(() =>
      parseFoodsJson([{ nombre: 'Bad', composicion: { agua: -5 } }]),
    ).toThrow();
  });

  it('loads foods.json asynchronously in FoodsCatalog with error recovery', async () => {
    const originalFetch = globalThis.fetch;
    let shouldFail = true;

    globalThis.fetch = (async () => {
      if (shouldFail) {
        return new Response('Server Error', { status: 500 });
      }
      return new Response(JSON.stringify(foodsJson), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    try {
      TestBed.configureTestingModule({});
      const catalog = TestBed.inject(FoodsCatalog);

      await catalog.cargarAlimentos();
      expect(catalog.cargado()).toBe(false);
      expect(catalog.error()).toBe('No se pudo cargar la base de alimentos.');
      expect(catalog.alimentos().length).toBe(0);

      shouldFail = false;
      await catalog.cargarAlimentos(true);
      expect(catalog.cargado()).toBe(true);
      expect(catalog.error()).toBeNull();
      expect(catalog.alimentos().length).toBe(10);
      expect(catalog.alimentos()[0].composicion['Energía']).toBe(143);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
