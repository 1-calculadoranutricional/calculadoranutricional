import { generarSlugAlimento, normalizarTextoBusqueda } from '../data/foods.data';
import { NUTRIENTES_PLANOS, resolverNombreNutriente } from '../data/nutrients.data';
import {
  Alimento,
  ComidaItem,
  ComidaPersonalizada,
  EtiquetaComidaPersonalizada,
} from '../models/nutrition.model';
import {
  calcularTotalesComida,
  convertir,
  NUTRIENTE_METADATOS_MAP,
  tipoUnidad,
} from './nutrition.utils';

export const ETIQUETAS_COMIDA_PERSONALIZADA: readonly EtiquetaComidaPersonalizada[] = [
  'Desayuno',
  'Almuerzo',
  'Merienda',
  'Cena',
  'Postres y snacks',
  'General',
];

export const MAX_COMIDAS_PERSONALIZADAS = 200;
export const MAX_ITEMS_POR_COMIDA_PERSONALIZADA = 100;
export const MAX_MEAL_NAME_LENGTH = 120;
export const MAX_PESO_ALIMENTO_G = 1_000_000;
export const MAX_NUTRIENTE_TOTAL = 9_999_999;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ETIQUETAS_SET = new Set<string>(ETIQUETAS_COMIDA_PERSONALIZADA);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function redondearSeguro(valor: number, decimales = 6): number {
  const factor = Math.pow(10, decimales);
  return Math.round(valor * factor) / factor;
}

export function formatearCantidadDisplay(valor: number): string {
  if (!Number.isFinite(valor) || valor <= 0) return '0';
  return parseFloat(valor.toFixed(4)).toString();
}

export interface SupplementItemBuildResult {
  ok: true;
  item: ComidaItem;
}

export interface MealActionError {
  ok: false;
  error: string;
}

export function construirItemSuplementoManual(
  nombreNutriente: string,
  cantidadIngresada: number,
  unidadIngresada?: string,
): SupplementItemBuildResult | MealActionError {
  const nombre = (nombreNutriente || '').trim();
  if (!nombre || FORBIDDEN_KEYS.has(nombre)) {
    return { ok: false, error: 'Seleccioná un nutriente o suplemento válido.' };
  }

  const info = NUTRIENTES_PLANOS.find((n) => n.nombre === nombre);
  if (!info || info.nombre === 'Sólidos totales') {
    return { ok: false, error: `El nutriente "${nombre}" no es válido para carga manual.` };
  }

  if (
    typeof cantidadIngresada !== 'number' ||
    !Number.isFinite(cantidadIngresada) ||
    cantidadIngresada <= 0
  ) {
    return { ok: false, error: 'Ingresá una cantidad mayor a 0 para el suplemento o nutriente.' };
  }

  const meta = NUTRIENTE_METADATOS_MAP[info.nombre];
  const unidadesValidas = meta?.unidadesCustomFood ?? [info.unidad];
  const unidadDestino = (unidadIngresada || info.unidad).trim();
  if (!unidadesValidas.includes(unidadDestino)) {
    return {
      ok: false,
      error: `La unidad "${unidadDestino}" no es compatible con "${info.nombre}".`,
    };
  }

  const cantidadConvertida = redondearSeguro(
    convertir(cantidadIngresada, unidadDestino, info.unidad, info.nombre === 'Agua' ? 'Agua' : ''),
    6,
  );
  if (!Number.isFinite(cantidadConvertida) || cantidadConvertida <= 0) {
    return { ok: false, error: 'La cantidad ingresada debe ser mayor a 0.' };
  }
  if (cantidadConvertida > MAX_NUTRIENTE_TOTAL) {
    return {
      ok: false,
      error: `La cantidad de "${info.nombre}" supera el límite permitido de 7 dígitos enteros.`,
    };
  }

  // Keep primary nutrient key first so dividirAlimentos reconstructs displayManual cleanly.
  const composicion: Record<string, number> = {
    [info.nombre]: cantidadConvertida,
  };

  let energiaKcal = 0;
  if (info.nombre === 'Proteínas' || info.nombre === 'Carbohidratos') {
    energiaKcal = cantidadConvertida * 4;
  } else if (info.nombre === 'Fibra total') {
    energiaKcal = cantidadConvertida * 2;
  } else if (info.nombre === 'Grasas totales') {
    energiaKcal = cantidadConvertida * 9;
  } else if (info.nombre === 'Alcohol (etanol)') {
    energiaKcal = cantidadConvertida * 7;
  }
  if (energiaKcal > 0) {
    const energiaRedondeada = redondearSeguro(energiaKcal, 6);
    if (energiaRedondeada > MAX_NUTRIENTE_TOTAL) {
      return {
        ok: false,
        error: 'La energía equivalente supera el límite permitido de 7 dígitos enteros.',
      };
    }
    composicion['Energía'] = energiaRedondeada;
  }

  if (
    info.nombre !== 'Agua' &&
    info.nombre !== 'Energía' &&
    tipoUnidad(info.unidad) === 'masa'
  ) {
    const masaG = redondearSeguro(convertir(cantidadConvertida, info.unidad, 'g', ''), 6);
    if (masaG > MAX_NUTRIENTE_TOTAL) {
      return {
        ok: false,
        error: 'Los sólidos equivalentes superan el límite permitido de 7 dígitos enteros.',
      };
    }
    if (masaG > 0) {
      composicion['Sólidos totales'] = masaG;
    }
  }

  const displayCantidad = formatearCantidadDisplay(cantidadIngresada);
  const item: ComidaItem = {
    alimento: {
      nombre: info.nombre,
      unidad: unidadDestino,
      esManual: true,
      displayManual: `${info.nombre} ${displayCantidad} ${unidadDestino}`,
      composicion,
    },
    peso: 100,
  };

  return { ok: true, item };
}

