import { Alimento } from '../models/nutrition.model';
import {
  CATEGORIAS,
  resolverNombreNutriente,
  SUBCATEGORIAS_POR_CATEGORIA,
} from './nutrients.data';

const FORBIDDEN_RECORD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_FOOD_STRING_LENGTH = 120;

const AMINO_NOMBRES = [
  'Histidina',
  'Isoleucina',
  'Leucina',
  'Lisina',
  'Metionina',
  'Fenilalanina',
  'Treonina',
  'Triptófano',
  'Valina',
  'Arginina',
  'Cisteína',
  'Glutamina',
  'Glicina',
  'Prolina',
  'Serina',
  'Taurina',
  'Tirosina',
];

const MINERAL_MG_NOMBRES = [
  'Calcio (Ca)',
  'Fósforo (P)',
  'Magnesio (Mg)',
  'Sodio (Na)',
  'Potasio (K)',
  'Cloruro (Cl)',
  'Hierro (Fe)',
  'Zinc (Zn)',
  'Cobre (Cu)',
  'Manganeso (Mn)',
];

const MINERAL_UG_NOMBRES = ['Selenio (Se)', 'Yodo (I)', 'Molibdeno (Mo)'];

export function normalizarAlimento(raw: unknown, index = 0): Alimento {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`Alimento inválido en la posición ${index}.`);
  }

  const record = raw as Record<string, unknown>;
  const nombre =
    typeof record['nombre'] === 'string' ? record['nombre'].trim().slice(0, MAX_FOOD_STRING_LENGTH) : '';
  if (!nombre) {
    throw new Error(`Falta el nombre del alimento en la posición ${index}.`);
  }

  const rawComp = record['composicion'];
  if (!rawComp || typeof rawComp !== 'object' || Array.isArray(rawComp)) {
    throw new Error(`Falta la composición nutricional de "${nombre}".`);
  }

  const composicion: Record<string, number> = {};
  for (const [clave, valor] of Object.entries(rawComp as Record<string, unknown>)) {
    // Security: skip prototype-pollution keys when ingesting untrusted JSON/localStorage data.
    if (FORBIDDEN_RECORD_KEYS.has(clave)) continue;
    if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) {
      throw new Error(`Valor inválido para "${clave}" en "${nombre}".`);
    }
    const nombreResuelto = resolverNombreNutriente(clave);
    if (FORBIDDEN_RECORD_KEYS.has(nombreResuelto)) continue;
    composicion[nombreResuelto] = valor;
  }

  const alimento: Alimento = {
    nombre,
    composicion,
  };

  if (typeof record['id'] === 'string' && record['id'].trim()) {
    alimento.id = record['id'].trim().slice(0, MAX_FOOD_STRING_LENGTH);
  }
  if (typeof record['categoria'] === 'string' && record['categoria'].trim()) {
    alimento.categoria = record['categoria'].trim().slice(0, MAX_FOOD_STRING_LENGTH);
  }
  if (typeof record['subcategoria'] === 'string' && record['subcategoria'].trim()) {
    alimento.subcategoria = record['subcategoria'].trim().slice(0, MAX_FOOD_STRING_LENGTH);
  }
  if (typeof record['unidad'] === 'string' && record['unidad'].trim()) {
    alimento.unidad = record['unidad'].trim().slice(0, 24);
  }
  if (record['esPersonalizado'] === true) {
    alimento.esPersonalizado = true;
  }
  if (
    typeof record['porcionReferenciaG'] === 'number' &&
    Number.isFinite(record['porcionReferenciaG']) &&
    record['porcionReferenciaG'] > 0
  ) {
    alimento.porcionReferenciaG = record['porcionReferenciaG'];
  }

  return alimento;
}

export function parseFoodsJson(raw: unknown): Alimento[] {
  if (!Array.isArray(raw)) {
    throw new Error('El catálogo de alimentos JSON debe ser un arreglo.');
  }
  return raw.map((item, idx) => normalizarAlimento(item, idx));
}

