import { COLORES_VDR, NUTRIENTES_PLANOS, resolverNombreNutriente } from '../data/nutrients.data';
import { ComidaItem } from '../models/nutrition.model';

export const CONVERSIONES: Record<string, Record<string, number>> = {
  energia: { kcal: 1, kJ: 4.184 },
  masa: { g: 1, mg: 1000, µg: 1e6 },
  volumen: { L: 1, ml: 1000 },
};

export function tipoUnidad(u: string): 'energia' | 'masa' | 'volumen' | null {
  if (['kcal', 'kJ'].includes(u)) return 'energia';
  if (['g', 'mg', 'µg'].includes(u)) return 'masa';
  if (['L', 'ml'].includes(u)) return 'volumen';
  return null;
}

const DENSIDADES: Record<string, number> = {
  Agua: 1,
};

export function convertir(v: number, d: string, h: string, sustancia = 'Agua'): number {
  const tipoD = tipoUnidad(d);
  const tipoH = tipoUnidad(h);

  if (!tipoD || !tipoH) return v;

  if (tipoD === tipoH) {
    const c = CONVERSIONES[tipoD];
    if (!c[d] || !c[h]) return v;
    return v * (c[h] / c[d]);
  }

  if (sustancia !== 'Agua') return v;

  const densidad = DENSIDADES[sustancia];
  if (!densidad) return v;

  if (tipoD === 'volumen' && tipoH === 'masa') {
    const volML = v * (CONVERSIONES['volumen']['ml'] / CONVERSIONES['volumen'][d]);
    const gramos = volML * densidad;
    return gramos * (CONVERSIONES['masa'][h] / CONVERSIONES['masa']['g']);
  }

  if (tipoD === 'masa' && tipoH === 'volumen') {
    const gramos = v / CONVERSIONES['masa'][d];
    const volML = gramos / densidad;
    return volML * (CONVERSIONES['volumen'][h] / CONVERSIONES['volumen']['ml']);
  }

  return v;
}

export function calcularPHComida(alimentosComida: ComidaItem[]): {
  pH: number | null;
  pHEst: number | null;
} {
  let sumaH = 0;
  let sumaHEst = 0;
  let pesoConPH = 0;
  let pesoConHEst = 0;

  (alimentosComida || []).forEach(({ alimento, peso }) => {
    const pHAlimento = alimento?.composicion?.['pH (alimento)'];
    const pHEst = alimento?.composicion?.['pH estimado en estómago'];

    if (Number.isFinite(pHAlimento)) {
      sumaH += Math.pow(10, -pHAlimento) * peso;
      pesoConPH += peso;
    }
    if (Number.isFinite(pHEst)) {
      sumaHEst += Math.pow(10, -pHEst) * peso;
      pesoConHEst += peso;
    }
  });

  const pH = pesoConPH > 0 && sumaH > 0 ? -Math.log10(sumaH / pesoConPH) : null;
  const pHEst = pesoConHEst > 0 && sumaHEst > 0 ? -Math.log10(sumaHEst / pesoConHEst) : null;

  return { pH, pHEst };
}

export function calcularTotalesComida(
  items: ComidaItem[],
  esTotal: boolean,
): Record<string, number | null> {
  const totales: Record<string, number | null> = {};
  NUTRIENTES_PLANOS.forEach((n) => (totales[n.nombre] = 0));

  items.forEach(({ alimento, peso }) => {
    let aguaPor100 = 0;
    let tieneSolidosExplicito = false;

    for (const [clave, valor] of Object.entries(alimento.composicion || {})) {
      const nombre = resolverNombreNutriente(clave);
      totales[nombre] = ((totales[nombre] as number) || 0) + (valor * peso) / 100;
      if (nombre === 'Agua') aguaPor100 = valor;
      if (nombre === 'Sólidos totales') tieneSolidosExplicito = true;
    }

    if (!alimento.esManual && !tieneSolidosExplicito) {
      const aguaItem = (aguaPor100 * peso) / 100;
      const solidosItem = Math.max(0, peso - aguaItem);
      totales['Sólidos totales'] = ((totales['Sólidos totales'] as number) || 0) + solidosItem;
    }
  });

  for (const [k, v] of Object.entries(totales)) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      totales[k] = Math.round(v * 1e6) / 1e6;
    }
  }

  if (!esTotal) {
    const { pH, pHEst } = calcularPHComida(items);
    totales['pH (alimento)'] = pH != null && Number.isFinite(pH) ? Number(pH.toFixed(2)) : null;
    totales['pH estimado en estómago'] =
      pHEst != null && Number.isFinite(pHEst) ? Number(pHEst.toFixed(2)) : null;
  }

  return totales;
}

export function colorPorcentajeVDR(p: number, obj: number, esTotal: boolean): string {
  if (p <= 0) return COLORES_VDR.neutro;
  if (esTotal) {
    if (p >= 95 && p <= 105) return COLORES_VDR.verde;
    if ((p >= 90 && p < 95) || (p > 105 && p <= 110)) return COLORES_VDR.amarillo;
    return COLORES_VDR.rojo;
  }
  const m = obj * 0.05;
  if (p >= obj - m && p <= obj + m) return COLORES_VDR.verde;
  if ((p >= obj - 2 * m && p < obj - m) || (p > obj + m && p <= obj + 2 * m)) {
    return COLORES_VDR.amarillo;
  }
  return COLORES_VDR.rojo;
}