export function clonarComidaItemSeguro(raw: unknown): ComidaItem | null {
  if (!isPlainRecord(raw)) return null;
  const peso = raw['peso'];
  if (
    typeof peso !== 'number' ||
    !Number.isFinite(peso) ||
    peso <= 0 ||
    peso > MAX_PESO_ALIMENTO_G
  ) {
    return null;
  }

  const rawAlimento = raw['alimento'];
  if (!isPlainRecord(rawAlimento)) return null;
  const nombre =
    typeof rawAlimento['nombre'] === 'string'
      ? rawAlimento['nombre'].trim().slice(0, MAX_MEAL_NAME_LENGTH)
      : '';
  if (!nombre) return null;

  const rawComp = rawAlimento['composicion'];
  if (!isPlainRecord(rawComp)) return null;

  const composicion: Record<string, number> = {};
  for (const [clave, valor] of Object.entries(rawComp)) {
    if (FORBIDDEN_KEYS.has(clave)) continue;
    if (
      typeof valor !== 'number' ||
      !Number.isFinite(valor) ||
      valor < 0 ||
      valor > MAX_NUTRIENTE_TOTAL
    ) {
      continue;
    }
    const nombreResuelto = resolverNombreNutriente(clave);
    if (FORBIDDEN_KEYS.has(nombreResuelto)) continue;
    composicion[nombreResuelto] = valor;
  }

  const alimento: Alimento = {
    nombre,
    composicion,
  };
  if (typeof rawAlimento['id'] === 'string' && rawAlimento['id'].trim()) {
    alimento.id = rawAlimento['id'].trim().slice(0, MAX_MEAL_NAME_LENGTH);
  }
  if (typeof rawAlimento['categoria'] === 'string' && rawAlimento['categoria'].trim()) {
    alimento.categoria = rawAlimento['categoria'].trim().slice(0, MAX_MEAL_NAME_LENGTH);
  }
  if (typeof rawAlimento['subcategoria'] === 'string' && rawAlimento['subcategoria'].trim()) {
    alimento.subcategoria = rawAlimento['subcategoria'].trim().slice(0, MAX_MEAL_NAME_LENGTH);
  }
  if (typeof rawAlimento['unidad'] === 'string' && rawAlimento['unidad'].trim()) {
    alimento.unidad = rawAlimento['unidad'].trim().slice(0, 24);
  }
  if (rawAlimento['esPersonalizado'] === true) {
    alimento.esPersonalizado = true;
  }
  if (
    typeof rawAlimento['porcionReferenciaG'] === 'number' &&
    Number.isFinite(rawAlimento['porcionReferenciaG']) &&
    rawAlimento['porcionReferenciaG'] > 0
  ) {
    alimento.porcionReferenciaG = rawAlimento['porcionReferenciaG'];
  }
  if (rawAlimento['esManual'] === true) {
    alimento.esManual = true;
  }
  if (typeof rawAlimento['displayManual'] === 'string' && rawAlimento['displayManual'].trim()) {
    alimento.displayManual = rawAlimento['displayManual'].trim().slice(0, 160);
  }

  return {
    alimento,
    peso: redondearSeguro(peso, 4),
  };
}

