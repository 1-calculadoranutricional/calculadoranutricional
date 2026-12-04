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
import { Alimento, ComidaItem, UsuarioPerfil } from '../models/nutrition.model';
import {
  calcularTotalesComida,
  convertir,
  evaluarMetaOLimite,
  soloLetras,
} from '../utils/nutrition.utils';
import { EmojiCatalog } from './emoji-catalog';
import { EmojiRain } from './emoji-rain';
import { FoodsCatalog } from './foods-catalog';
import { UiOverlay } from './ui-overlay';

const STORAGE_KEY = 'calculadora_nutricional_state_v2';
const LEGACY_STORAGE_KEY = 'calculadora_nutricional_state_v1';
const GHOST_USER_KEY = 'Calculadora Nutricional';
const MAX_PESO_ALIMENTO_G = 1000000;
const MAX_NUTRIENTE_TOTAL = 9999999;
const MAX_ITEMS_POR_COMIDA = 500;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export interface EditorUsuarioState {
  abierto: boolean;
  titulo: string;
  nombreInicial: string;
  emojiInicial: string;
  esEditar: boolean;
  editandoKey: string | null;
}

interface PersistedMultiProfileState {
  usuariosMap: Record<string, UsuarioPerfil>;
  ordenUsuarios: string[];
  usuarioActivo: string;
  datosComidas: Record<string, ComidaItem[]>;
  datosOriginales: Record<string, ComidaItem[]>;
}