export function colorPorcentajeLimite(
  p: number,
  obj: number,
  esTotal: boolean,
  valorActual?: number,
): string {
  if (p <= 0 && (valorActual === undefined || valorActual <= 0)) {
    return COLORES_VDR.neutro;
  }
  const umbral = esTotal ? 100 : obj;
  if (umbral <= 0) {
    return (valorActual ?? p) > 0 ? COLORES_VDR.rojo : COLORES_VDR.verde;
  }
  if (p <= umbral * 0.9) return COLORES_VDR.verde;
  if (p <= umbral) return COLORES_VDR.amarillo;
  return COLORES_VDR.rojo;
}

export interface EvaluacionMetaNutriente {
  tieneMeta: boolean;
  porcTxt: string;
  color: string;
  icono: string;
}

export function evaluarMetaOLimite(
  valor: number,
  meta: number | undefined,
  obj: number,
  esTotal: boolean,
  esLimite: boolean,
): EvaluacionMetaNutriente {
  if (typeof meta !== 'number' || !Number.isFinite(meta) || meta < 0) {
    return { tieneMeta: false, porcTxt: '—', color: COLORES_VDR.neutro, icono: '' };
  }

  if (esLimite) {
    if (meta === 0) {
      if (valor <= 0) {
        return { tieneMeta: true, porcTxt: '0.0%', color: COLORES_VDR.verde, icono: '✔️' };
      }
      return { tieneMeta: true, porcTxt: 'Excedido', color: COLORES_VDR.rojo, icono: '❌' };
    }
    const porc = ((valor / meta) * 100).toFixed(1);
    const p = parseFloat(porc);
    const color = colorPorcentajeLimite(p, obj, esTotal, valor);
    const icono =
      color === COLORES_VDR.verde
        ? '✔️'
        : color === COLORES_VDR.amarillo
          ? '❗'
          : color === COLORES_VDR.rojo
            ? '❌'
            : '';
    return { tieneMeta: true, porcTxt: `${porc}%`, color, icono };
  }

  if (meta <= 0) {
    return { tieneMeta: false, porcTxt: '—', color: COLORES_VDR.neutro, icono: '' };
  }

  const porc = ((valor / meta) * 100).toFixed(1);
  const p = parseFloat(porc);
  const color = colorPorcentajeVDR(p, obj, esTotal);
  const icono =
    color === COLORES_VDR.verde
      ? '✔️'
      : color === COLORES_VDR.amarillo
        ? '❗'
        : color === COLORES_VDR.rojo
          ? '❌'
          : '';
  return { tieneMeta: true, porcTxt: `${porc}%`, color, icono };
}

export interface MacroVdrPorcentajes {
  energia: number;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
}

export function calcularPorcentajesMacrosVDR(
  totales: Record<string, number | null>,
  vdr: Record<string, number>,
): MacroVdrPorcentajes {
  const calc = (key: string): number => {
    const base = Number(vdr[key]) || 0;
    if (base <= 0) return 0;
    const val = Number(totales[key]) || 0;
    return Math.max(0, (val / base) * 100);
  };

  return {
    energia: calc('Energía'),
    proteinas: calc('Proteínas'),
    carbohidratos: calc('Carbohidratos'),
    grasas: calc('Grasas totales'),
  };
}

export function calcularProporcionesBarraVDR(
  totales: Record<string, number | null>,
  vdr: Record<string, number>,
  kcalObjetivo: number,
): { blue: number; red: number; yellow: number; green: number } {
  const p = calcularPorcentajesMacrosVDR(totales, vdr);
  const sumaPct = p.energia + p.proteinas + p.carbohidratos + p.grasas;
  const kcal = Math.max(0, Number(totales['Energía']) || 0);

  if (kcalObjetivo <= 0 || sumaPct <= 0) {
    return { blue: 0, red: 0, yellow: 0, green: 0 };
  }

  let totalFill: number;
  if (kcal > 0) {
    totalFill = Math.min(100, (kcal / kcalObjetivo) * 100);
  } else {
    const macroKcal =
      (Number(totales['Proteínas']) || 0) * 4 +
      (Number(totales['Carbohidratos']) || 0) * 4 +
      (Number(totales['Grasas totales']) || 0) * 9;
    totalFill = Math.min(100, (macroKcal / kcalObjetivo) * 100);
  }

  return {
    blue: (totalFill * p.energia) / sumaPct,
    red: (totalFill * p.proteinas) / sumaPct,
    yellow: (totalFill * p.carbohidratos) / sumaPct,
    green: (totalFill * p.grasas) / sumaPct,
  };
}

export function formatMacroValor(val: number): string {
  if (!val || Math.abs(val) < 0.05) return '0';
  const rounded1 = Math.round(val * 10) / 10;
  if (Number.isInteger(rounded1)) return String(rounded1);
  if (rounded1 < 100) return rounded1.toFixed(1);
  return String(Math.round(val));
}