export function extraerTextoCantidadManual(item: ComidaItem): {
  nombre: string;
  cantidad: number;
  unidad: string;
} | null {
  if (!item.alimento?.esManual) return null;
  if (item.alimento.displayManual) {
    const partes = item.alimento.displayManual.trim().split(/\s+/);
    if (partes.length >= 3) {
      const unidad = partes.pop() || '';
      const cantidadStr = partes.pop() || '';
      const nombre = partes.join(' ');
      const cantidad = parseFloat(cantidadStr);
      if (nombre && Number.isFinite(cantidad) && cantidad > 0) {
        return { nombre, cantidad, unidad };
      }
    }
  }
  const clave = Object.keys(item.alimento.composicion || {})[0];
  if (!clave) return null;
  const valBase = item.alimento.composicion[clave];
  if (typeof valBase !== 'number' || !Number.isFinite(valBase) || valBase <= 0) return null;
  const meta = NUTRIENTE_METADATOS_MAP[clave];
  const unidadBase = meta?.unidadBase || item.alimento.unidad || 'g';
  const unidad = item.alimento.unidad || unidadBase;
  const factor = item.peso / 100;
  const cantidad = convertir(
    valBase * factor,
    unidadBase,
    unidad,
    clave === 'Agua' ? 'Agua' : '',
  );
  return { nombre: clave, cantidad, unidad };
}

export function actualizarCantidadItemComida(
  item: ComidaItem,
  nuevoValor: number,
): { ok: true; item: ComidaItem } | MealActionError {
  if (typeof nuevoValor !== 'number' || !Number.isFinite(nuevoValor) || nuevoValor <= 0) {
    return { ok: false, error: 'Ingresá una cantidad mayor a 0.' };
  }

  if (!item.alimento.esManual) {
    if (nuevoValor > MAX_PESO_ALIMENTO_G) {
      return {
        ok: false,
        error: 'El peso máximo por alimento es de 1.000.000 g (1 tonelada).',
      };
    }
    const clon = clonarComidaItemSeguro({ ...item, peso: nuevoValor });
    if (!clon) {
      return { ok: false, error: 'No se pudo actualizar el peso del alimento.' };
    }
    return { ok: true, item: clon };
  }

  const parsed = extraerTextoCantidadManual(item);
  if (!parsed) {
    return { ok: false, error: 'No se pudo interpretar el suplemento manual.' };
  }

  if (parsed.nombre === 'Sólidos totales') {
    const masaG = redondearSeguro(convertir(nuevoValor, parsed.unidad, 'g', ''), 6);
    if (masaG > MAX_NUTRIENTE_TOTAL) {
      return { ok: false, error: 'El valor supera el límite permitido de 7 dígitos enteros.' };
    }
    return {
      ok: true,
      item: {
        alimento: {
          nombre: 'Sólidos totales',
          unidad: parsed.unidad,
          esManual: true,
          displayManual: `Sólidos totales ${formatearCantidadDisplay(nuevoValor)} ${parsed.unidad}`,
          composicion: { 'Sólidos totales': masaG },
        },
        peso: 100,
      },
    };
  }

  return construirItemSuplementoManual(parsed.nombre, nuevoValor, parsed.unidad);
}

