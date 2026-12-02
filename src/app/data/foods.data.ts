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

  return alimento;
}

export function parseFoodsJson(raw: unknown): Alimento[] {
  if (!Array.isArray(raw)) {
    throw new Error('El catálogo de alimentos JSON debe ser un arreglo.');
  }
  return raw.map((item, idx) => normalizarAlimento(item, idx));
}