@Injectable({
  providedIn: 'root',
})
export class NutritionStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly ui = inject(UiOverlay);
  private readonly rain = inject(EmojiRain);
  private readonly emojiCatalog = inject(EmojiCatalog);
  private readonly foodsCatalog = inject(FoodsCatalog);

  readonly usuariosMap = signal<Record<string, UsuarioPerfil>>({});
  readonly ordenUsuarios = signal<string[]>([]);
  readonly usuarioActivo = signal<string>(GHOST_USER_KEY);

  readonly datosComidasMap = signal<Record<string, ComidaItem[]>>({});
  readonly datosOriginales = signal<Record<string, ComidaItem[]>>({});
  private readonly mostrarTodosMap = signal<Record<string, boolean>>({});
  private readonly datosManualesMap = signal<Record<string, Record<string, number>>>({});
  private readonly datosManualesUnidadesMap = signal<Record<string, Record<string, string>>>({});

  readonly editorUsuario = signal<EditorUsuarioState>({
    abierto: false,
    titulo: 'Nuevo perfil',
    nombreInicial: '',
    emojiInicial: '🙂',
    esEditar: false,
    editandoKey: null,
  });

  // Cache each meal's totals by array reference so editing one meal only recomputes that meal.
  private readonly mealTotalsCache = new Map<
    string,
    { items: ComidaItem[]; totales: Record<string, number | null> }
  >();

  readonly usuarioActualObj = computed<UsuarioPerfil | undefined>(() => {
    return this.usuariosMap()[this.usuarioActivo()];
  });

  readonly tituloCalculadora = computed<string>(() => {
    return this.usuarioActualObj()?.nombreVisual || GHOST_USER_KEY;
  });

  readonly esPerfilHumanoActivo = computed<boolean>(() => {
    const activo = this.usuarioActivo();
    return activo !== GHOST_USER_KEY && Boolean(this.usuariosMap()[activo]);
  });

  readonly perfilesHumanos = computed<UsuarioPerfil[]>(() => {
    const mapa = this.usuariosMap();
    const todos = Object.keys(mapa).filter((u) => u !== GHOST_USER_KEY);
    let orden = this.ordenUsuarios().filter((u) => todos.includes(u));
    todos.forEach((u) => {
      if (!orden.includes(u)) orden = [...orden, u];
    });
    return orden.map((k) => mapa[k]).filter((u): u is UsuarioPerfil => !!u);
  });

  readonly vdr = computed<Record<string, number>>(() => {
    return this.usuarioActualObj()?.vdr ?? { ...VDR_BASE };
  });

  readonly distribucionVDR = computed<Record<string, number>>(() => {
    return this.usuarioActualObj()?.distribucionVDR ?? { ...DISTRIBUCION_VDR_BASE };
  });

  readonly distribucionTemp = computed<Record<string, number> | undefined>(() => {
    return this.usuarioActualObj()?.distribucionTemp;
  });

  readonly datosComidas = computed<Record<string, ComidaItem[]>>(() => {
    const userKey = this.usuarioActivo();
    const map = this.datosComidasMap();
    const res: Record<string, ComidaItem[]> = {};
    for (const c of COMIDAS) {
      res[c] = map[`${userKey}-${c}`] || [];
    }
    return res;
  });

  readonly datosOriginalesActivo = computed<Record<string, ComidaItem[]>>(() => {
    const userKey = this.usuarioActivo();
    const map = this.datosOriginales();
    const res: Record<string, ComidaItem[]> = {};
    for (const c of COMIDAS) {
      res[c] = map[`${userKey}-${c}`] || [];
    }
    return res;
  });

  readonly mostrarTodosLosNutrientes = computed<Record<string, boolean>>(() => {
    const userKey = this.usuarioActivo();
    const map = this.mostrarTodosMap();
    const res: Record<string, boolean> = {};
    for (const c of COMIDAS) {
      res[c] = !!map[`${userKey}-${c}`];
    }
    return res;
  });

  readonly datosManuales = computed<Record<string, Record<string, number>>>(() => {
    const userKey = this.usuarioActivo();
    const map = this.datosManualesMap();
    const res: Record<string, Record<string, number>> = {};
    for (const c of COMIDAS) {
      res[c] = map[`${userKey}-${c}`] || {};
    }
    return res;
  });

  readonly datosManualesUnidades = computed<Record<string, Record<string, string>>>(() => {
    const userKey = this.usuarioActivo();
    const map = this.datosManualesUnidadesMap();
    const res: Record<string, Record<string, string>> = {};
    for (const c of COMIDAS) {
      res[c] = map[`${userKey}-${c}`] || {};
    }
    return res;
  });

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
    const userKey = this.usuarioActivo();
    const comidasMap = this.datosComidas();
    const result: Record<string, Record<string, number | null>> = {};
    for (const c of COMIDAS) {
      const items = comidasMap[c] || [];
      const cacheKey = `${userKey}-${c}`;
      const cached = this.mealTotalsCache.get(cacheKey);
      if (cached && cached.items === items) {
        result[c] = cached.totales;
      } else {
        const totales = calcularTotalesComida(items);
        this.mealTotalsCache.set(cacheKey, { items, totales });
        result[c] = totales;
      }
    }
    return result;
  });

  readonly totalesTotalActivo = computed<Record<string, number | null>>(() => {
    return calcularTotalesComida(this.totalItemsActivo());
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

    if (isPlatformBrowser(this.platformId)) {
      void this.emojiCatalog.ensureLoaded().then(() => this.normalizarEmojisPerfiles());
    }

    effect(() => {
      const cargado = this.foodsCatalog.cargado();
      const catalogo = this.foodsCatalog.alimentos();
      if (!cargado || catalogo.length === 0) return;
      untracked(() => this.sincronizarAlimentosDesdeCatalogo(catalogo));
    });

    effect(() => {
      const hasOverlay = this.ui.hasOpenOverlay();
      if (!isPlatformBrowser(this.platformId)) return;
      if (hasOverlay) {
        untracked(() => this.rain.detenerLluvia());
      } else {
        untracked(() => this.verificarLluvia());
      }
    });
  }

  private crearUsuarioObjeto(nombre: string, nombreVisual?: string, fantasma = false): UsuarioPerfil {
    return {
      nombre,
      nombreVisual: nombreVisual ?? nombre,
      fantasma,
      vdr: { ...VDR_BASE },
      distribucionVDR: { ...DISTRIBUCION_VDR_BASE },
    };
  }

  private normalizarEmojisPerfiles(): void {
    let changed = false;
    const map = this.usuariosMap();
    const nextMap: Record<string, UsuarioPerfil> = { ...map };

    for (const [key, perfil] of Object.entries(map)) {
      if (!perfil.emoji) continue;
      let targetEmoji = this.emojiCatalog.normalizarEmojiGuardado(perfil.emoji);
      if (!this.emojiCatalog.isEmojiSupported(targetEmoji)) {
        targetEmoji = '🙂';
      }
      if (targetEmoji !== perfil.emoji) {
        nextMap[key] = { ...perfil, emoji: targetEmoji };
        changed = true;
      }
    }

    if (changed) {
      this.usuariosMap.set(nextMap);
      this.guardarEnStorage();
    }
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

    const actuales = this.datosComidasMap();
    let cambio = false;
    const siguientes: Record<string, ComidaItem[]> = {};

    for (const [key, lista] of Object.entries(actuales)) {
      siguientes[key] = lista.map((entry) => {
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
      this.datosComidasMap.set(siguientes);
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
    const defaultFantasma = this.crearUsuarioObjeto(GHOST_USER_KEY, GHOST_USER_KEY, true);
    const defaultMap: Record<string, UsuarioPerfil> = {
      [GHOST_USER_KEY]: defaultFantasma,
    };
    const defaultComidas: Record<string, ComidaItem[]> = {};
    const defaultOriginales: Record<string, ComidaItem[]> = {};

    COMIDAS.forEach((c) => {
      defaultComidas[`${GHOST_USER_KEY}-${c}`] = [];
      defaultOriginales[`${GHOST_USER_KEY}-${c}`] = [];
    });

    this.usuariosMap.set(defaultMap);
    this.ordenUsuarios.set([]);
    this.usuarioActivo.set(GHOST_USER_KEY);
    this.datosComidasMap.set(defaultComidas);
    this.datosOriginales.set(defaultOriginales);
    this.mostrarTodosMap.set({});
    this.datosManualesMap.set({});
    this.datosManualesUnidadesMap.set({});
  }

  private sanitizarUsuarioPerfil(key: string, raw: unknown): UsuarioPerfil | null {
    if (FORBIDDEN_KEYS.has(key) || !key.trim() || !isPlainRecord(raw)) return null;
    const nombreVisualRaw =
      typeof raw['nombreVisual'] === 'string' && raw['nombreVisual'].trim()
        ? raw['nombreVisual'].trim().slice(0, 60)
        : key.trim().slice(0, 60);
    const fantasma = key === GHOST_USER_KEY || raw['fantasma'] === true;

    const perfil: UsuarioPerfil = {
      nombre: key,
      nombreVisual: nombreVisualRaw,
      fantasma,
      vdr: {
        ...VDR_BASE,
        ...this.sanitizarMapaNumerico(raw['vdr'], false),
      },
      distribucionVDR: {
        ...DISTRIBUCION_VDR_BASE,
        ...this.sanitizarMapaNumerico(raw['distribucionVDR'], true),
      },
    };

    if (typeof raw['emoji'] === 'string' && raw['emoji'].trim()) {
      perfil.emoji = raw['emoji'].trim().slice(0, 32);
    }
    if (typeof raw['fechaNacimiento'] === 'string' && raw['fechaNacimiento'].trim()) {
      perfil.fechaNacimiento = raw['fechaNacimiento'].trim().slice(0, 16);
    }
    if (typeof raw['edad'] === 'number' && Number.isFinite(raw['edad']) && raw['edad'] >= 0 && raw['edad'] <= 150) {
      perfil.edad = Math.round(raw['edad']);
    } else if (raw['edad'] === null) {
      perfil.edad = null;
    }
    if (typeof raw['peso'] === 'number' && Number.isFinite(raw['peso']) && raw['peso'] >= 0 && raw['peso'] <= 999) {
      perfil.peso = raw['peso'];
    } else if (raw['peso'] === null) {
      perfil.peso = null;
    }
    if (typeof raw['altura'] === 'number' && Number.isFinite(raw['altura']) && raw['altura'] >= 0 && raw['altura'] <= 999) {
      perfil.altura = raw['altura'];
    } else if (raw['altura'] === null) {
      perfil.altura = null;
    }

    return perfil;
  }

  private hidratarMultiPerfil(parsed: Record<string, unknown>): boolean {
    const rawUsuarios = parsed['usuariosMap'];
    if (!isPlainRecord(rawUsuarios)) return false;

    const usuariosSanitizados: Record<string, UsuarioPerfil> = {
      [GHOST_USER_KEY]: this.crearUsuarioObjeto(GHOST_USER_KEY, GHOST_USER_KEY, true),
    };

    for (const [key, rawUser] of Object.entries(rawUsuarios)) {
      if (FORBIDDEN_KEYS.has(key)) continue;
      const perfil = this.sanitizarUsuarioPerfil(key, rawUser);
      if (perfil) {
        usuariosSanitizados[key] = perfil;
      }
    }

    const rawOrden = parsed['ordenUsuarios'];
    const ordenSanitizada = Array.isArray(rawOrden)
      ? rawOrden.filter(
          (k): k is string =>
            typeof k === 'string' &&
            !FORBIDDEN_KEYS.has(k) &&
            k !== GHOST_USER_KEY &&
            Object.hasOwn(usuariosSanitizados, k),
        )
      : [];

    const rawActivo = parsed['usuarioActivo'];
    const activo =
      typeof rawActivo === 'string' &&
      !FORBIDDEN_KEYS.has(rawActivo) &&
      Object.hasOwn(usuariosSanitizados, rawActivo)
        ? rawActivo
        : GHOST_USER_KEY;

    const nextComidas: Record<string, ComidaItem[]> = {};
    const nextOriginales: Record<string, ComidaItem[]> = {};

    const rawComidas = isPlainRecord(parsed['datosComidas']) ? parsed['datosComidas'] : null;
    const rawOriginales = isPlainRecord(parsed['datosOriginales']) ? parsed['datosOriginales'] : null;

    for (const userKey of Object.keys(usuariosSanitizados)) {
      for (const c of COMIDAS) {
        const clave = `${userKey}-${c}`;
        nextComidas[clave] =
          rawComidas && Object.hasOwn(rawComidas, clave)
            ? this.sanitizarItemsComida(rawComidas[clave])
            : [];
        nextOriginales[clave] =
          rawOriginales && Object.hasOwn(rawOriginales, clave)
            ? this.sanitizarItemsComida(rawOriginales[clave])
            : [];
      }
    }

    this.usuariosMap.set(usuariosSanitizados);
    this.ordenUsuarios.set(ordenSanitizada);
    this.usuarioActivo.set(activo);
    this.datosComidasMap.set(nextComidas);
    this.datosOriginales.set(nextOriginales);
    return true;
  }

  private cargarDesdeStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isPlainRecord(parsed)) {
          if (isPlainRecord(parsed['usuariosMap']) && this.hidratarMultiPerfil(parsed)) {
            this.verificarLluvia();
            return;
          }

          // Migrate existing single-user v2 state into Ghost profile
          if (isPlainRecord(parsed['datosComidas'])) {
            const fantasma = this.crearUsuarioObjeto(GHOST_USER_KEY, GHOST_USER_KEY, true);
            if (isPlainRecord(parsed['vdr'])) {
              fantasma.vdr = { ...VDR_BASE, ...this.sanitizarMapaNumerico(parsed['vdr'], false) };
            }
            if (isPlainRecord(parsed['distribucionVDR'])) {
              fantasma.distribucionVDR = {
                ...DISTRIBUCION_VDR_BASE,
                ...this.sanitizarMapaNumerico(parsed['distribucionVDR'], true),
              };
            }
            const rawComidas = parsed['datosComidas'];
            const nextComidas: Record<string, ComidaItem[]> = {};
            const nextOriginales: Record<string, ComidaItem[]> = {};
            COMIDAS.forEach((c) => {
              const items = Object.hasOwn(rawComidas, c)
                ? this.sanitizarItemsComida(rawComidas[c])
                : [];
              nextComidas[`${GHOST_USER_KEY}-${c}`] = items;
              nextOriginales[`${GHOST_USER_KEY}-${c}`] = [];
            });
            this.usuariosMap.set({ [GHOST_USER_KEY]: fantasma });
            this.ordenUsuarios.set([]);
            this.usuarioActivo.set(GHOST_USER_KEY);
            this.datosComidasMap.set(nextComidas);
            this.datosOriginales.set(nextOriginales);
            this.verificarLluvia();
            return;
          }
        }
      }

      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacy: unknown = JSON.parse(legacyRaw);
        if (isPlainRecord(legacy) && isPlainRecord(legacy['usuariosMap'])) {
          if (this.hidratarMultiPerfil(legacy)) {
            this.verificarLluvia();
          }
        }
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
      const payload: PersistedMultiProfileState = {
        usuariosMap: this.usuariosMap(),
        ordenUsuarios: this.ordenUsuarios(),
        usuarioActivo: this.usuarioActivo(),
        datosComidas: this.datosComidasMap(),
        datosOriginales: this.datosOriginales(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignorar errores de cuota
    }
  }

  obtenerItemsComida(comida: string, usuario = this.usuarioActivo()): ComidaItem[] {
    if (comida === 'total') {
      if (usuario === this.usuarioActivo()) {
        return this.totalItemsActivo();
      }
      const map = this.datosComidasMap();
      const result: ComidaItem[] = [];
      for (const c of COMIDAS) {
        const lista = map[`${usuario}-${c}`];
        if (lista && lista.length > 0) result.push(...lista);
      }
      return result;
    }
    return this.datosComidasMap()[`${usuario}-${comida}`] || [];
  }

  calcularComida(comida: string, usuario = this.usuarioActivo()): Record<string, number | null> {
    if (usuario === this.usuarioActivo()) {
      if (comida === 'total') {
        return this.totalesTotalActivo();
      }
      const cached = this.totalesPorComida()[comida];
      if (cached) {
        return cached;
      }
    }
    return calcularTotalesComida(this.obtenerItemsComida(comida, usuario));
  }

  agregarAlimento(
    comida: string,
    alimento: Alimento,
    peso: number,
    usuario = this.usuarioActivo(),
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

    const totalesActuales = this.calcularComida(comida, usuario);
    const totalesDia = this.calcularComida('total', usuario);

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

    const key = `${usuario}-${comida}`;
    this.datosComidasMap.update((map) => ({
      ...map,
      [key]: [...(map[key] || []), { alimento, peso }],
    }));

    this.guardarEnStorage();
    this.verificarLluvia();
    return { ok: true };
  }

  agregarItemManual(
    comida: string,
    nombre: string,
    cantidadIngresada: number,
    unidadIngresada: string,
    cantidadConvertida: number,
    usuario = this.usuarioActivo(),
  ): boolean {
    const totalesActuales = this.calcularComida(comida, usuario);
    const totalesDia = this.calcularComida('total', usuario);
    const actualEnBase = (totalesActuales[nombre] as number) || 0;
    const actualEnDia = (totalesDia[nombre] as number) || 0;
    if (
      actualEnBase + cantidadConvertida > MAX_NUTRIENTE_TOTAL ||
      actualEnDia + cantidadConvertida > MAX_NUTRIENTE_TOTAL
    ) {
      return false;
    }

    const key = `${usuario}-${comida}`;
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

    this.datosComidasMap.update((map) => ({
      ...map,
      [key]: [...(map[key] || []), nuevoItem],
    }));

    this.guardarEnStorage();
    this.verificarLluvia();
    return true;
  }

  eliminarItem(comida: string, index: number, usuario = this.usuarioActivo()): void {
    const key = `${usuario}-${comida}`;
    this.datosComidasMap.update((map) => {
      const actuales = [...(map[key] || [])];
      if (index >= 0 && index < actuales.length) {
        actuales.splice(index, 1);
      }
      return { ...map, [key]: actuales };
    });

    this.guardarEnStorage();
    this.verificarLluvia();
  }

  dividirAlimentos(
    comida: string,
    divisorTexto: string,
    usuario = this.usuarioActivo(),
  ): { ok: boolean } {
    const key = `${usuario}-${comida}`;
    const items = this.datosComidasMap()[key] || [];
    if (items.length === 0) return { ok: true };

    const divisor = parseFloat(divisorTexto.replace(',', '.'));
    if (isNaN(divisor) || !Number.isFinite(divisor) || divisor <= 0) {
      this.ui.mostrarToast('Ingresá un número válido mayor a 0 para dividir.', 2000, 'error');
      return { ok: false };
    }

    const actualesOrig = this.datosOriginales()[key];
    if (!actualesOrig || actualesOrig.length === 0) {
      this.datosOriginales.update((orig) => ({
        ...orig,
        [key]: items.map((item) => ({
          alimento: {
            ...item.alimento,
            composicion: item.alimento?.composicion
              ? { ...item.alimento.composicion }
              : {},
          },
          peso: item.peso,
        })),
      }));
    }

    const divididos = items.map((item) => {
      const nuevo: ComidaItem = { ...item };
      if (item.alimento?.esManual) {
        const nuevaCompo: Record<string, number> = {};
        for (const [nutriente, valor] of Object.entries(item.alimento.composicion)) {
          nuevaCompo[nutriente] = Math.round((valor / divisor) * 100) / 100;
        }
        nuevo.alimento = { ...item.alimento, composicion: nuevaCompo };

        const clave = Object.keys(nuevaCompo)[0];
        const valorBase = nuevaCompo[clave] ?? 0;
        const unidadBase =
          NUTRIENTES_PLANOS.find((n) => n.nombre === clave)?.unidad ||
          item.alimento.unidad ||
          'g';
        const unidadDestino = item.alimento.unidad || unidadBase;
        const valorConvertido = convertir(valorBase, unidadBase, unidadDestino, clave);
        nuevo.alimento.displayManual = `${clave} ${Math.round(valorConvertido * 100) / 100} ${unidadDestino}`;
      } else {
        nuevo.peso = Math.max(0.01, Math.round((item.peso / divisor) * 100) / 100);
      }
      return nuevo;
    });

    this.datosComidasMap.update((map) => ({ ...map, [key]: divididos }));
    this.guardarEnStorage();
    return { ok: true };
  }

  revertirDivision(comida: string, usuario = this.usuarioActivo()): void {
    const key = `${usuario}-${comida}`;
    const originales = this.datosOriginales()[key];
    if (!originales || originales.length === 0) return;

    const items = this.datosComidasMap()[key] || [];
    const revertidos = items.map((item, idx) => {
      const exactMatch =
        originales[idx]?.alimento?.nombre === item.alimento?.nombre ? originales[idx] : undefined;
      const original =
        exactMatch || originales.find((o) => o.alimento?.nombre === item.alimento?.nombre);
      if (original) {
        return {
          alimento: {
            ...original.alimento,
            composicion: original.alimento.composicion
              ? { ...original.alimento.composicion }
              : {},
            displayManual: original.alimento.displayManual || item.alimento.displayManual,
          },
          peso: original.peso,
        };
      }
      return item;
    });

    this.datosComidasMap.update((map) => ({ ...map, [key]: revertidos }));
    this.datosOriginales.update((orig) => ({ ...orig, [key]: [] }));
    this.guardarEnStorage();
  }

  toggleMostrarTodosNutrientes(comida: string, usuario = this.usuarioActivo()): void {
    const key = `${usuario}-${comida}`;
    this.mostrarTodosMap.update((map) => ({
      ...map,
      [key]: !map[key],
    }));
  }

  setDatoManual(comida: string, nutriente: string, valor: number): void {
    const key = `${this.usuarioActivo()}-${comida}`;
    this.datosManualesMap.update((map) => ({
      ...map,
      [key]: { ...(map[key] || {}), [nutriente]: valor },
    }));
  }

  setUnidadManual(comida: string, nutriente: string, unidad: string): void {
    const key = `${this.usuarioActivo()}-${comida}`;
    this.datosManualesUnidadesMap.update((map) => ({
      ...map,
      [key]: { ...(map[key] || {}), [nutriente]: unidad },
    }));
  }

  limpiarManual(comida: string): void {
    const key = `${this.usuarioActivo()}-${comida}`;
    this.datosManualesMap.update((map) => {
      const current = { ...(map[key] || {}) };
      Object.keys(current).forEach((k) => (current[k] = 0));
      return { ...map, [key]: current };
    });
    this.datosManualesUnidadesMap.update((map) => ({
      ...map,
      [key]: {},
    }));
  }

  // Perfiles
  seleccionarUsuario(clave: string): void {
    if (!Object.hasOwn(this.usuariosMap(), clave)) return;
    this.usuarioActivo.set(clave);
    this.cerrarEditorUsuario();
    this.ui.closePanel('panel1');
    this.guardarEnStorage();
    this.verificarLluvia();
  }

  abrirMenuNuevoUsuario(): void {
    this.editorUsuario.set({
      abierto: true,
      titulo: 'Nuevo perfil',
      nombreInicial: '',
      emojiInicial: '🙂',
      esEditar: false,
      editandoKey: null,
    });
  }

  abrirEditorPerfilActivo(): void {
    const activo = this.usuarioActivo();
    const usuario = this.usuariosMap()[activo];
    if (!usuario || activo === GHOST_USER_KEY) return;
    const emojiCandidato = usuario.emoji
      ? this.emojiCatalog.normalizarEmojiGuardado(usuario.emoji)
      : '🙂';
    const emojiInicial = this.emojiCatalog.isEmojiSupported(emojiCandidato) ? emojiCandidato : '🙂';
    this.editorUsuario.set({
      abierto: true,
      titulo: 'Editar perfil',
      nombreInicial: usuario.nombreVisual,
      emojiInicial,
      esEditar: true,
      editandoKey: activo,
    });
  }

  cerrarEditorUsuario(): void {
    this.editorUsuario.update((s) => ({ ...s, abierto: false }));
  }

  actualizarOrdenUsuarios(nuevoOrden: string[]): void {
    const map = this.usuariosMap();
    const limpio = nuevoOrden.filter(
      (n) => !FORBIDDEN_KEYS.has(n) && n !== GHOST_USER_KEY && Object.hasOwn(map, n),
    );
    this.ordenUsuarios.set(limpio);
    this.guardarEnStorage();
  }

  guardarPerfil(datos: {
    nombreInput: string;
    emoji: string;
    fechaNacimiento: string;
    edad: number | null;
    peso: number | null;
    altura: number | null;
    editandoKey?: string | null;
  }): void {
    const editKey =
      datos.editandoKey !== undefined ? datos.editandoKey : this.editorUsuario().editandoKey;
    const emojiCandidato = datos.emoji
      ? this.emojiCatalog.normalizarEmojiGuardado(datos.emoji)
      : '🙂';
    const emojiSeguro = this.emojiCatalog.isEmojiSupported(emojiCandidato) ? emojiCandidato : '🙂';
    const nombreLimpio = datos.nombreInput.trim().slice(0, 60);

    if (editKey && Object.hasOwn(this.usuariosMap(), editKey)) {
      this.usuariosMap.update((map) => ({
        ...map,
        [editKey]: {
          ...map[editKey],
          nombreVisual: nombreLimpio,
          emoji: emojiSeguro,
          fechaNacimiento: datos.fechaNacimiento,
          edad: datos.edad,
          peso: datos.peso,
          altura: datos.altura,
        },
      }));
      this.usuarioActivo.set(editKey);
    } else {
      const claveBase = FORBIDDEN_KEYS.has(nombreLimpio) ? `perfil_${nombreLimpio}` : nombreLimpio;
      let clave = claveBase;
      let contador = 1;
      const actualMap = this.usuariosMap();
      while (
        FORBIDDEN_KEYS.has(clave) ||
        clave === GHOST_USER_KEY ||
        Object.hasOwn(actualMap, clave)
      ) {
        clave = `${claveBase}_${contador++}`;
      }

      const nuevo = this.crearUsuarioObjeto(clave, nombreLimpio, false);
      nuevo.emoji = emojiSeguro;
      nuevo.fechaNacimiento = datos.fechaNacimiento;
      nuevo.edad = datos.edad;
      nuevo.peso = datos.peso;
      nuevo.altura = datos.altura;

      this.usuariosMap.update((map) => ({ ...map, [clave]: nuevo }));
      this.ordenUsuarios.update((ord) => [...ord, clave]);

      // Inicializar comidas vacías para el nuevo usuario y limpiar Calculadora Nutricional
      this.datosComidasMap.update((comMap) => {
        const next = { ...comMap };
        COMIDAS.forEach((c) => {
          next[`${clave}-${c}`] = [];
          if (Object.hasOwn(next, `${GHOST_USER_KEY}-${c}`)) {
            next[`${GHOST_USER_KEY}-${c}`] = [];
          }
        });
        return next;
      });
      this.datosOriginales.update((origMap) => {
        const next = { ...origMap };
        COMIDAS.forEach((c) => {
          next[`${clave}-${c}`] = [];
          if (Object.hasOwn(next, `${GHOST_USER_KEY}-${c}`)) {
            next[`${GHOST_USER_KEY}-${c}`] = [];
          }
        });
        return next;
      });
      this.usuarioActivo.set(clave);
    }

    this.cerrarEditorUsuario();
    this.ui.closePanel('panel1');
    this.guardarEnStorage();
    this.verificarLluvia();
    this.ui.mostrarToast('Perfil guardado correctamente', 2000, 'exito');
    this.enfocarPrimerPeso();
  }

  eliminarUsuario(nombreOpcional?: string): void {
    const editKey = this.editorUsuario().editandoKey;
    const usuarioAEliminar = nombreOpcional || editKey || this.usuarioActivo();
    if (!usuarioAEliminar || usuarioAEliminar === GHOST_USER_KEY) return;

    const u = this.usuariosMap()[usuarioAEliminar];
    if (!u) return;

    this.ui.mostrarConfirmacion(
      `¿Eliminar usuario ${u.nombreVisual}?`,
      () => {
        this.datosComidasMap.update((comMap) => {
          const next = { ...comMap };
          COMIDAS.forEach((c) => {
            delete next[`${usuarioAEliminar}-${c}`];
          });
          return next;
        });

        this.datosOriginales.update((origMap) => {
          const next = { ...origMap };
          COMIDAS.forEach((c) => {
            delete next[`${usuarioAEliminar}-${c}`];
          });
          return next;
        });

        this.usuariosMap.update((map) => {
          const next = { ...map };
          delete next[usuarioAEliminar];
          return next;
        });

        this.ordenUsuarios.update((ord) => ord.filter((x) => x !== usuarioAEliminar));

        const restantes = this.ordenUsuarios().filter(
          (k) => k !== GHOST_USER_KEY && Object.hasOwn(this.usuariosMap(), k),
        );
        const fallbackRestantes = Object.keys(this.usuariosMap()).filter(
          (k) => k !== GHOST_USER_KEY,
        );
        const siguiente = restantes[0] || fallbackRestantes[0] || GHOST_USER_KEY;
        this.usuarioActivo.set(siguiente);

        this.cerrarEditorUsuario();
        if (!nombreOpcional) {
          this.ui.closePanel('panel1');
        }
        this.guardarEnStorage();
        this.verificarLluvia();
        this.ui.mostrarToast('Usuario eliminado correctamente', 2000, 'exito');
        this.enfocarPrimerPeso();
      },
      () => {
        this.ui.mostrarToast('Operación cancelada', 1600, 'info');
      },
      {
        titulo: 'Eliminar perfil',
        tipo: 'eliminar',
        textoAceptar: 'Eliminar',
      },
    );
  }

  actualizarVDR(nuevoVdr: Record<string, number>): void {
    const activo = this.usuarioActivo();
    if (!this.usuariosMap()[activo]) return;
    this.usuariosMap.update((map) => ({
      ...map,
      [activo]: {
        ...map[activo],
        vdr: { ...nuevoVdr },
      },
    }));
    this.guardarEnStorage();
  }

  actualizarDistribucion(nuevaDist: Record<string, number>): void {
    const activo = this.usuarioActivo();
    if (!this.usuariosMap()[activo]) return;
    this.usuariosMap.update((map) => ({
      ...map,
      [activo]: {
        ...map[activo],
        distribucionVDR: { ...nuevaDist },
        distribucionTemp: undefined,
      },
    }));
    this.guardarEnStorage();
  }

  setDistribucionTemp(comida: string, valor: number): void {
    const activo = this.usuarioActivo();
    const u = this.usuariosMap()[activo];
    if (!u) return;
    const base = u.distribucionTemp ? { ...u.distribucionTemp } : { ...u.distribucionVDR };
    base[comida] = valor;
    this.usuariosMap.update((map) => ({
      ...map,
      [activo]: { ...map[activo], distribucionTemp: base },
    }));
  }

  descartarDistribucionTemp(): void {
    const activo = this.usuarioActivo();
    const u = this.usuariosMap()[activo];
    if (!u || !u.distribucionTemp) return;
    this.usuariosMap.update((map) => ({
      ...map,
      [activo]: { ...map[activo], distribucionTemp: undefined },
    }));
  }

  vaciarComidas(): void {
    const activo = this.usuarioActivo();
    this.datosComidasMap.update((map) => {
      const next = { ...map };
      COMIDAS.forEach((c) => {
        next[`${activo}-${c}`] = [];
      });
      return next;
    });
    this.datosOriginales.update((map) => {
      const next = { ...map };
      COMIDAS.forEach((c) => {
        next[`${activo}-${c}`] = [];
      });
      return next;
    });
    this.guardarEnStorage();
    this.verificarLluvia();
    this.ui.mostrarToast('Comidas vaciadas correctamente.', 2000, 'exito');
  }

  restaurarMetas(): void {
    const activo = this.usuarioActivo();
    if (!this.usuariosMap()[activo]) return;
    this.usuariosMap.update((map) => ({
      ...map,
      [activo]: {
        ...map[activo],
        vdr: { ...VDR_BASE },
        distribucionVDR: { ...DISTRIBUCION_VDR_BASE },
        distribucionTemp: undefined,
      },
    }));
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

  verificarLluvia(): void {
    const activo = this.usuarioActivo();
    const u = this.usuariosMap()[activo];
    if (!u || this.ui.hasOpenOverlay()) {
      this.rain.detenerLluvia();
      return;
    }
    const comMap = this.datosComidasMap();
    const activar = COMIDAS.every((c) => (comMap[`${activo}-${c}`]?.length ?? 0) >= 1);
    this.rain.verificarLluvia(activar);
  }

  compartirAlimentos(comida: string, usuarioOrigen = this.usuarioActivo()): void {
    const otrosUsuarios = this.perfilesHumanos()
      .map((u) => u.nombre)
      .filter((u) => u !== usuarioOrigen && u !== GHOST_USER_KEY);

    if (otrosUsuarios.length === 0) {
      this.ui.mostrarToast('No hay otros usuarios para compartir', 2000, 'info');
      return;
    }

    const items = this.datosComidasMap()[`${usuarioOrigen}-${comida}`] || [];
    if (items.length === 0) {
      this.ui.mostrarToast('No hay alimentos para compartir', 2000, 'info');
      return;
    }

    const mapa = this.usuariosMap();
    const opciones = otrosUsuarios.map((u) => {
      const nombreOriginal = mapa[u]?.nombreVisual || u;
      const nombreSoloLetras = soloLetras(nombreOriginal).trim() || nombreOriginal;
      return {
        value: u,
        label: nombreSoloLetras,
        emoji: mapa[u]?.emoji || '🙂',
        checked: true,
      };
    });

    this.ui.mostrarConfirmacion(
      'Compartir alimentos con:',
      undefined,
      undefined,
      {
        titulo: 'Compartir alimentos',
        tipo: 'info',
        textoAceptar: 'Compartir',
        checkboxOpciones: opciones,
        onAceptarSeleccion: (seleccionados) => {
          if (seleccionados.length === 0) {
            this.ui.mostrarToast('No seleccionaste ningún usuario', 1800, 'info');
            return;
          }

          const itemsActuales = this.datosComidasMap()[`${usuarioOrigen}-${comida}`] || [];
          if (itemsActuales.length === 0) {
            this.ui.mostrarToast('No hay alimentos para compartir', 1800, 'info');
            return;
          }

          const exitos: string[] = [];
          const bloqueados: { usuario: string; motivos: string[] }[] = [];

          for (const destUser of seleccionados) {
            if (!Object.hasOwn(mapa, destUser)) continue;
            const totalesDestino = this.calcularComida(comida, destUser) || {};
            const totalesDestinoDia = this.calcularComida('total', destUser) || {};
            let falla = false;
            const motivos = new Set<string>();

            for (const i of itemsActuales) {
              const peso = i.peso || 0;
              const compos = i.alimento?.composicion || {};
              let aguaPor100 = 0;
              let tieneSolidosExplicito = false;

              for (const [clave, valorPor100] of Object.entries(compos)) {
                const nutriente = resolverNombreNutriente(clave);
                if (nutriente === 'Agua') aguaPor100 = valorPor100;
                if (nutriente === 'Sólidos totales') tieneSolidosExplicito = true;

                const incremento = valorPor100 * (peso / 100);
                const actualComida = (totalesDestino[nutriente] as number) || 0;
                const actualDia = (totalesDestinoDia[nutriente] as number) || 0;
                if (
                  actualComida + incremento > MAX_NUTRIENTE_TOTAL ||
                  actualDia + incremento > MAX_NUTRIENTE_TOTAL
                ) {
                  falla = true;
                  motivos.add(nutriente);
                }
              }

              if (!i.alimento?.esManual && !tieneSolidosExplicito) {
                const aguaItem = (aguaPor100 * peso) / 100;
                const solidosItem = Math.max(0, peso - aguaItem);
                const actualSolComida = (totalesDestino['Sólidos totales'] as number) || 0;
                const actualSolDia = (totalesDestinoDia['Sólidos totales'] as number) || 0;
                if (
                  actualSolComida + solidosItem > MAX_NUTRIENTE_TOTAL ||
                  actualSolDia + solidosItem > MAX_NUTRIENTE_TOTAL
                ) {
                  falla = true;
                  motivos.add('Sólidos totales');
                }
              }
            }

            if (falla) {
              bloqueados.push({ usuario: destUser, motivos: Array.from(motivos) });
            } else {
              const keyDestino = `${destUser}-${comida}`;
              const clonados = itemsActuales.map((i) => ({
                alimento: {
                  ...i.alimento,
                  composicion: i.alimento?.composicion ? { ...i.alimento.composicion } : {},
                },
                peso: i.peso,
              }));
              this.datosComidasMap.update((map) => ({
                ...map,
                [keyDestino]: [...(map[keyDestino] || []), ...clonados],
              }));
              exitos.push(destUser);
            }
          }

          if (exitos.length > 0) {
            this.guardarEnStorage();
            const nombresExitos = exitos.map(
              (u) => soloLetras(mapa[u]?.nombreVisual || u).trim() || u,
            );
            this.ui.mostrarToast(
              'Alimentos compartidos con:',
              2400,
              'exito',
              '',
              nombresExitos,
            );
          }

          if (bloqueados.length > 0) {
            const detallesBloqueados = bloqueados.map((b) => {
              const nombre = soloLetras(mapa[b.usuario]?.nombreVisual || b.usuario).trim() || b.usuario;
              return `${nombre} (superaría 7 dígitos en ${b.motivos.slice(0, 2).join(', ')})`;
            });
            this.ui.mostrarToast(
              'No se pudo compartir alimentos con:',
              3200,
              'error',
              '',
              detallesBloqueados,
            );
          }
        },
      },
    );
  }

  compartirResultados(comida: string, usuario = this.usuarioActivo()): string {
    const totales = this.calcularComida(comida, usuario);
    const uObj = this.usuariosMap()[usuario];
    const vdrMap = uObj?.vdr ?? this.vdr();
    const distMap = uObj?.distribucionVDR ?? this.distribucionVDR();
    const nombreUsuario =
      usuario !== GHOST_USER_KEY ? soloLetras(uObj?.nombreVisual || usuario).trim() : '';

    const titulo =
      comida === 'total'
        ? nombreUsuario
          ? `📊 Resultados Totales de ${nombreUsuario}`
          : '📊 Resultados Totales'
        : nombreUsuario
          ? `🍽️ ${comida} de ${nombreUsuario}`
          : `🍽️ ${comida}`;
    let texto = `${titulo}\n\n`;

    NUTRIENTES_PLANOS.forEach((n) => {
      const val = +(Number(totales[n.nombre]) || 0).toFixed(2);
      const base = vdrMap[n.nombre];
      const esLimiteCeroConfigurado = Boolean(n.esLimite) && base === 0;
      if (val === 0 && !esLimiteCeroConfigurado) return;

      let porcTxt = '-';
      let icono = '';

      const obj = comida === 'total' ? 100 : distMap[comida] ?? 25;
      const evalRes = evaluarMetaOLimite(val, base, obj, comida === 'total', Boolean(n.esLimite));
      if (evalRes.tieneMeta) {
        porcTxt = evalRes.porcTxt;
        icono = evalRes.icono;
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
        ? nombreUsuario
          ? `Total de ${nombreUsuario} copiado al portapapeles.`
          : 'Resumen total copiado al portapapeles.'
        : nombreUsuario
          ? `${comida.charAt(0).toUpperCase() + comida.slice(1)} de ${nombreUsuario} copiado al portapapeles.`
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