export interface CustomMealInput {
  id?: string;
  nombre: string;
  etiqueta?: EtiquetaComidaPersonalizada | string;
  items: ComidaItem[];
}

export type CustomMealBuildResult =
  | { ok: true; comida: ComidaPersonalizada }
  | MealActionError;

export function resolverEtiquetaComida(etiqueta?: string): EtiquetaComidaPersonalizada {
  const limpia = (etiqueta || '').trim();
  if (ETIQUETAS_SET.has(limpia)) {
    return limpia as EtiquetaComidaPersonalizada;
  }
  return 'General';
}

export function construirComidaPersonalizada(input: CustomMealInput): CustomMealBuildResult {
  const nombre = (input.nombre || '').trim();
  if (!nombre) {
    return { ok: false, error: 'Ingresá un nombre para la comida.' };
  }
  if (nombre.length > MAX_MEAL_NAME_LENGTH) {
    return {
      ok: false,
      error: `El nombre de la comida no puede superar los ${MAX_MEAL_NAME_LENGTH} caracteres.`,
    };
  }

  const etiqueta = resolverEtiquetaComida(input.etiqueta);

  if (!Array.isArray(input.items) || input.items.length === 0) {
    return {
      ok: false,
      error: 'Agregá al menos un alimento o suplemento a la comida.',
    };
  }
  if (input.items.length > MAX_ITEMS_POR_COMIDA_PERSONALIZADA) {
    return {
      ok: false,
      error: `Cada comida puede contener hasta ${MAX_ITEMS_POR_COMIDA_PERSONALIZADA} elementos.`,
    };
  }

  const itemsSanitizados: ComidaItem[] = [];
  for (let i = 0; i < input.items.length; i++) {
    const clon = clonarComidaItemSeguro(input.items[i]);
    if (!clon) {
      return {
        ok: false,
        error: `El elemento #${i + 1} de la comida tiene un formato o peso inválido.`,
      };
    }
    itemsSanitizados.push(clon);
  }

  const totales = calcularTotalesComida(itemsSanitizados);
  for (const [nutriente, valor] of Object.entries(totales)) {
    if (typeof valor === 'number' && valor > MAX_NUTRIENTE_TOTAL) {
      return {
        ok: false,
        error: `La comida supera el límite de 7 dígitos enteros en "${nutriente}".`,
      };
    }
  }

  const rawId = typeof input.id === 'string' ? input.id.trim().slice(0, MAX_MEAL_NAME_LENGTH) : '';
  const id = rawId || `meal_${generarSlugAlimento(nombre)}`;

  return {
    ok: true,
    comida: {
      id,
      nombre,
      etiqueta,
      items: itemsSanitizados,
    },
  };
}

export function normalizarComidaPersonalizada(
  raw: unknown,
  index = 0,
): ComidaPersonalizada | null {
  if (!isPlainRecord(raw)) return null;
  const nombre =
    typeof raw['nombre'] === 'string'
      ? raw['nombre'].trim().slice(0, MAX_MEAL_NAME_LENGTH)
      : '';
  if (!nombre) return null;

  const rawItems = raw['items'];
  if (!Array.isArray(rawItems) || rawItems.length === 0) return null;

  const items: ComidaItem[] = [];
  const limit = Math.min(rawItems.length, MAX_ITEMS_POR_COMIDA_PERSONALIZADA);
  for (let i = 0; i < limit; i++) {
    const item = clonarComidaItemSeguro(rawItems[i]);
    if (item) items.push(item);
  }
  if (items.length === 0) return null;

  const etiqueta = resolverEtiquetaComida(
    typeof raw['etiqueta'] === 'string' ? raw['etiqueta'] : undefined,
  );
  const rawId = typeof raw['id'] === 'string' ? raw['id'].trim().slice(0, MAX_MEAL_NAME_LENGTH) : '';
  const id = rawId || `meal_${generarSlugAlimento(nombre)}_${index + 1}`;

  return {
    id,
    nombre,
    etiqueta,
    items,
  };
}

