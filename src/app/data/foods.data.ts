import { Alimento } from '../models/nutrition.model';
import { resolverNombreNutriente } from './nutrients.data';

export function normalizarAlimento(raw: unknown, index = 0): Alimento {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`Alimento inválido en la posición ${index}.`);
  }

  const record = raw as Record<string, unknown>;
  const nombre = typeof record['nombre'] === 'string' ? record['nombre'].trim() : '';
  if (!nombre) {
    throw new Error(`Falta el nombre del alimento en la posición ${index}.`);
  }

  const rawComp = record['composicion'];
  if (!rawComp || typeof rawComp !== 'object' || Array.isArray(rawComp)) {
    throw new Error(`Falta la composición nutricional de "${nombre}".`);
  }

  const composicion: Record<string, number> = {};
  for (const [clave, valor] of Object.entries(rawComp as Record<string, unknown>)) {
    if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) {
      throw new Error(`Valor inválido para "${clave}" en "${nombre}".`);
    }
    const nombreResuelto = resolverNombreNutriente(clave);
    composicion[nombreResuelto] = valor;
  }

  const alimento: Alimento = {
    nombre,
    composicion,
  };

  if (typeof record['id'] === 'string' && record['id'].trim()) {
    alimento.id = record['id'].trim();
  }
  if (typeof record['categoria'] === 'string' && record['categoria'].trim()) {
    alimento.categoria = record['categoria'].trim();
  }
  if (typeof record['unidad'] === 'string' && record['unidad'].trim()) {
    alimento.unidad = record['unidad'].trim();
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

  const categoria = (input.categoria || '').trim();
  if (!categoria) {
    return { ok: false, error: 'Seleccioná una categoría para el alimento.' };
  }

  const porcion =
    input.porcionReferenciaG === undefined ? 100 : Number(input.porcionReferenciaG);
  if (!Number.isFinite(porcion) || porcion <= 0 || porcion > 100000) {
    return { ok: false, error: 'La porción de referencia debe ser un número mayor a 0 g.' };
  }

  const factor = 100 / porcion;
  const composicion: Record<string, number> = {};

  for (const [clave, valorRaw] of Object.entries(input.composicionPorPorcion || {})) {
    if (typeof valorRaw !== 'number' || !Number.isFinite(valorRaw) || valorRaw < 0) {
      return { ok: false, error: `El valor de "${clave}" debe ser un número mayor o igual a 0.` };
    }
    const nombreNutriente = resolverNombreNutriente(clave);
    if (nombreNutriente === 'Sólidos totales') {
      continue;
    }
    const normalizado = Math.round(valorRaw * factor * 1e6) / 1e6;
    composicion[nombreNutriente] = normalizado;
  }

  if ((composicion['Agua'] ?? 0) > 100) {
    return {
      ok: false,
      error: 'El contenido de agua no puede superar los 100 g por cada 100 g de alimento.',
    };
  }

  if (!('Energía' in composicion)) {
    const prot = composicion['Proteínas'] ?? 0;
    const carb = composicion['Carbohidratos'] ?? 0;
    const gras = composicion['Grasas totales'] ?? 0;
    if (prot > 0 || carb > 0 || gras > 0) {
      composicion['Energía'] = Math.round((prot * 4 + carb * 4 + gras * 9) * 1e6) / 1e6;
    }
  }

  const alimento: Alimento = {
    id: input.id?.trim() || `custom_${generarSlugAlimento(nombre)}`,
    nombre,
    categoria,
    unidad: 'g',
    esPersonalizado: true,
    porcionReferenciaG: Math.round(porcion * 1e4) / 1e4,
    composicion,
  };

  return { ok: true, alimento };
}
