import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { parseFoodsJson } from '../data/foods.data';
import { Alimento } from '../models/nutrition.model';

const FOODS_JSON_URL = '/assets/data/foods.json';

@Injectable({
  providedIn: 'root',
})
export class FoodsCatalog {
  private readonly platformId = inject(PLATFORM_ID);

  readonly alimentos = signal<Alimento[]>([]);
  readonly cargando = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly cargado = signal<boolean>(false);

  private cargaEnCurso: Promise<Alimento[]> | null = null;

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
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json: unknown = await res.json();
        const normalizados = parseFoodsJson(json);
        this.alimentos.set(normalizados);
        this.cargado.set(true);
        this.error.set(null);
        return normalizados;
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
    this.alimentos.set(items);
    this.cargado.set(true);
    this.cargando.set(false);
    this.error.set(null);
  }
}