export interface ResumenComidaPersonalizada {
  cantidadItems: number;
  cantidadAlimentos: number;
  cantidadSuplementos: number;
  pesoAlimentosG: number;
  energiaKcal: number;
  proteinasG: number;
  carbohidratosG: number;
  grasasG: number;
  solidosG: number;
}

export function resumirComidaPersonalizada(
  items: ComidaItem[],
): ResumenComidaPersonalizada {
  let cantidadAlimentos = 0;
  let cantidadSuplementos = 0;
  let pesoAlimentosG = 0;

  for (const item of items) {
    if (item.alimento?.esManual) {
      cantidadSuplementos += 1;
    } else {
      cantidadAlimentos += 1;
      pesoAlimentosG += Number(item.peso) || 0;
    }
  }

  const totales = calcularTotalesComida(items);
  return {
    cantidadItems: items.length,
    cantidadAlimentos,
    cantidadSuplementos,
    pesoAlimentosG: parseFloat(pesoAlimentosG.toFixed(1)),
    energiaKcal: Math.round(Number(totales['Energía']) || 0),
    proteinasG: parseFloat((Number(totales['Proteínas']) || 0).toFixed(1)),
    carbohidratosG: parseFloat((Number(totales['Carbohidratos']) || 0).toFixed(1)),
    grasasG: parseFloat((Number(totales['Grasas totales']) || 0).toFixed(1)),
    solidosG: parseFloat((Number(totales['Sólidos totales']) || 0).toFixed(1)),
  };
}

export function expandirItemsComidaPersonalizada(
  comida: ComidaPersonalizada,
  pesoObjetivoG?: number,
): ComidaItem[] {
  const resumen = resumirComidaPersonalizada(comida.items);
  let factor = 1;

  if (
    typeof pesoObjetivoG === 'number' &&
    Number.isFinite(pesoObjetivoG) &&
    pesoObjetivoG > 0 &&
    resumen.pesoAlimentosG > 0
  ) {
    factor = pesoObjetivoG / resumen.pesoAlimentosG;
  }

  const expandidos: ComidaItem[] = [];
  for (const entry of comida.items) {
    const clon = clonarComidaItemSeguro(entry);
    if (!clon) continue;

    if (factor === 1) {
      expandidos.push(clon);
      continue;
    }

    if (!clon.alimento.esManual) {
      const pesoEscalado = Math.min(
        MAX_PESO_ALIMENTO_G,
        Math.max(0.01, Math.round(clon.peso * factor * 100) / 100),
      );
      expandidos.push({
        alimento: clon.alimento,
        peso: pesoEscalado,
      });
    } else {
      const nuevaCompo: Record<string, number> = {};
      for (const [nutriente, valor] of Object.entries(clon.alimento.composicion)) {
        nuevaCompo[nutriente] = Math.min(
          MAX_NUTRIENTE_TOTAL,
          redondearSeguro(valor * factor, 4),
        );
      }
      const parsed = extraerTextoCantidadManual(clon);
      let displayManual = clon.alimento.displayManual;
      if (parsed) {
        const cantEscalada = Math.max(0.01, Math.round(parsed.cantidad * factor * 100) / 100);
        displayManual = `${parsed.nombre} ${formatearCantidadDisplay(cantEscalada)} ${parsed.unidad}`;
      }
      expandidos.push({
        alimento: {
          ...clon.alimento,
          composicion: nuevaCompo,
          displayManual,
        },
        peso: 100,
      });
    }
  }

  return expandidos;
}

export function buscarComidaPersonalizadaPorTexto(
  comidas: ComidaPersonalizada[],
  terminoNorm: string,
  etiquetaFiltro = '',
): ComidaPersonalizada[] {
  return comidas.filter((c) => {
    if (etiquetaFiltro && c.etiqueta !== etiquetaFiltro) return false;
    if (!terminoNorm) return true;
    return normalizarTextoBusqueda(c.nombre).includes(terminoNorm);
  });
}
