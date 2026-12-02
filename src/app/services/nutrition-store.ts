import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, Injectable, PLATFORM_ID, signal, untracked } from '@angular/core';
import { normalizarTextoBusqueda } from '../data/foods.data';
import {
  COMIDAS,
  DISTRIBUCION_VDR_BASE,
  esNutrienteLimite,
  NUTRIENTES_PLANOS,
  resolverNombreNutriente,
  VDR_BASE,
} from '../data/nutrients.data';
import { Alimento, ComidaItem } from '../models/nutrition.model';
import { calcularTotalesComida, evaluarMetaOLimite } from '../utils/nutrition.utils';
import { FoodsCatalog } from './foods-catalog';
import { UiOverlay } from './ui-overlay';

const STORAGE_KEY = 'calculadora_nutricional_state_v2';
const LEGACY_STORAGE_KEY = 'calculadora_nutricional_state_v1';
const MAX_PESO_ALIMENTO_G = 1000000;
const MAX_NUTRIENTE_TOTAL = 9999999;
const MAX_ITEMS_POR_COMIDA = 500;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

interface PersistedState {
  vdr: Record<string, number>;
  distribucionVDR: Record<string, number>;
  datosComidas: Record<string, ComidaItem[]>;
}

interface LegacyPersistedState {
  usuariosMap?: Record<string, { vdr?: Record<string, number>; distribucionVDR?: Record<string, number> }>;
  usuarioActivo?: string;
  datosComidas?: Record<string, ComidaItem[]>;
}

