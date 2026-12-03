import { TestBed } from '@angular/core/testing';
import foodsJson from '../../../public/assets/data/foods.json';
import { parseFoodsJson } from './foods.data';
import {
  calcularLimitesPreset,
  CATEGORIAS,
  CATEGORIAS_ESTRUCTURA,
  esNutrienteLimite,
  NUTRIENTES,
  NUTRIENTES_PLANOS,
  NUTRIENTES_POR_ID,
  PERFILES_LIMITES,
  resolverNombreNutriente,
  SUBCATEGORIAS_POR_CATEGORIA,
} from './nutrients.data';
import { FoodsCatalog } from '../services/foods-catalog';
import { calcularTotalesComida } from '../utils/nutrition.utils';

describe('NUTRIENTES & JSON migration', () => {
  it('loads nutrients.json with Peso Total, Principales (4 macros/energy), and 70 total entries', () => {
    expect(Array.isArray(NUTRIENTES['Peso Total'])).toBe(true);
    const pesoTotal = NUTRIENTES['Peso Total'] as { id: string; nombre: string; unidad: string }[];
    expect(pesoTotal.map((n) => n.nombre)).toEqual(['Agua', 'Sólidos totales']);

    // 2 (Peso Total) + 27 (Macronutrientes) + 29 (Micronutrientes) + 12 (Nutrientes no esenciales) = 70
    expect(NUTRIENTES_PLANOS.length).toBe(70);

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

    const noEsenciales = NUTRIENTES['Nutrientes no esenciales'] as Record<string, unknown>;
    expect(Object.keys(noEsenciales)).toEqual([
      'Lípidos con límite máximo',
      'Grasas insaturadas (referencia saludable)',
      'Azúcares con límite máximo',
      'Alcohol y estimulantes',
      'Control renal y úrico',
    ]);
    expect(esNutrienteLimite('Colesterol')).toBe(true);
    expect(esNutrienteLimite('Grasas saturadas')).toBe(true);
    expect(esNutrienteLimite('Purinas')).toBe(true);
    expect(esNutrienteLimite('Oxalatos')).toBe(true);
    expect(esNutrienteLimite('Grasas monoinsaturadas')).toBe(false);
    expect(esNutrienteLimite('Grasas poliinsaturadas totales')).toBe(false);

    expect(PERFILES_LIMITES.length).toBe(3);
    const lipidico = calcularLimitesPreset('control_lipidico', 2000);
    expect(lipidico['Colesterol']).toBe(200);
    expect(lipidico['Grasas trans']).toBe(0);
    expect(lipidico['Alcohol (etanol)']).toBe(0);
    const estricto = calcularLimitesPreset('estricto_cero', 2000);
    expect(estricto['Colesterol']).toBe(0);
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
    expect(CATEGORIAS).toContain('Alimentos infantiles y fórmulas');
    expect(CATEGORIAS).toContain('Alternativas vegetales');
    expect(CATEGORIAS).toContain('Hongos y algas');
    expect(CATEGORIAS).toContain('Legumbres');
    expect(CATEGORIAS).toContain('Pescados y mariscos');
    expect(CATEGORIAS).toContain('Frutos secos y semillas');
    expect(CATEGORIAS).toContain('Suplementos nutricionales');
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
    expect(huevo.composicion['Colesterol']).toBeCloseTo(372, 2);
    expect(huevo.composicion['Grasas saturadas']).toBeCloseTo(3.126, 3);
    expect(huevo.composicion['Grasas monoinsaturadas']).toBeCloseTo(3.658, 3);
    expect(huevo.composicion['Grasas poliinsaturadas totales']).toBeCloseTo(1.911, 3);
    expect(huevo.composicion['Azúcares añadidos']).toBe(0);
    expect(huevo.composicion['Purinas']).toBe(0);
    expect(huevo.composicion['Oxalatos']).toBe(0);
    expect(huevo.composicion['Molibdeno (Mo)']).toBeUndefined();
    expect(huevo.composicion['L-Carnitina']).toBeUndefined();

    const totales = calcularTotalesComida([{ alimento: huevo, peso: 100 }]);
    expect(totales['pH (alimento)']).toBeUndefined();
    expect(totales['pH estimado en estómago']).toBeUndefined();
    expect(totales['Agua']).toBeCloseTo(76.15, 2);
    expect(totales['Sólidos totales']).toBeCloseTo(23.85, 2);
    expect(totales['Proteínas']).toBeCloseTo(12.56, 2);
    expect(totales['Carbohidratos']).toBeCloseTo(0.72, 2);
    expect(totales['Grasas totales']).toBeCloseTo(9.51, 2);
    expect(totales['Energía']).toBeCloseTo(143, 2);
    expect(totales['Leucina']).toBeCloseTo(1086, 2);
    expect(totales['DHA (ácido docosahexaenoico)']).toBeCloseTo(58, 2);
    expect(totales['Colina']).toBeCloseTo(293.8, 2);
    expect(totales['Colesterol']).toBeCloseTo(372, 2);

    const huevoCocido = alimentos.find((a) => a.id === 'huevo_entero_cocido');
    expect(huevoCocido).toBeDefined();
    expect(huevoCocido?.nombre).toBe('Huevo entero cocido');
    expect(huevoCocido?.categoria).toBe('Huevos');
    expect(huevoCocido?.subcategoria).toBe('Huevo entero');
    expect(huevoCocido?.composicion['Agua']).toBeCloseTo(74.62, 2);
    expect(huevoCocido?.composicion['Energía']).toBeCloseTo(155, 2);
    expect(huevoCocido?.composicion['Proteínas']).toBeCloseTo(12.58, 2);
    expect(huevoCocido?.composicion['Carbohidratos']).toBeCloseTo(1.12, 2);
    expect(huevoCocido?.composicion['Grasas totales']).toBeCloseTo(10.61, 2);
    expect(huevoCocido?.composicion['Glutamina']).toBeCloseTo(554, 2);
    expect(huevoCocido?.composicion['Vitamina B7 (biotina)']).toBeCloseTo(21.4, 2);
    expect(huevoCocido?.composicion['Yodo (I)']).toBeCloseTo(51.4, 2);
    expect(huevoCocido?.composicion['Mioinositol']).toBeCloseTo(18, 2);
    expect(huevoCocido?.composicion['Colesterol']).toBeCloseTo(373, 2);
    expect(huevoCocido?.composicion['Azúcares añadidos']).toBe(0);
    expect(huevoCocido?.composicion['Purinas']).toBe(0);
    expect(huevoCocido?.composicion['Oxalatos']).toBe(0);
    expect(huevoCocido?.composicion['Cloruro (Cl)']).toBeUndefined();
    expect(huevoCocido?.composicion['Taurina']).toBeUndefined();
    expect(huevoCocido?.composicion['Molibdeno (Mo)']).toBeUndefined();
    expect(huevoCocido?.composicion['L-Carnitina']).toBeUndefined();

    const totalesHuevoCocido = calcularTotalesComida([{ alimento: huevoCocido!, peso: 100 }]);
    expect(totalesHuevoCocido['Sólidos totales']).toBeCloseTo(25.38, 2);
    expect(totalesHuevoCocido['Energía']).toBeCloseTo(155, 2);
    expect(totalesHuevoCocido['Colesterol']).toBeCloseTo(373, 2);

    const arroz = alimentos.find((a) => a.id === 'arroz_blanco_cocido');
    expect(arroz).toBeDefined();
    expect(arroz?.nombre).toBe('Arroz blanco cocido');
    expect(arroz?.categoria).toBe('Cereales');
    expect(arroz?.composicion['Agua']).toBeCloseTo(68.44, 2);
    expect(arroz?.composicion['Proteínas']).toBeCloseTo(2.69, 2);
    expect(arroz?.composicion['Carbohidratos']).toBeCloseTo(28.17, 2);
    expect(arroz?.composicion['Fibra total']).toBeCloseTo(0.4, 2);
    expect(arroz?.composicion['Glutamina']).toBeCloseTo(299, 2);
    expect(arroz?.composicion['Taurina']).toBe(0);
    expect(arroz?.composicion['Cloruro (Cl)']).toBeCloseTo(84, 2);
    expect(arroz?.composicion['Vitamina B7 (biotina)']).toBeCloseTo(0.4, 2);
    expect(arroz?.composicion['Yodo (I)']).toBeCloseTo(0.2, 2);
    expect(arroz?.composicion['Molibdeno (Mo)']).toBeUndefined();
    expect(arroz?.composicion['L-Carnitina']).toBeUndefined();
    expect(arroz?.composicion['Mioinositol']).toBeUndefined();

    const totalesArroz = calcularTotalesComida([{ alimento: arroz!, peso: 100 }]);
    expect(totalesArroz['Sólidos totales']).toBeCloseTo(31.56, 2);
    expect(totalesArroz['Energía']).toBeCloseTo(130, 2);
    expect(totalesArroz['Glutamina']).toBeCloseTo(299, 2);

    const arrozCrudo = alimentos.find((a) => a.id === 'arroz_blanco_crudo');
    expect(arrozCrudo).toBeDefined();
    expect(arrozCrudo?.nombre).toBe('Arroz blanco crudo');
    expect(arrozCrudo?.categoria).toBe('Cereales');
    expect(arrozCrudo?.composicion['Agua']).toBeCloseTo(11.19, 2);
    expect(arrozCrudo?.composicion['Proteínas']).toBeCloseTo(7.04, 2);
    expect(arrozCrudo?.composicion['Carbohidratos']).toBeCloseTo(80.31, 2);
    expect(arrozCrudo?.composicion['Fibra total']).toBeCloseTo(0.15, 2);
    expect(arrozCrudo?.composicion['Glutamina']).toBeCloseTo(781, 2);
    expect(arrozCrudo?.composicion['Taurina']).toBe(0);
    expect(arrozCrudo?.composicion['Cloruro (Cl)']).toBeCloseTo(46, 2);
    expect(arrozCrudo?.composicion['Vitamina B7 (biotina)']).toBeCloseTo(1.6, 2);
    expect(arrozCrudo?.composicion['Molibdeno (Mo)']).toBeCloseTo(64.18, 2);
    expect(arrozCrudo?.composicion['Yodo (I)']).toBeUndefined();
    expect(arrozCrudo?.composicion['L-Carnitina']).toBeUndefined();
    expect(arrozCrudo?.composicion['Mioinositol']).toBeUndefined();

    const totalesArrozCrudo = calcularTotalesComida([{ alimento: arrozCrudo!, peso: 100 }]);
    expect(totalesArrozCrudo['Sólidos totales']).toBeCloseTo(88.81, 2);
    expect(totalesArrozCrudo['Energía']).toBeCloseTo(365, 2);
    expect(totalesArrozCrudo['Molibdeno (Mo)']).toBeCloseTo(64.18, 2);

    const sojaTexturizada = alimentos.find((a) => a.id === 'soja_texturizada');
    expect(sojaTexturizada).toBeDefined();
    expect(sojaTexturizada?.nombre).toBe('Soja texturizada');
    expect(sojaTexturizada?.categoria).toBe('Legumbres');
    expect(sojaTexturizada?.composicion['Agua']).toBeCloseTo(7.25, 2);
    expect(sojaTexturizada?.composicion['Proteínas']).toBeCloseTo(51.5, 2);
    expect(sojaTexturizada?.composicion['Carbohidratos']).toBeCloseTo(33.9, 2);
    expect(sojaTexturizada?.composicion['Grasas totales']).toBeCloseTo(1.22, 2);
    expect(sojaTexturizada?.composicion['Fibra total']).toBeCloseTo(17.5, 2);
    expect(sojaTexturizada?.composicion['Glutamina']).toBeCloseTo(4687, 2);
    expect(sojaTexturizada?.composicion['Taurina']).toBe(0);
    expect(sojaTexturizada?.composicion['Vitamina B12 (cobalamina)']).toBe(0);
    expect(sojaTexturizada?.composicion['Vitamina B7 (biotina)']).toBeUndefined();
    expect(sojaTexturizada?.composicion['Cloruro (Cl)']).toBeUndefined();
    expect(sojaTexturizada?.composicion['Yodo (I)']).toBeUndefined();
    expect(sojaTexturizada?.composicion['Molibdeno (Mo)']).toBeUndefined();
    expect(sojaTexturizada?.composicion['L-Carnitina']).toBeUndefined();
    expect(sojaTexturizada?.composicion['Mioinositol']).toBeUndefined();

    const totalesSoja = calcularTotalesComida([{ alimento: sojaTexturizada!, peso: 100 }]);
    expect(totalesSoja['Sólidos totales']).toBeCloseTo(92.75, 2);
    expect(totalesSoja['Energía']).toBeCloseTo(327, 2);
    expect(totalesSoja['Glutamina']).toBeCloseTo(4687, 2);

    const cerealInfantil = alimentos.find((a) => a.id === 'cereal_infantil_arroz_fortificado_seco');
    expect(cerealInfantil).toBeDefined();
    expect(cerealInfantil?.categoria).toBe('Alimentos infantiles y fórmulas');
    expect(cerealInfantil?.subcategoria).toBe('Cereales infantiles');
    expect(cerealInfantil?.composicion['Hierro (Fe)']).toBeCloseTo(53, 2);
    expect(cerealInfantil?.composicion['Yodo (I)']).toBe(0);
    expect(cerealInfantil?.composicion['Glutamina']).toBeUndefined();

    const formulaEtapa1 = alimentos.find((a) => a.id === 'formula_lactea_infantil_polvo_etapa_1');
    expect(formulaEtapa1).toBeDefined();
    expect(formulaEtapa1?.categoria).toBe('Alimentos infantiles y fórmulas');
    expect(formulaEtapa1?.subcategoria).toBe('Fórmulas lácteas infantiles');
    expect(formulaEtapa1?.composicion['Cloruro (Cl)']).toBeCloseTo(333, 2);
    expect(formulaEtapa1?.composicion['Vitamina B7 (biotina)']).toBeCloseTo(22.5, 2);
    expect(formulaEtapa1?.composicion['Yodo (I)']).toBeCloseTo(115, 2);
    expect(formulaEtapa1?.composicion['Mioinositol']).toBeCloseTo(122.8, 2);

    const pureManzana = alimentos.find((a) => a.id === 'pure_infantil_manzana_sin_azucar');
    expect(pureManzana).toBeDefined();
    expect(pureManzana?.categoria).toBe('Alimentos infantiles y fórmulas');
    expect(pureManzana?.subcategoria).toBe('Papillas y purés infantiles');
    expect(pureManzana?.composicion['Fructosa']).toBeCloseTo(5.86, 2);
    expect(pureManzana?.composicion['Azúcares añadidos']).toBe(0);
    expect(pureManzana?.composicion['Oxalatos']).toBe(0);
    expect(pureManzana?.composicion['Yodo (I)']).toBe(0);

    // Raw id-keyed food composition is also resolved inside calcularTotalesComida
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
      'metionina',
      'fenilalanina',
      'treonina',
      'triptofano',
      'valina',
      'arginina',
      'cisteina',
      'glutamina',
      'glicina',
      'prolina',
      'serina',
      'taurina',
      'tirosina',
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
      if (typeof c['azucares_totales'] === 'number' && typeof c['carbohidratos'] === 'number') {
        expect(c['azucares_totales']).toBeLessThanOrEqual(carb + 0.1);
      }
      if (
        typeof c['fibra_total'] === 'number' &&
        typeof c['azucares_totales'] === 'number' &&
        typeof c['carbohidratos'] === 'number'
      ) {
        expect(c['fibra_total'] + c['azucares_totales']).toBeLessThanOrEqual(carb + 2.0);
      }
      if (typeof c['fructosa'] === 'number' && typeof c['azucares_totales'] === 'number') {
        expect(c['fructosa']).toBeLessThanOrEqual(c['azucares_totales'] + 0.05);
      }

      const lipidSub =
        (c['grasas_saturadas'] ?? 0) +
        (c['grasas_monoinsaturadas'] ?? 0) +
        (c['grasas_poliinsaturadas'] ?? 0);
      if (lipidSub > 0) {
        expect(lipidSub).toBeLessThanOrEqual(fat + 0.2);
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
