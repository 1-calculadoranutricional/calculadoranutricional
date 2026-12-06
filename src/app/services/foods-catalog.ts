import { isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import {
  construirAlimentoPersonalizado,
  CustomFoodInput,
  normalizarAlimento,
  normalizarTextoBusqueda,
  parseFoodsJson,
} from '../data/foods.data';
import { Alimento, ComidaItem } from '../models/nutrition.model';
import {
  construirBorradorAlimentoDesdeComida,
  CustomFoodDraft,
} from '../utils/custom-meal.utils';

const FOODS_JSON_URL = '/assets/data/foods.json';
const CUSTOM_FOODS_STORAGE_KEY = 'calculadora_nutricional_custom_foods_v1';

export type CustomFoodActionResult =
  | { ok: true; alimento: Alimento }
  | { ok: false; error: string };

export interface FoodSearchMeta {
  norm: string;
  words: string[];
}

@Injectable({
  providedIn: 'root',
})
export class FoodsCatalog {
  private readonly platformId = inject(PLATFORM_ID);

  private readonly baseAlimentos = signal<Alimento[]>([]);
  readonly alimentosPersonalizados = signal<Alimento[]>([]);
  readonly alimentos = computed<Alimento[]>(() => [
    ...this.alimentosPersonalizados(),
    ...this.baseAlimentos(),
  ]);
  // Precompute normalized lowercase names and word tokens once per catalog update
  // so interactive search avoids repeating NFD normalization and regex splits per keystroke.
  readonly searchIndex = computed<Map<Alimento, FoodSearchMeta>>(() => {
    const mapa = new Map<Alimento, FoodSearchMeta>();
    for (const a of this.alimentos()) {
      const norm = normalizarTextoBusqueda(a.nombre);
      mapa.set(a, {
        norm,
        words: norm ? norm.split(/\s+/) : [],
      });
    }
    return mapa;
  });
  readonly cargando = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly cargado = signal<boolean>(false);
  readonly pendingDraft = signal<CustomFoodDraft | null>(null);

  private cargaEnCurso: Promise<Alimento[]> | null = null;

  constructor() {
    this.cargarPersonalizadosDesdeStorage();
  }

  prepararBorradorDesdeComida(items: ComidaItem[]): void {
    this.pendingDraft.set(construirBorradorAlimentoDesdeComida(items));
  }

  consumirBorrador(): CustomFoodDraft | null {
    const draft = this.pendingDraft();
    if (draft) {
      this.pendingDraft.set(null);
    }
    return draft;
  }

  cargarAlimentos(forzar = false): Promise<Alimento[]> {
    if (!forzar && this.cargado()) {
      return Promise.resolve(this.alimentos());
    }

    if (!forzar && this.cargaEnCurso) {
      return this.cargaEnCurso;
    }

    if (!isPlatformBrowser(this.platformId) && typeof fetch !== 'function') {
      return Promise.resolve(this.alimentos());
    }

    this.cargando.set(true);
    this.error.set(null);

    const promesa = (async () => {
      try {
        const res = await fetch(FOODS_JSON_URL, {
          cache: 'no-store',
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json: unknown = await res.json();
        const normalizados = parseFoodsJson(json);
        this.baseAlimentos.set(normalizados);
        this.cargado.set(true);
        this.error.set(null);
        return this.alimentos();
      } catch {
        this.error.set('No se pudo cargar la base de alimentos.');
        return this.alimentos();
      } finally {
        this.cargando.set(false);
        this.cargaEnCurso = null;
      }
    })();

    this.cargaEnCurso = promesa;
    return promesa;
  }

  setAlimentos(items: Alimento[]): void {
    this.baseAlimentos.set(items);
    this.cargado.set(true);
    this.cargando.set(false);
    this.error.set(null);
  }

  agregarAlimentoPersonalizado(input: CustomFoodInput): CustomFoodActionResult {
    const construido = construirAlimentoPersonalizado(input);
    if (!construido.ok) {
      return construido;
    }

    const nombreNormalizado = normalizarTextoBusqueda(construido.alimento.nombre);
    const idx = this.searchIndex();
    const duplicado = this.alimentos().some(
      (item) => (idx.get(item)?.norm ?? normalizarTextoBusqueda(item.nombre)) === nombreNormalizado,
    );
    if (duplicado) {
      return {
        ok: false,
        error: `Ya existe un alimento llamado "${construido.alimento.nombre}".`,
      };
    }

    const idUnico = this.generarIdUnico(construido.alimento.id || 'custom_alimento');
    const nuevo: Alimento = {
      ...construido.alimento,
      id: idUnico,
      esPersonalizado: true,
    };

    this.alimentosPersonalizados.update((lista) => [...lista, nuevo]);
    this.guardarPersonalizadosEnStorage();
    return { ok: true, alimento: nuevo };
  }

  actualizarAlimentoPersonalizado(id: string, input: CustomFoodInput): CustomFoodActionResult {
    const existente = this.alimentosPersonalizados().find((item) => item.id === id);
    if (!existente) {
      return { ok: false, error: 'No se encontró el alimento personalizado para editar.' };
    }

    const construido = construirAlimentoPersonalizado({ ...input, id });
    if (!construido.ok) {
      return construido;
    }

    const nombreNormalizado = normalizarTextoBusqueda(construido.alimento.nombre);
    const idx = this.searchIndex();
    const duplicado = this.alimentos().some(
      (item) =>
        item.id !== id &&
        (idx.get(item)?.norm ?? normalizarTextoBusqueda(item.nombre)) === nombreNormalizado,
    );
    if (duplicado) {
      return {
        ok: false,
        error: `Ya existe otro alimento llamado "${construido.alimento.nombre}".`,
      };
    }

    const actualizado: Alimento = {
      ...construido.alimento,
      id,
      esPersonalizado: true,
    };

    this.alimentosPersonalizados.update((lista) =>
      lista.map((item) => (item.id === id ? actualizado : item)),
    );
    this.guardarPersonalizadosEnStorage();
    return { ok: true, alimento: actualizado };
  }

  eliminarAlimentoPersonalizado(id: string): boolean {
    const antes = this.alimentosPersonalizados().length;
    this.alimentosPersonalizados.update((lista) => lista.filter((item) => item.id !== id));
    const eliminado = this.alimentosPersonalizados().length !== antes;
    if (eliminado) {
      this.guardarPersonalizadosEnStorage();
    }
    return eliminado;
  }

  private generarIdUnico(baseId: string): string {
    const usados = new Set(
      this.alimentos()
        .map((a) => a.id)
        .filter((id): id is string => Boolean(id)),
    );
    if (!usados.has(baseId)) {
      return baseId;
    }
    let idx = 2;
    while (usados.has(`${baseId}_${idx}`)) {
      idx += 1;
    }
    return `${baseId}_${idx}`;
  }

  private cargarPersonalizadosDesdeStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const raw = localStorage.getItem(CUSTOM_FOODS_STORAGE_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;

      const cargados: Alimento[] = [];
      for (let i = 0; i < parsed.length; i++) {
        try {
          const item = normalizarAlimento(parsed[i], i);
          item.esPersonalizado = true;
          if (!item.id) {
            item.id = `custom_item_${i + 1}`;
          }
          cargados.push(item);
        } catch {
          // Omitir entradas corruptas sin romper el resto del catálogo
        }
      }
      this.alimentosPersonalizados.set(cargados);
    } catch {
      // Fallback silencioso a catálogo vacío
    }
  }

  private guardarPersonalizadosEnStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      localStorage.setItem(
        CUSTOM_FOODS_STORAGE_KEY,
        JSON.stringify(this.alimentosPersonalizados()),
      );
    } catch {
      // Ignorar errores de cuota/almacenamiento
    }
  }
}