@Injectable({
  providedIn: 'root',
})
export class NutritionStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly ui = inject(UiOverlay);
  private readonly foodsCatalog = inject(FoodsCatalog);

  readonly vdr = signal<Record<string, number>>({ ...VDR_BASE });
  readonly distribucionVDR = signal<Record<string, number>>({ ...DISTRIBUCION_VDR_BASE });
  readonly distribucionTemp = signal<Record<string, number> | undefined>(undefined);

  readonly datosComidas = signal<Record<string, ComidaItem[]>>({});
  readonly mostrarTodosLosNutrientes = signal<Record<string, boolean>>({});
  readonly datosManuales = signal<Record<string, Record<string, number>>>({});
  readonly datosManualesUnidades = signal<Record<string, Record<string, string>>>({});

  // Cache each meal's totals by array reference so editing one meal only recomputes that meal.
  private readonly mealTotalsCache = new Map<
    string,
    { items: ComidaItem[]; totales: Record<string, number | null> }
  >();

  readonly totalItemsActivo = computed<ComidaItem[]>(() => {
    const comidasMap = this.datosComidas();
    const result: ComidaItem[] = [];
    for (const c of COMIDAS) {
      const lista = comidasMap[c];
      if (lista && lista.length > 0) {
        result.push(...lista);
      }
    }
    return result;
  });

  readonly totalesPorComida = computed<Record<string, Record<string, number | null>>>(() => {
    const comidasMap = this.datosComidas();
    const result: Record<string, Record<string, number | null>> = {};
    for (const c of COMIDAS) {
      const items = comidasMap[c] || [];
      const cached = this.mealTotalsCache.get(c);
      if (cached && cached.items === items) {
        result[c] = cached.totales;
      } else {
        const totales = calcularTotalesComida(items, false);
        this.mealTotalsCache.set(c, { items, totales });
        result[c] = totales;
      }
    }
    return result;
  });

  readonly totalesTotalActivo = computed<Record<string, number | null>>(() => {
    return calcularTotalesComida(this.totalItemsActivo(), true);
  });

  readonly comidasConAlimentosCount = computed<number>(() => {
    const comidasMap = this.datosComidas();
    return COMIDAS.reduce((count, c) => count + ((comidasMap[c]?.length ?? 0) > 0 ? 1 : 0), 0);
  });

  readonly mostrarResumenTotal = computed<boolean>(() => {
    return this.comidasConAlimentosCount() >= 2;
  });

  constructor() {
    this.inicializarEstado();
    this.cargarDesdeStorage();
    effect(() => {
      const cargado = this.foodsCatalog.cargado();
      const catalogo = this.foodsCatalog.alimentos();
      if (!cargado || catalogo.length === 0) return;
      untracked(() => this.sincronizarAlimentosDesdeCatalogo(catalogo));
    });
  }

  private sincronizarAlimentosDesdeCatalogo(catalogo: Alimento[]): void {
    const porId = new Map<string, Alimento>();
    const porNombre = new Map<string, Alimento>();
    for (const item of catalogo) {
      if (item.id) porId.set(item.id, item);
      if (!item.esPersonalizado) {
        porNombre.set(normalizarTextoBusqueda(item.nombre), item);
      }
    }

    const actuales = this.datosComidas();
    let cambio = false;
    const siguientes: Record<string, ComidaItem[]> = {};

    for (const comida of COMIDAS) {
      const lista = actuales[comida] || [];
      siguientes[comida] = lista.map((entry) => {
        if (entry.alimento.esManual) return entry;
        const actualizado =
          (entry.alimento.id ? porId.get(entry.alimento.id) : undefined) ??
          (!entry.alimento.esPersonalizado
            ? porNombre.get(normalizarTextoBusqueda(entry.alimento.nombre))
            : undefined);
        if (
          actualizado &&
          (actualizado.id !== entry.alimento.id ||
            actualizado.categoria !== entry.alimento.categoria ||
            actualizado.subcategoria !== entry.alimento.subcategoria ||
            !this.composicionesIguales(actualizado.composicion, entry.alimento.composicion))
        ) {
          cambio = true;
          return { ...entry, alimento: actualizado };
        }
        return entry;
      });
    }

    if (cambio) {
      this.datosComidas.set(siguientes);
      this.guardarEnStorage();
    }
  }

  private composicionesIguales(
    a: Record<string, number>,
    b: Record<string, number>,
  ): boolean {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  private inicializarEstado(): void {
    const defaultComidas: Record<string, ComidaItem[]> = {};
    const defaultMostrar: Record<string, boolean> = {};

    COMIDAS.forEach((c) => {
      defaultComidas[c] = [];
      defaultMostrar[c] = false;
    });

    this.vdr.set({ ...VDR_BASE });
    this.distribucionVDR.set({ ...DISTRIBUCION_VDR_BASE });
    this.distribucionTemp.set(undefined);
    this.datosComidas.set(defaultComidas);
    this.mostrarTodosLosNutrientes.set(defaultMostrar);
  }

  private cargarDesdeStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isPlainRecord(parsed) && isPlainRecord(parsed['datosComidas'])) {
          if (isPlainRecord(parsed['vdr'])) {
            this.vdr.set({ ...VDR_BASE, ...this.sanitizarMapaNumerico(parsed['vdr'], false) });
          }
          if (isPlainRecord(parsed['distribucionVDR'])) {
            this.distribucionVDR.set({
              ...DISTRIBUCION_VDR_BASE,
              ...this.sanitizarMapaNumerico(parsed['distribucionVDR'], true),
            });
          }
          const rawComidas = parsed['datosComidas'];
          const nextComidas: Record<string, ComidaItem[]> = {};
          COMIDAS.forEach((c) => {
            nextComidas[c] = this.sanitizarItemsComida(rawComidas[c]);
          });
          this.datosComidas.set(nextComidas);
          return;
        }
      }

      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacy: unknown = JSON.parse(legacyRaw);
        if (!isPlainRecord(legacy)) return;
        const legacyTyped = legacy as LegacyPersistedState;
        const activo =
          typeof legacyTyped.usuarioActivo === 'string' &&
          !FORBIDDEN_KEYS.has(legacyTyped.usuarioActivo) &&
          legacyTyped.usuarioActivo.trim()
            ? legacyTyped.usuarioActivo.trim()
            : 'Calculadora Nutricional';
        const usuariosMap = isPlainRecord(legacyTyped.usuariosMap) ? legacyTyped.usuariosMap : null;
        const userObj =
          usuariosMap && Object.hasOwn(usuariosMap, activo) && isPlainRecord(usuariosMap[activo])
            ? (usuariosMap[activo] as {
                vdr?: Record<string, number>;
                distribucionVDR?: Record<string, number>;
              })
            : usuariosMap &&
                Object.hasOwn(usuariosMap, 'Calculadora Nutricional') &&
                isPlainRecord(usuariosMap['Calculadora Nutricional'])
              ? (usuariosMap['Calculadora Nutricional'] as {
                  vdr?: Record<string, number>;
                  distribucionVDR?: Record<string, number>;
                })
              : undefined;

        if (userObj?.vdr) {
          this.vdr.set({ ...VDR_BASE, ...this.sanitizarMapaNumerico(userObj.vdr, false) });
        }
        if (userObj?.distribucionVDR) {
          this.distribucionVDR.set({
            ...DISTRIBUCION_VDR_BASE,
            ...this.sanitizarMapaNumerico(userObj.distribucionVDR, true),
          });
        }
        const legacyComidas = isPlainRecord(legacyTyped.datosComidas)
          ? legacyTyped.datosComidas
          : null;
        const nextComidas: Record<string, ComidaItem[]> = {};
        COMIDAS.forEach((c) => {
          const clave = `${activo}-${c}`;
          nextComidas[c] =
            legacyComidas && Object.hasOwn(legacyComidas, clave)
              ? this.sanitizarItemsComida(legacyComidas[clave])
              : [];
        });
        this.datosComidas.set(nextComidas);
      }
    } catch {
      // fallback a valores por defecto
    }
  }

  private sanitizarItemsComida(rawList: unknown): ComidaItem[] {
    if (!Array.isArray(rawList)) return [];
    const sanitizados: ComidaItem[] = [];
    const limite = Math.min(rawList.length, MAX_ITEMS_POR_COMIDA);

    for (let i = 0; i < limite; i++) {
      const entry = rawList[i];
      if (!isPlainRecord(entry)) continue;
      const peso = entry['peso'];
      if (typeof peso !== 'number' || !Number.isFinite(peso) || peso <= 0 || peso > MAX_PESO_ALIMENTO_G) {
        continue;
      }

      const rawAlimento = entry['alimento'];
      if (!isPlainRecord(rawAlimento)) continue;
      const nombre = typeof rawAlimento['nombre'] === 'string' ? rawAlimento['nombre'].trim().slice(0, 120) : '';
      if (!nombre) continue;

      const rawComp = rawAlimento['composicion'];
      if (!isPlainRecord(rawComp)) continue;

      // Security: discard prototype-pollution keys and non-finite/out-of-range nutrient values from storage.
      const composicion: Record<string, number> = {};
      for (const [clave, valor] of Object.entries(rawComp)) {
        if (FORBIDDEN_KEYS.has(clave)) continue;
        if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0 || valor > MAX_NUTRIENTE_TOTAL) {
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
        alimento.id = rawAlimento['id'].trim().slice(0, 120);
      }
      if (typeof rawAlimento['categoria'] === 'string' && rawAlimento['categoria'].trim()) {
        alimento.categoria = rawAlimento['categoria'].trim().slice(0, 120);
      }
      if (typeof rawAlimento['subcategoria'] === 'string' && rawAlimento['subcategoria'].trim()) {
        alimento.subcategoria = rawAlimento['subcategoria'].trim().slice(0, 120);
      }
      if (typeof rawAlimento['unidad'] === 'string' && rawAlimento['unidad'].trim()) {
        alimento.unidad = rawAlimento['unidad'].trim().slice(0, 24);
      }
      if (rawAlimento['esPersonalizado'] === true) {
        alimento.esPersonalizado = true;
      }
      if (rawAlimento['esManual'] === true) {
        alimento.esManual = true;
      }
      if (typeof rawAlimento['displayManual'] === 'string' && rawAlimento['displayManual'].trim()) {
        alimento.displayManual = rawAlimento['displayManual'].trim().slice(0, 160);
      }

      sanitizados.push({ alimento, peso });
    }
    return sanitizados;
  }

  private sanitizarMapaNumerico(
    mapa: unknown,
    esDistribucion: boolean,
  ): Record<string, number> {
    const limpio: Record<string, number> = {};
    if (!isPlainRecord(mapa)) return limpio;
    for (const [k, v] of Object.entries(mapa)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      if (typeof v !== 'number' || !Number.isFinite(v)) continue;
      if (esDistribucion) {
        if (v >= 0 && v <= 100) limpio[k] = v;
      } else if ((v > 0 || (v === 0 && esNutrienteLimite(k))) && v <= MAX_NUTRIENTE_TOTAL) {
        limpio[k] = v;
      }
    }
    return limpio;
  }

  private guardarEnStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const payload: PersistedState = {
        vdr: this.vdr(),
        distribucionVDR: this.distribucionVDR(),
        datosComidas: this.datosComidas(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignorar errores de cuota
    }
  }

  obtenerItemsComida(comida: string): ComidaItem[] {
    if (comida === 'total') {
      return this.totalItemsActivo();
    }
    return this.datosComidas()[comida] || [];
  }

  calcularComida(comida: string): Record<string, number | null> {
    if (comida === 'total') {
      return this.totalesTotalActivo();
    }
    const cached = this.totalesPorComida()[comida];
    if (cached) {
      return cached;
    }
    return calcularTotalesComida(this.obtenerItemsComida(comida), false);
  }

  agregarAlimento(
    comida: string,
    alimento: Alimento,
    peso: number,
  ): { ok: boolean; focusPeso?: boolean } {
    if (!peso || isNaN(peso) || peso <= 0) {
      this.ui.mostrarToast('Peso inválido. Ingresá un valor mayor a 0.', 2000, 'error');
      return { ok: false, focusPeso: true };
    }

    if (peso > MAX_PESO_ALIMENTO_G) {
      this.ui.mostrarToast(
        'El peso máximo por alimento es de 1.000.000 g (1 tonelada).',
        2400,
        'error',
      );
      return { ok: false, focusPeso: true };
    }

    const totalesActuales = this.calcularComida(comida);
    const totalesDia = this.totalesTotalActivo();

    let aguaPor100 = 0;
    let tieneSolidosExplicito = false;

    for (const [clave, valor] of Object.entries(alimento.composicion || {})) {
      const nutriente = resolverNombreNutriente(clave);
      if (nutriente === 'Agua') aguaPor100 = valor;
      if (nutriente === 'Sólidos totales') tieneSolidosExplicito = true;

      const incremento = valor * (peso / 100);
      const nuevoValorComida = ((totalesActuales[nutriente] as number) || 0) + incremento;
      const nuevoValorDia = ((totalesDia[nutriente] as number) || 0) + incremento;
      if (nuevoValorComida > MAX_NUTRIENTE_TOTAL || nuevoValorDia > MAX_NUTRIENTE_TOTAL) {
        this.ui.mostrarToast(
          `No se puede agregar "${alimento.nombre}" porque "${nutriente}" superaría el límite de 7 dígitos enteros.`,
          2600,
          'error',
        );
        return { ok: false };
      }
    }

    if (!alimento.esManual && !tieneSolidosExplicito) {
      const aguaItem = (aguaPor100 * peso) / 100;
      const solidosItem = Math.max(0, peso - aguaItem);
      const nuevoSolidosComida = ((totalesActuales['Sólidos totales'] as number) || 0) + solidosItem;
      const nuevoSolidosDia = ((totalesDia['Sólidos totales'] as number) || 0) + solidosItem;
      if (nuevoSolidosComida > MAX_NUTRIENTE_TOTAL || nuevoSolidosDia > MAX_NUTRIENTE_TOTAL) {
        this.ui.mostrarToast(
          `No se puede agregar "${alimento.nombre}" porque "Sólidos totales" superaría el límite de 7 dígitos enteros.`,
          2600,
          'error',
        );
        return { ok: false };
      }
    }

    this.datosComidas.update((map) => ({
      ...map,
      [comida]: [...(map[comida] || []), { alimento, peso }],
    }));

    this.guardarEnStorage();
    return { ok: true };
  }

  agregarItemManual(
    comida: string,
    nombre: string,
    cantidadIngresada: number,
    unidadIngresada: string,
    cantidadConvertida: number,
  ): boolean {
    const totalesActuales = this.calcularComida(comida);
    const totalesDia = this.totalesTotalActivo();
    const actualEnBase = (totalesActuales[nombre] as number) || 0;
    const actualEnDia = (totalesDia[nombre] as number) || 0;
    if (
      actualEnBase + cantidadConvertida > MAX_NUTRIENTE_TOTAL ||
      actualEnDia + cantidadConvertida > MAX_NUTRIENTE_TOTAL
    ) {
      return false;
    }

    const nuevoItem: ComidaItem = {
      alimento: {
        nombre,
        unidad: unidadIngresada,
        esManual: true,
        displayManual: `${nombre} ${cantidadIngresada} ${unidadIngresada}`,
        composicion: { [nombre]: cantidadConvertida },
      },
      peso: 100,
    };

    this.datosComidas.update((map) => ({
      ...map,
      [comida]: [...(map[comida] || []), nuevoItem],
    }));

    this.guardarEnStorage();
    return true;
  }

  eliminarItem(comida: string, index: number): void {
    this.datosComidas.update((map) => {
      const actuales = [...(map[comida] || [])];
      if (index >= 0 && index < actuales.length) {
        actuales.splice(index, 1);
      }
      return { ...map, [comida]: actuales };
    });

    this.guardarEnStorage();
  }

  toggleMostrarTodosNutrientes(comida: string): void {
    this.mostrarTodosLosNutrientes.update((map) => ({
      ...map,
      [comida]: !map[comida],
    }));
  }

  setDatoManual(comida: string, nutriente: string, valor: number): void {
    this.datosManuales.update((map) => ({
      ...map,
      [comida]: { ...(map[comida] || {}), [nutriente]: valor },
    }));
  }

  setUnidadManual(comida: string, nutriente: string, unidad: string): void {
    this.datosManualesUnidades.update((map) => ({
      ...map,
      [comida]: { ...(map[comida] || {}), [nutriente]: unidad },
    }));
  }

  limpiarManual(comida: string): void {
    this.datosManuales.update((map) => {
      const current = { ...(map[comida] || {}) };
      Object.keys(current).forEach((k) => (current[k] = 0));
      return { ...map, [comida]: current };
    });
    this.datosManualesUnidades.update((map) => ({
      ...map,
      [comida]: {},
    }));
  }

  actualizarVDR(nuevoVdr: Record<string, number>): void {
    this.vdr.set({ ...nuevoVdr });
    this.guardarEnStorage();
  }

  actualizarDistribucion(nuevaDist: Record<string, number>): void {
    this.distribucionVDR.set({ ...nuevaDist });
    this.distribucionTemp.set(undefined);
    this.guardarEnStorage();
  }

  setDistribucionTemp(comida: string, valor: number): void {
    const base = this.distribucionTemp()
      ? { ...this.distribucionTemp() }
      : { ...this.distribucionVDR() };
    base[comida] = valor;
    this.distribucionTemp.set(base);
  }

  descartarDistribucionTemp(): void {
    this.distribucionTemp.set(undefined);
  }

  vaciarComidas(): void {
    const next: Record<string, ComidaItem[]> = {};
    COMIDAS.forEach((c) => {
      next[c] = [];
    });
    this.datosComidas.set(next);
    this.guardarEnStorage();
    this.ui.mostrarToast('Comidas vaciadas correctamente.', 2000, 'exito');
  }

  restaurarMetas(): void {
    this.vdr.set({ ...VDR_BASE });
    this.distribucionVDR.set({ ...DISTRIBUCION_VDR_BASE });
    this.distribucionTemp.set(undefined);
    this.guardarEnStorage();
    this.ui.mostrarToast('Metas VDR% restauradas a los valores iniciales.', 2000, 'exito');
  }

  enfocarPrimerPeso(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    setTimeout(() => {
      const pesoDiv = this.doc.getElementById(`peso-${COMIDAS[0]}`);
      if (pesoDiv) pesoDiv.focus();
    }, 1001);
  }

  compartirResultados(comida: string): string {
    const totales = this.calcularComida(comida);
    const vdrMap = this.vdr();
    const distMap = this.distribucionVDR();

    const titulo = comida === 'total' ? '📊 Resultados Totales' : `🍽️ ${comida}`;
    let texto = `${titulo}\n\n`;

    NUTRIENTES_PLANOS.forEach((n) => {
      const val = +(Number(totales[n.nombre]) || 0).toFixed(2);
      const base = vdrMap[n.nombre];
      const esLimiteCeroConfigurado = Boolean(n.esLimite) && base === 0;
      if (val === 0 && !esLimiteCeroConfigurado) return;

      let porcTxt = '-';
      let icono = '';

      if (n.nombre !== 'pH (alimento)' && n.nombre !== 'pH estimado en estómago') {
        const obj = comida === 'total' ? 100 : distMap[comida] ?? 25;
        const evalRes = evaluarMetaOLimite(val, base, obj, comida === 'total', Boolean(n.esLimite));
        if (evalRes.tieneMeta) {
          porcTxt = evalRes.porcTxt;
          icono = evalRes.icono;
        }
      }

      texto += `${icono} ${n.nombre}: ${val} ${n.unidad} (${porcTxt})\n`;
    });

    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      navigator.clipboard.writeText(texto).catch((err) => {
        console.error('Error copiando al portapapeles:', err);
      });
    }

    const mensajeToast =
      comida === 'total'
        ? 'Resumen total copiado al portapapeles.'
        : `${comida.charAt(0).toUpperCase() + comida.slice(1)} copiado al portapapeles.`;

    this.ui.mostrarToast(
      mensajeToast,
      2200,
      'copiado',
      'Listo para pegar y compartir donde quieras.',
    );
    return texto;
  }
}
