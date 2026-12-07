import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { NUTRIENTES } from '../../data/nutrients.data';
import { NutrienteInfo } from '../../models/nutrition.model';
import { UiOverlay } from '../../services/ui-overlay';
import { evaluarMetaOLimite } from '../../utils/nutrition.utils';
import { resolverFichaNutriente } from '../../utils/nutriwiki.utils';

interface FilaNutriente {
  tipo: 'subtitulo' | 'nutriente';
  subtitulo?: string;
  nombre?: string;
  valor?: string;
  unidad?: string;
  porcTxt?: string;
  color?: string;
  descripcion?: string;
}

interface SubTabla {
  titulo?: string;
  esLimite?: boolean;
  filas: FilaNutriente[];
}

interface TablaCategoria {
  categoria: string;
  icono: string;
  resumen?: string;
  subtablas: SubTabla[];
}

const CATEGORIA_ICONO: Record<string, string> = {
  'Peso Total': 'scale',
  Macronutrientes: 'pie_chart',
  Micronutrientes: 'science',
  'Nutrientes no esenciales': 'shield',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-nutrient-table',
  template: `
    @for (tabla of tablas(); track tabla.categoria) {
      <section [class]="'seccion-card ' + accentClass()">
        <button
          type="button"
          class="seccion-card-header seccion-card-header-toggle"
          [class.is-collapsed]="cardsColapsadas()[tabla.categoria]"
          [attr.aria-expanded]="!cardsColapsadas()[tabla.categoria]"
          (click)="toggleCard(tabla.categoria)"
        >
          <span class="seccion-card-title seccion-card-title-with-icon">
            <span
              class="material-symbols-outlined seccion-meal-icon"
              aria-hidden="true"
            >
              {{ tabla.icono }}
            </span>
            <span>{{ tabla.categoria }}</span>
          </span>
          <span class="seccion-card-header-right">
            @if (tabla.resumen) {
              <span class="seccion-card-count">{{ tabla.resumen }}</span>
            }
            <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
              {{ cardsColapsadas()[tabla.categoria] ? 'expand_more' : 'expand_less' }}
            </span>
          </span>
        </button>

        <div
          [attr.hidden]="cardsColapsadas()[tabla.categoria] ? 'until-found' : null"
          (beforematch)="expandirCard(tabla.categoria)"
        >
          @for (sub of tabla.subtablas; track sub.titulo || $index) {
            <table>
              <caption class="visually-hidden">
                {{ sub.titulo ? tabla.categoria + ' — ' + sub.titulo : tabla.categoria }}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Nutriente</th>
                  <th scope="col">Cantidad</th>
                  <th scope="col">Unidad</th>
                  <th scope="col">{{ sub.esLimite ? 'Límite%' : 'VDR%' }}</th>
                </tr>
              </thead>
              <tbody>
                @if (sub.titulo) {
                  <tr>
                    <td colspan="4" class="tabla-categoria">
                      <button
                        type="button"
                        class="tabla-categoria-btn"
                        [attr.aria-expanded]="!subColapsadas()[tabla.categoria + ':' + sub.titulo]"
                        (click)="toggleSubtabla(tabla.categoria + ':' + sub.titulo)"
                      >
                        <span>{{ sub.titulo }}</span>
                        <span class="material-symbols-outlined tabla-sub-chevron" aria-hidden="true">
                          {{
                            subColapsadas()[tabla.categoria + ':' + sub.titulo]
                              ? 'expand_more'
                              : 'expand_less'
                          }}
                        </span>
                      </button>
                    </td>
                  </tr>
                }
                @for (
                  fila of sub.filas;
                  track fila.tipo === 'subtitulo' ? 's:' + fila.subtitulo : 'n:' + fila.nombre
                ) {
                  @if (fila.tipo === 'subtitulo') {
                    <tr
                      [class.hidden]="!!(sub.titulo && subColapsadas()[tabla.categoria + ':' + sub.titulo])"
                    >
                      <td colspan="4" class="tabla-subcategoria">
                        {{ fila.subtitulo }}
                      </td>
                    </tr>
                  } @else {
                    <tr
                      [class.hidden]="!!(sub.titulo && subColapsadas()[tabla.categoria + ':' + sub.titulo])"
                    >
                      <td class="nombre-nutriente">
                        <button
                          type="button"
                          [attr.aria-expanded]="!!descripcionesVisibles()[fila.nombre!]"
                          (click)="toggleDescripcion(fila.nombre!)"
                        >
                          {{ fila.nombre }}
                        </button>
                      </td>
                      <td>{{ fila.valor }}</td>
                      <td>{{ fila.unidad }}</td>
                      <td [style.color]="fila.color">{{ fila.porcTxt }}</td>
                    </tr>
                    <tr
                      class="descripcion-nutriente"
                      [class.hidden]="
                        !descripcionesVisibles()[fila.nombre!] ||
                        !!(sub.titulo && subColapsadas()[tabla.categoria + ':' + sub.titulo])
                      "
                    >
                      <td colspan="4" class="descripcion-nutriente-cell">
                        <div class="descripcion-nutriente-wrap">
                          <p class="descripcion-nutriente-texto">
                            {{ fila.descripcion || 'Sin descripción disponible.' }}
                          </p>
                          @if (fila.nombre && tieneFichaNutriente(fila.nombre)) {
                            <button
                              type="button"
                              class="btn-abrir-ficha-wiki"
                              (click)="abrirFichaEnWiki(fila.nombre!)"
                            >
                              <span class="material-symbols-outlined" aria-hidden="true">menu_book</span>
                              <span>Abrir ficha en Wiki</span>
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          }
        </div>
      </section>
    }
  `,
})
export class NutrientTable {
  private readonly ui = inject(UiOverlay);

