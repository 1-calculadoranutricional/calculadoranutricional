import { TestBed } from '@angular/core/testing';
import foodsJson from '../../../public/assets/data/foods.json';
import { parseFoodsJson } from './foods.data';
import {
  CATEGORIAS,
  CATEGORIAS_ESTRUCTURA,
  esNutrienteLimite,
  esNutrienteSodio,
  migrarMapaNutrientesLegacy,
  NUTRIENTES,
  NUTRIENTES_LEGACY_ELIMINADOS,
  NUTRIENTES_PLANOS,
  NUTRIENTES_POR_ID,
  resolverNombreNutriente,
  SUBCATEGORIAS_POR_CATEGORIA,
} from './nutrients.data';
import { FoodsCatalog } from '../services/foods-catalog';
import { calcularTotalesComida } from '../utils/nutrition.utils';

describe('NUTRIENTES & JSON migration (51 nutrients)', () => {
  it('loads nutrients.json with Peso Total, Principales (4 macros/energy), and 51 total entries', () => {
    expect(Array.isArray(NUTRIENTES['Peso Total'])).toBe(true);
    const pesoTotal = NUTRIENTES['Peso Total'] as { id: string; nombre: string; unidad: string }[];
    expect(pesoTotal.map((n) => n.nombre)).toEqual(['Agua', 'Sólidos totales']);

    // 2 (Peso Total) + 17 (Macronutrientes) + 27 (Micronutrientes) + 5 (Nutrientes no esenciales) = 51
    expect(NUTRIENTES_PLANOS.length).toBe(51);

    const ids = NUTRIENTES_PLANOS.map((n) => n.id);
    expect(ids.every((id) => typeof id === 'string' && id.length > 0)).toBe(true);
    expect(new Set(ids).size).toBe(NUTRIENTES_PLANOS.length);
    expect(NUTRIENTES_POR_ID['energia']?.nombre).toBe('Energía');
    expect(NUTRIENTES_POR_ID['carbohidratos']?.nombre).toBe('Carbohidratos');
    expect(NUTRIENTES_POR_ID['fibra_total']?.nombre).toBe('Fibra total');
    expect(NUTRIENTES_POR_ID['grasas_totales']?.nombre).toBe('Grasas totales');
    expect(NUTRIENTES_POR_ID['proteinas']?.nombre).toBe('Proteínas');
    expect(NUTRIENTES_POR_ID['metionina_cisteina']?.nombre).toBe('Metionina + Cisteína');
    expect(NUTRIENTES_POR_ID['fenilalanina_tirosina']?.nombre).toBe('Fenilalanina + Tirosina');
    expect(NUTRIENTES_POR_ID['epa_dha']?.nombre).toBe('EPA + DHA');
    expect(resolverNombreNutriente('vitamina_b9')).toBe('Vitamina B9 (folato)');
    expect(esNutrienteSodio('sodio')).toBe(true);
    expect(esNutrienteSodio('Sodio (Na)')).toBe(true);
  });

  it('orders Macronutrientes, Micronutrientes, and Nutrientes no esenciales cleanly under official DRI/WHO criteria', () => {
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
    ).toEqual(['Aminoácidos esenciales']);
    expect(
      Object.keys(macros['Componentes de grasas totales'] as Record<string, unknown>),
    ).toEqual(['Ácidos grasos esenciales', 'Ácidos grasos omega-3 de cadena larga']);
    expect(
      (macros['Componentes de carbohidratos'] as { nombre: string }[]).map((n) => n.nombre),
    ).toEqual(['Fibra total']);

    const micros = NUTRIENTES['Micronutrientes'] as Record<string, unknown>;
    expect(Object.keys(micros)).toEqual([
      'Vitaminas',
      'Minerales',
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
    expect(Array.isArray(micros['Nutriente esencial tipo vitamina'])).toBe(true);

    const noEsenciales = NUTRIENTES['Nutrientes no esenciales'] as Record<string, unknown>;
    expect(Object.keys(noEsenciales)).toEqual([
      'Lípidos con límite máximo',
      'Azúcares con límite máximo',
      'Alcohol y estimulantes',
    ]);
    expect(esNutrienteLimite('Grasas saturadas')).toBe(true);
    expect(esNutrienteLimite('Grasas trans')).toBe(true);
    expect(esNutrienteLimite('Azúcares añadidos')).toBe(true);
    expect(esNutrienteLimite('Alcohol (etanol)')).toBe(true);
    expect(esNutrienteLimite('Cafeína')).toBe(true);
    expect(esNutrienteLimite('Sodio (Na)')).toBe(false);
  });

  it('includes all official DRI/EFSA/WHO nutrients, excludes pruned non-DRI entries, and supports legacy migration', () => {
    const nombres = new Set(NUTRIENTES_PLANOS.map((n) => n.nombre));

    const incluidosOficiales = [
      'Metionina + Cisteína',
      'Fenilalanina + Tirosina',
      'EPA + DHA',
      'Omega 3 (ácido alfa-linolénico)',
      'Omega 6 (ácido linoleico)',
      'Energía',
      'Proteínas',
      'Carbohidratos',
      'Fibra total',
      'Grasas totales',
      'Vitamina B9 (folato)',
      'Cloruro (Cl)',
      'Colina',
    ];
    for (const inc of incluidosOficiales) {
      expect(nombres.has(inc)).toBe(true);
    }

    const eliminados = [
      'Arginina',
      'Glutamina',
      'Glicina',
      'Prolina',
      'Serina',
      'Taurina',
      'L-Carnitina',
      'Mioinositol',
      'ARA (ácido araquidónico)',
      'Colesterol',
      'Grasas monoinsaturadas',
      'Grasas poliinsaturadas totales',
      'Azúcares totales',
      'Fructosa',
      'Purinas',
      'Oxalatos',
    ];
    for (const del of eliminados) {
      expect(nombres.has(del)).toBe(false);
      expect(NUTRIENTES_LEGACY_ELIMINADOS.has(del)).toBe(true);
    }

    for (const n of NUTRIENTES_PLANOS) {
      expect(n.descripcion.trim().length).toBeGreaterThan(30);
      expect(n.descripcion).not.toMatch(/\ben el adulto\b/i);
    }

    const epaDha = NUTRIENTES_PLANOS.find((n) => n.nombre === 'EPA + DHA');
    expect(epaDha?.unidad).toBe('mg');

    const colina = NUTRIENTES_PLANOS.find((n) => n.nombre === 'Colina');
    expect(colina?.niveles).toEqual(['Micronutrientes', 'Nutriente esencial tipo vitamina']);

    const migrado = migrarMapaNutrientesLegacy({
      Metionina: 380,
      Cisteína: 272,
      Fenilalanina: 680,
      Tirosina: 499,
      'EPA (ácido eicosapentaenoico)': 4,
      'DHA (ácido docosahexaenoico)': 58,
      Colesterol: 372,
      Oxalatos: 10,
      Proteínas: 12.56,
    });
    expect(migrado['Metionina + Cisteína']).toBe(652);
    expect(migrado['Fenilalanina + Tirosina']).toBe(1179);
    expect(migrado['EPA + DHA']).toBe(62);
    expect(migrado['Colesterol']).toBeUndefined();
    expect(migrado['Oxalatos']).toBeUndefined();
    expect(migrado['Proteínas']).toBe(12.56);
  });

  it('parses foods.json, resolves merged nutrient IDs, and rejects malformed records', () => {
    const alimentos = parseFoodsJson(foodsJson);
    expect(alimentos.length).toBe(foodsJson.length);
    expect(alimentos.length).toBeGreaterThanOrEqual(16);
    expect(CATEGORIAS.length).toBe(21);
    expect(CATEGORIAS).toEqual(
      [...CATEGORIAS].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })),
    );
    expect(CATEGORIAS_ESTRUCTURA.map((g) => g.categoria)).toEqual(CATEGORIAS);
    for (const grupo of CATEGORIAS_ESTRUCTURA) {
      expect(grupo.subcategorias.length).toBeGreaterThanOrEqual(2);
      expect(grupo.subcategorias).toEqual(
        [...grupo.subcategorias].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })),
      );
    }
    expect(SUBCATEGORIAS_POR_CATEGORIA['Carnes']).toEqual(
      expect.arrayContaining(['Aves', 'Cerdo', 'Ovino y caprino', 'Vacuno', 'Vísceras y despojos']),
    );
    expect(alimentos.every((a) => !a.categoria || CATEGORIAS.includes(a.categoria))).toBe(true);
    expect(
      alimentos.every(
        (a) =>
          !a.subcategoria ||
          (Boolean(a.categoria) &&
            SUBCATEGORIAS_POR_CATEGORIA[a.categoria!]?.includes(a.subcategoria)),
      ),
    ).toBe(true);

    const huevo = alimentos[0];
    expect(huevo.nombre).toBe('Huevo entero crudo');
    expect(huevo.composicion['Agua']).toBeCloseTo(76.15, 2);
    expect(huevo.composicion['Energía']).toBeCloseTo(143, 2);
    expect(huevo.composicion['Proteínas']).toBeCloseTo(12.56, 2);
    expect(huevo.composicion['Carbohidratos']).toBeCloseTo(0.72, 2);
    expect(huevo.composicion['Grasas totales']).toBeCloseTo(9.51, 2);
    expect(huevo.composicion['Colina']).toBeCloseTo(293.8, 2);
    expect(huevo.composicion['Yodo (I)']).toBeCloseTo(49.2, 2);
    expect(huevo.composicion['Grasas saturadas']).toBeCloseTo(3.126, 3);
    expect(huevo.composicion['EPA + DHA']).toBeCloseTo(58, 2);
    expect(huevo.composicion['Metionina + Cisteína']).toBeCloseTo(652, 2);
    expect(huevo.composicion['Fenilalanina + Tirosina']).toBeCloseTo(1179, 2);
    expect(huevo.composicion['Azúcares añadidos']).toBe(0);
    expect(huevo.composicion['Colesterol']).toBeUndefined();
    expect(huevo.composicion['Molibdeno (Mo)']).toBeUndefined();

    const totales = calcularTotalesComida([{ alimento: huevo, peso: 100 }]);
    expect(totales['Agua']).toBeCloseTo(76.15, 2);
    expect(totales['Sólidos totales']).toBeCloseTo(23.85, 2);
    expect(totales['Proteínas']).toBeCloseTo(12.56, 2);
    expect(totales['Energía']).toBeCloseTo(143, 2);
    expect(totales['Leucina']).toBeCloseTo(1086, 2);
    expect(totales['EPA + DHA']).toBeCloseTo(58, 2);
    expect(totales['Colina']).toBeCloseTo(293.8, 2);

    const huevoCocido = alimentos.find((a) => a.id === 'huevo_entero_cocido');
    expect(huevoCocido).toBeDefined();
    expect(huevoCocido?.composicion['Vitamina B7 (biotina)']).toBeCloseTo(21.4, 2);
    expect(huevoCocido?.composicion['Yodo (I)']).toBeCloseTo(51.4, 2);
    expect(huevoCocido?.composicion['Azúcares añadidos']).toBe(0);
    expect(huevoCocido?.composicion['Colesterol']).toBeUndefined();

    const arroz = alimentos.find((a) => a.id === 'arroz_blanco_cocido');
    expect(arroz).toBeDefined();
    expect(arroz?.composicion['Cloruro (Cl)']).toBeCloseTo(84, 2);
    expect(arroz?.composicion['Vitamina B7 (biotina)']).toBeCloseTo(0.4, 2);
    expect(arroz?.composicion['Yodo (I)']).toBeCloseTo(0.2, 2);
    expect(arroz?.composicion['Metionina + Cisteína']).toBeCloseTo(118, 2);

    const arrozCrudo = alimentos.find((a) => a.id === 'arroz_blanco_crudo');
    expect(arrozCrudo).toBeDefined();
    expect(arrozCrudo?.composicion['Molibdeno (Mo)']).toBeCloseTo(64.18, 2);

    const sojaTexturizada = alimentos.find((a) => a.id === 'soja_texturizada');
    expect(sojaTexturizada).toBeDefined();
    expect(sojaTexturizada?.composicion['Proteínas']).toBeCloseTo(51.5, 2);
    expect(sojaTexturizada?.composicion['Metionina + Cisteína']).toBeCloseTo(1391, 2);
    expect(sojaTexturizada?.composicion['Vitamina B12 (cobalamina)']).toBe(0);

    const cerealInfantil = alimentos.find((a) => a.id === 'cereal_infantil_arroz_fortificado_seco');
    expect(cerealInfantil?.composicion['Hierro (Fe)']).toBeCloseTo(53, 2);

    const formulaEtapa1 = alimentos.find((a) => a.id === 'formula_lactea_infantil_polvo_etapa_1');
    expect(formulaEtapa1?.composicion['Cloruro (Cl)']).toBeCloseTo(333, 2);
    expect(formulaEtapa1?.composicion['Vitamina B7 (biotina)']).toBeCloseTo(22.5, 2);
    expect(formulaEtapa1?.composicion['Yodo (I)']).toBeCloseTo(115, 2);
    expect(formulaEtapa1?.composicion['Mioinositol']).toBeUndefined();

    const pureManzana = alimentos.find((a) => a.id === 'pure_infantil_manzana_sin_azucar');
    expect(pureManzana?.composicion['Azúcares añadidos']).toBe(0);
    expect(pureManzana?.composicion['Fructosa']).toBeUndefined();
    expect(pureManzana?.composicion['Oxalatos']).toBeUndefined();

    const totalesRaw = calcularTotalesComida([
      {
        alimento: {
          nombre: 'Raw ID food',
          composicion: { agua: 80, energia: 50, proteinas: 5 },
        },
        peso: 100,
      },
    ]);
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

  it('enforces biochemical and catalog invariants across all foods in foods.json', () => {
    const ids = new Set<string>();
    const nombres = new Set<string>();
    const aminoKeys = [
      'histidina',
      'isoleucina',
      'leucina',
      'lisina',
      'metionina_cisteina',
      'fenilalanina_tirosina',
      'treonina',
      'triptofano',
      'valina',
    ] as const;

    for (const rawFood of foodsJson as unknown as {
      id?: string;
      nombre: string;
      categoria?: string;
      subcategoria?: string;
      composicion: Record<string, number | undefined>;
    }[]) {
      expect(rawFood.id).toMatch(/^[a-z0-9_]+$/);
      expect(ids.has(rawFood.id!)).toBe(false);
      ids.add(rawFood.id!);

      const nombreNorm = rawFood.nombre
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
      expect(nombres.has(nombreNorm)).toBe(false);
      nombres.add(nombreNorm);

      const c = rawFood.composicion;
      const agua = c['agua'] ?? 0;
      const prot = c['proteinas'] ?? 0;
      const carb = c['carbohidratos'] ?? 0;
      const fat = c['grasas_totales'] ?? 0;
      const alc = c['alcohol'] ?? 0;

      expect(agua).toBeLessThanOrEqual(100);
      expect(agua + prot + carb + fat + alc).toBeLessThanOrEqual(105.5);

      if (typeof c['fibra_total'] === 'number' && typeof c['carbohidratos'] === 'number') {
        expect(c['fibra_total']).toBeLessThanOrEqual(carb + 0.01);
      }

      const pufaSumG =
        (c['omega_3_ala'] ?? 0) + (c['omega_6_la'] ?? 0) + (c['epa_dha'] ?? 0) / 1000;
      if ((c['grasas_saturadas'] ?? 0) + pufaSumG > 0) {
        expect((c['grasas_saturadas'] ?? 0) + pufaSumG).toBeLessThanOrEqual(fat + 0.25);
      }
      if (typeof c['grasas_trans'] === 'number') {
        expect(c['grasas_trans']).toBeLessThanOrEqual(fat + 0.1);
      }

      const aminoSumG = aminoKeys.reduce((acc, key) => acc + (c[key] ?? 0), 0) / 1000;
      if (aminoSumG > 0) {
        expect(aminoSumG).toBeLessThanOrEqual(prot * 1.05 + 0.01);
      }

      if (
        ['Carnes', 'Huevos', 'Pescados y mariscos'].includes(rawFood.categoria || '') &&
        rawFood.subcategoria !== 'Embutidos y carnes procesadas'
      ) {
        expect(c['fibra_total'] ?? 0).toBeLessThanOrEqual(0.5);
      }
    }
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
      expect(catalog.alimentos().length).toBe(foodsJson.length);
      expect(catalog.alimentos()[0].composicion['Energía']).toBe(143);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