export function normalizarTextoBusqueda(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function generarSlugAlimento(nombre: string): string {
  const base = normalizarTextoBusqueda(nombre)
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return base || 'alimento_personalizado';
}

export interface CustomFoodInput {
  id?: string;
  nombre: string;
  categoria: string;
  subcategoria?: string;
  porcionReferenciaG?: number;
  composicionPorPorcion: Record<string, number>;
}

export type CustomFoodBuildResult =
  | { ok: true; alimento: Alimento }
  | { ok: false; error: string };

export function construirAlimentoPersonalizado(input: CustomFoodInput): CustomFoodBuildResult {
  const nombre = (input.nombre || '').trim();
  if (!nombre) {
    return { ok: false, error: 'Ingresá el nombre del alimento.' };
  }
  if (nombre.length > MAX_FOOD_STRING_LENGTH) {
    return {
      ok: false,
      error: `El nombre del alimento no puede superar los ${MAX_FOOD_STRING_LENGTH} caracteres.`,
    };
  }

  const categoria = (input.categoria || '').trim();
  if (!categoria) {
    return { ok: false, error: 'Seleccioná una categoría para el alimento.' };
  }
  if (!CATEGORIAS.includes(categoria)) {
    return { ok: false, error: 'La categoría seleccionada no es válida.' };
  }
  const subcategoria = (input.subcategoria || '').trim();
  if (subcategoria && !SUBCATEGORIAS_POR_CATEGORIA[categoria]?.includes(subcategoria)) {
    return {
      ok: false,
      error: `La subcategoría "${subcategoria}" no pertenece a "${categoria}".`,
    };
  }

  const porcion =
    input.porcionReferenciaG === undefined ? 100 : Number(input.porcionReferenciaG);
  if (!Number.isFinite(porcion) || porcion <= 0 || porcion > 100000) {
    return { ok: false, error: 'La porción de referencia debe ser un número mayor a 0 g.' };
  }

  const factor = 100 / porcion;
  const composicion: Record<string, number> = {};

  for (const [clave, valorRaw] of Object.entries(input.composicionPorPorcion || {})) {
    if (FORBIDDEN_RECORD_KEYS.has(clave)) continue;
    if (typeof valorRaw !== 'number' || !Number.isFinite(valorRaw) || valorRaw < 0) {
      return { ok: false, error: `El valor de "${clave}" debe ser un número mayor o igual a 0.` };
    }
    const nombreNutriente = resolverNombreNutriente(clave);
    if (FORBIDDEN_RECORD_KEYS.has(nombreNutriente)) continue;
    if (nombreNutriente === 'Sólidos totales') {
      continue;
    }
    const normalizado = Math.round(valorRaw * factor * 1e6) / 1e6;
    composicion[nombreNutriente] = normalizado;
  }

  const agua = composicion['Agua'] ?? 0;
  if (agua > 100) {
    return {
      ok: false,
      error: 'El contenido de agua no puede superar los 100 g por cada 100 g de alimento.',
    };
  }

  const prot = composicion['Proteínas'] ?? 0;
  const aminoSumG =
    AMINO_NOMBRES.reduce((acc, nom) => acc + (composicion[nom] ?? 0), 0) / 1000;
  if ('Proteínas' in composicion && aminoSumG > prot * 1.05 + 0.05) {
    return {
      ok: false,
      error:
        'La suma de aminoácidos supera las proteínas declaradas. Revisá las unidades (mg frente a g).',
    };
  }

  const carb = composicion['Carbohidratos'] ?? 0;
  const fibra = composicion['Fibra total'] ?? 0;
  const azucaresTotales = composicion['Azúcares totales'] ?? 0;
  const azucaresAnadidos = composicion['Azúcares añadidos'] ?? 0;
  const fructosa = composicion['Fructosa'] ?? 0;

  if ('Carbohidratos' in composicion) {
    if ('Fibra total' in composicion && fibra > carb + 0.05) {
      return {
        ok: false,
        error: 'La fibra total no puede superar a los carbohidratos totales.',
      };
    }
    if ('Azúcares totales' in composicion && azucaresTotales > carb + 0.1) {
      return {
        ok: false,
        error: 'Los azúcares totales no pueden superar a los carbohidratos totales.',
      };
    }
    if ('Azúcares añadidos' in composicion && azucaresAnadidos > carb + 0.1) {
      return {
        ok: false,
        error: 'Los azúcares añadidos no pueden superar a los carbohidratos totales.',
      };
    }
    if ('Fructosa' in composicion && fructosa > carb + 0.1) {
      return {
        ok: false,
        error: 'La fructosa no puede superar a los carbohidratos totales.',
      };
    }
    if (
      'Fibra total' in composicion &&
      'Azúcares totales' in composicion &&
      fibra + azucaresTotales > carb + 0.5
    ) {
      return {
        ok: false,
        error: 'La suma de fibra total y azúcares totales supera los carbohidratos totales.',
      };
    }
  }

  if ('Azúcares totales' in composicion) {
    if ('Azúcares añadidos' in composicion && azucaresAnadidos > azucaresTotales + 0.1) {
      return {
        ok: false,
        error: 'Los azúcares añadidos no pueden superar a los azúcares totales.',
      };
    }
    if ('Fructosa' in composicion && fructosa > azucaresTotales + 0.05) {
      return {
        ok: false,
        error: 'La fructosa no puede superar a los azúcares totales.',
      };
    }
  }

  const gras = composicion['Grasas totales'] ?? 0;
  const grasSat = composicion['Grasas saturadas'] ?? 0;
  const grasMono = composicion['Grasas monoinsaturadas'] ?? 0;
  const grasPoli = composicion['Grasas poliinsaturadas totales'] ?? 0;
  const grasTrans = composicion['Grasas trans'] ?? 0;
  const lipidSubSum = grasSat + grasMono + grasPoli;
  const pufaSumG =
    (composicion['Omega 3 (ácido alfa-linolénico)'] ?? 0) +
    (composicion['Omega 6 (ácido linoleico)'] ?? 0) +
    ((composicion['ARA (ácido araquidónico)'] ?? 0) +
      (composicion['EPA (ácido eicosapentaenoico)'] ?? 0) +
      (composicion['DHA (ácido docosahexaenoico)'] ?? 0)) /
      1000;

  if ('Grasas totales' in composicion) {
    if (
      grasSat > gras + 0.1 ||
      grasMono > gras + 0.1 ||
      grasPoli > gras + 0.1 ||
      grasTrans > gras + 0.1
    ) {
      return {
        ok: false,
        error: 'Ninguna subfracción de grasas puede superar a las grasas totales.',
      };
    }
    if (lipidSubSum > gras + 0.25) {
      return {
        ok: false,
        error:
          'La suma de grasas saturadas, monoinsaturadas y poliinsaturadas supera a las grasas totales.',
      };
    }
    if (pufaSumG > gras + 0.1) {
      return {
        ok: false,
        error:
          'La suma de ácidos grasos esenciales y LCPUFAs supera a las grasas totales. Revisá las unidades (mg frente a g).',
      };
    }
  }

  if ('Grasas poliinsaturadas totales' in composicion && pufaSumG > grasPoli + 0.35) {
    return {
      ok: false,
      error:
        'La suma de Omega 3 (ALA), Omega 6 (LA), ARA, EPA y DHA supera a las grasas poliinsaturadas totales.',
    };
  }

  const alc = composicion['Alcohol (etanol)'] ?? 0;
  const mineralG =
    MINERAL_MG_NOMBRES.reduce((acc, nom) => acc + (composicion[nom] ?? 0) / 1000, 0) +
    MINERAL_UG_NOMBRES.reduce((acc, nom) => acc + (composicion[nom] ?? 0) / 1e6, 0);
  const masaEfectiva =
    agua +
    Math.max(prot, aminoSumG) +
    Math.max(carb, fibra, azucaresTotales) +
    Math.max(gras, lipidSubSum, pufaSumG) +
    alc +
    mineralG;
  if (masaEfectiva > 105.5) {
    return {
      ok: false,
      error:
        'La suma de agua, macronutrientes y minerales supera los 100 g por cada 100 g de alimento. Revisá la porción o las unidades.',
    };
  }

  if (!('Energía' in composicion)) {
    const fibEnCarb = Math.min(carb, fibra);
    const carbDisp = Math.max(0, carb - fibEnCarb);
    if (prot > 0 || carb > 0 || gras > 0 || alc > 0) {
      composicion['Energía'] =
        Math.round((prot * 4 + carbDisp * 4 + fibEnCarb * 2 + gras * 9 + alc * 7) * 1e6) / 1e6;
    }
  }

  const alimento: Alimento = {
    id: input.id?.trim() || `custom_${generarSlugAlimento(nombre)}`,
    nombre,
    categoria,
    ...(subcategoria ? { subcategoria } : {}),
    unidad: 'g',
    esPersonalizado: true,
    porcionReferenciaG: Math.round(porcion * 1e4) / 1e4,
    composicion,
  };

  return { ok: true, alimento };
}