  readonly totales = input.required<Record<string, number | null>>();
  readonly vdr = input.required<Record<string, number>>();
  readonly distribucionVdr = input.required<Record<string, number>>();
  readonly comida = input.required<string>();
  readonly mostrarTodos = input<boolean>(false);
  readonly accentClass = input<string>('meal-accent-blue');
  readonly cdrrSodioMax = input<number | null | undefined>(undefined);

  readonly descripcionesVisibles = signal<Record<string, boolean>>({});
  readonly cardsColapsadas = signal<Record<string, boolean>>({});
  readonly subColapsadas = signal<Record<string, boolean>>({});

  readonly tablas = computed<TablaCategoria[]>(() => {
    const totales = this.totales();
    const vdr = this.vdr();
    const dist = this.distribucionVdr();
    const comida = this.comida();
    const esTotal = comida === 'total';
    const mostrarTodos = this.mostrarTodos();
    const cdrrSodioMax = this.cdrrSodioMax();
    const resultado: TablaCategoria[] = [];

    const aguaTotal = Number(totales['Agua']) || 0;
    const solidosTotal = Number(totales['Sólidos totales']) || 0;
    const hayPesoTotal = aguaTotal > 0 || solidosTotal > 0;

    const construirFilas = (nodo: unknown, forzarMostrar: boolean): FilaNutriente[] => {
      const filas: FilaNutriente[] = [];

      if (Array.isArray(nodo)) {
        (nodo as NutrienteInfo[]).forEach((n) => {
          const rawVal = totales[n.nombre];
          let val: string;
          if (rawVal == null || rawVal === 0) {
            val = '0.00';
          } else if (Number.isInteger(rawVal)) {
            val = String(rawVal);
          } else {
            val = rawVal.toFixed(2);
          }

          const numVal = parseFloat(val);
          const base = vdr[n.nombre];
          const esLimiteCeroConfigurado = Boolean(n.esLimite) && base === 0;

          if (mostrarTodos || forzarMostrar || numVal !== 0 || esLimiteCeroConfigurado) {
            let porcTxt = '—';
            let color = 'var(--text-secondary)';

            const obj = esTotal ? 100 : (dist[comida] ?? 25);
            const evalRes = evaluarMetaOLimite(
              numVal,
              base,
              obj,
              esTotal,
              Boolean(n.esLimite),
              n.nombre,
              cdrrSodioMax,
            );
            if (evalRes.tieneMeta) {
              porcTxt = evalRes.porcTxt;
              color = evalRes.color;
            }

            filas.push({
              tipo: 'nutriente',
              nombre: n.nombre,
              valor: val,
              unidad: n.unidad,
              porcTxt,
              color,
              descripcion: n.descripcion,
            });
          }
        });
      } else if (nodo && typeof nodo === 'object') {
        for (const [sub, subn] of Object.entries(nodo as Record<string, unknown>)) {
          const subFilas = construirFilas(subn, forzarMostrar);
          if (subFilas.length > 0) {
            filas.push({ tipo: 'subtitulo', subtitulo: sub });
            filas.push(...subFilas);
          }
        }
      }

      return filas;
    };

    const nodoTieneLimites = (nodo: unknown): boolean => {
      if (Array.isArray(nodo)) {
        return (nodo as NutrienteInfo[]).some((n) => Boolean(n.esLimite));
      }
      if (nodo && typeof nodo === 'object') {
        return Object.values(nodo as Record<string, unknown>).some((v) => nodoTieneLimites(v));
      }
      return false;
    };

    for (const [cat, cont] of Object.entries(NUTRIENTES)) {
      const forzarPeso = cat === 'Peso Total' && hayPesoTotal;

      const subtablas: SubTabla[] = [];
      if (cont && typeof cont === 'object' && !Array.isArray(cont)) {
        for (const [subCat, subCont] of Object.entries(cont as Record<string, unknown>)) {
          const filas = construirFilas(subCont, false);
          if (filas.length > 0) {
            subtablas.push({
              titulo: subCat,
              esLimite: cat === 'Nutrientes no esenciales' && nodoTieneLimites(subCont),
              filas,
            });
          }
        }
      } else {
        const filas = construirFilas(cont, forzarPeso);
        if (filas.length > 0) {
          subtablas.push({
            esLimite: cat === 'Nutrientes no esenciales' && nodoTieneLimites(cont),
            filas,
          });
        }
      }

      if (subtablas.length > 0) {
        let resumen: string | undefined;
        if (cat === 'Peso Total') {
          const pesoTotal = Math.round((aguaTotal + solidosTotal) * 100) / 100;
          resumen = `${Number(pesoTotal.toFixed(2))} g`;
        } else if (cat === 'Macronutrientes') {
          const kcal = Number(totales['Energía']) || 0;
          if (kcal > 0) {
            resumen = `${Math.round(kcal).toLocaleString('en-US')} kcal`;
          }
        } else if (cat === 'Micronutrientes' || cat === 'Nutrientes no esenciales') {
          let activos = 0;
          for (const s of subtablas) {
            for (const f of s.filas) {
              if (f.tipo === 'nutriente' && parseFloat(f.valor || '0') > 0) {
                activos++;
              }
            }
          }
          if (activos > 0) {
            if (cat === 'Micronutrientes') {
              resumen = activos === 1 ? '1 nutriente' : `${activos} nutrientes`;
            } else {
              resumen = activos === 1 ? '1 componente' : `${activos} componentes`;
            }
          }
        }

        resultado.push({
          categoria: cat,
          icono: CATEGORIA_ICONO[cat] || 'table_chart',
          resumen,
          subtablas,
        });
      }
    }

    return resultado;
  });

  toggleDescripcion(nombre: string): void {
    this.descripcionesVisibles.update((map) => ({
      ...map,
      [nombre]: !map[nombre],
    }));
  }

  toggleCard(categoria: string): void {
    this.cardsColapsadas.update((map) => ({
      ...map,
      [categoria]: !map[categoria],
    }));
  }

  expandirCard(categoria: string): void {
    this.cardsColapsadas.update((map) => ({
      ...map,
      [categoria]: false,
    }));
  }

  toggleSubtabla(key: string): void {
    this.subColapsadas.update((map) => ({
      ...map,
      [key]: !map[key],
    }));
  }

  tieneFichaNutriente(nombre: string): boolean {
    return resolverFichaNutriente(nombre) !== null;
  }

  abrirFichaEnWiki(nombre: string): void {
    this.ui.openNutriWiki(nombre, true);
  }
}
