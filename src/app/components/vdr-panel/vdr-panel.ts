import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { NUTRIENTES, VDR_BASE } from '../../data/nutrients.data';
import { EditableInput } from '../../directives/editable-input';
import { NutrienteInfo } from '../../models/nutrition.model';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';

interface VdrFila {
  tipo: 'subtitulo' | 'nutriente';
  subtitulo?: string;
  nutriente?: NutrienteInfo;
  permiteDecimales?: boolean;
}

interface VdrSubTabla {
  titulo?: string;
  filas: VdrFila[];
}

interface VdrSeccion {
  categoria: string;
  icono: string;
  subtablas: VdrSubTabla[];
}

const CATEGORIA_ICONO: Record<string, string> = {
  'Peso Total': 'scale',
  Macronutrientes: 'pie_chart',
  Micronutrientes: 'science',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-vdr-panel',
  imports: [EditableInput],
  template: `
    <div id="panel" [class.abierto]="ui.activePanel() === 'panel'">
      <div class="barra">
        <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrarVDR()">×</button>
        <h3>Personalizar VDR%</h3>
        <button
          type="button"
          class="icon-button btn-guardar-icono"
          aria-label="Guardar VDR%"
          title="Guardar VDR%"
          (click)="guardarVDR()"
        >
          <span class="material-symbols-outlined icon">save</span>
        </button>
      </div>
      <div id="tabla-vdr" #tablaVdr class="full-page-body">
        @if (ui.activePanel() === 'panel') {
          @for (sec of secciones; track sec.categoria) {
            <section class="seccion-card meal-accent-multi">
              <button
                type="button"
                class="seccion-card-header seccion-card-header-toggle"
                [class.is-collapsed]="cardsColapsadas()[sec.categoria]"
                [attr.aria-expanded]="!cardsColapsadas()[sec.categoria]"
                (click)="toggleCard(sec.categoria)"
              >
                <span class="seccion-card-title seccion-card-title-with-icon">
                  <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">
                    {{ sec.icono }}
                  </span>
                  <span>{{ sec.categoria }}</span>
                </span>
                <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                  {{ cardsColapsadas()[sec.categoria] ? 'expand_more' : 'expand_less' }}
                </span>
              </button>

              <div [class.hidden]="cardsColapsadas()[sec.categoria]">
                @for (sub of sec.subtablas; track sub.titulo || $index) {
                  <table>
                    <thead>
                      <tr>
                        <th>Nutriente</th>
                        <th>Cantidad</th>
                        <th>Unidad</th>
                        <th>VDR%</th>
                      </tr>
                    </thead>
                    <tbody>
                      @if (sub.titulo) {
                        <tr>
                          <td colspan="4" class="tabla-categoria">
                            <button
                              type="button"
                              class="tabla-categoria-btn"
                              [attr.aria-expanded]="!subColapsadas()[sec.categoria + ':' + sub.titulo]"
                              (click)="toggleSubtabla(sec.categoria + ':' + sub.titulo)"
                            >
                              <span>{{ sub.titulo }}</span>
                              <span class="material-symbols-outlined tabla-sub-chevron" aria-hidden="true">
                                {{
                                  subColapsadas()[sec.categoria + ':' + sub.titulo]
                                    ? 'expand_more'
                                    : 'expand_less'
                                }}
                              </span>
                            </button>
                          </td>
                        </tr>
                      }
                      @for (fila of sub.filas; track $index) {
                        @if (fila.tipo === 'subtitulo') {
                          <tr [class.hidden]="sub.titulo && subColapsadas()[sec.categoria + ':' + sub.titulo]">
                            <td colspan="4" class="tabla-subcategoria">
                              {{ fila.subtitulo }}
                            </td>
                          </tr>
                        } @else if (fila.nutriente; as n) {
                          <tr [class.hidden]="sub.titulo && subColapsadas()[sec.categoria + ':' + sub.titulo]">
                            <td>{{ n.nombre }}</td>
                            <td (click)="enfocarCelda($event)">
                              <div
                                contenteditable="true"
                                [attr.inputmode]="fila.permiteDecimales ? 'decimal' : 'numeric'"
                                appEditableInput
                                [permitirDecimales]="true"
                                [attr.data-nutriente]="n.nombre"
                                [attr.data-decimales]="fila.permiteDecimales ? 'true' : 'false'"
                                [attr.aria-label]="'Meta diaria para ' + n.nombre + ' en ' + n.unidad"
                                class="w-full"
                                placeholder="0.00"
                                [textContent]="vdrInicial()[n.nombre] || ''"
                                (input)="onCeldaInput($event, n.nombre, !!fila.permiteDecimales)"
                              ></div>
                            </td>
                            <td>{{ n.unidad }}</td>
                            <td [style.color]="tieneValor(n.nombre) ? 'var(--green)' : 'var(--text-secondary)'">
                              {{ tieneValor(n.nombre) ? '100%' : '0.0%' }}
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
        }
      </div>
    </div>
  `,
})
export class VdrPanel {
  readonly ui = inject(UiOverlay);
  private readonly store = inject(NutritionStore);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly tablaVdrRef = viewChild<ElementRef<HTMLDivElement>>('tablaVdr');

  private readonly decimalesPorNutriente = new Set<string>();

  readonly secciones: VdrSeccion[] = this.construirSecciones();
  readonly cardsColapsadas = signal<Record<string, boolean>>({});
  readonly subColapsadas = signal<Record<string, boolean>>({});

  readonly userVdr = computed(() => {
    return this.store.vdr() || VDR_BASE;
  });

  readonly vdrDraft = signal<Record<string, number>>({});
  readonly vdrInicial = signal<Record<string, string>>({});

  constructor() {
    effect(() => {
      if (this.ui.activePanel() === 'panel') {
        const actual = this.userVdr();
        const textos: Record<string, string> = {};
        for (const [k, v] of Object.entries(actual)) {
          if (typeof v === 'number' && v > 0) {
            if (this.decimalesPorNutriente.has(k)) {
              textos[k] = Math.min(9999.99, parseFloat(v.toFixed(2))).toString();
            } else {
              textos[k] = Math.min(9999, Math.round(v)).toString();
            }
          }
        }
        this.vdrInicial.set(textos);
        this.vdrDraft.set({ ...actual });
      }
    });
  }

  private construirSecciones(): VdrSeccion[] {
    const res: VdrSeccion[] = [];
    const extraer = (nodo: unknown, permiteDecimales: boolean): VdrFila[] => {
      const filas: VdrFila[] = [];
      if (Array.isArray(nodo)) {
        (nodo as NutrienteInfo[]).forEach((n) => {
          if (permiteDecimales) {
            this.decimalesPorNutriente.add(n.nombre);
          }
          filas.push({ tipo: 'nutriente', nutriente: n, permiteDecimales });
        });
      } else if (nodo && typeof nodo === 'object') {
        for (const [subtitulo, subn] of Object.entries(nodo as Record<string, unknown>)) {
          const subFilas = extraer(subn, permiteDecimales);
          if (subFilas.length > 0) {
            filas.push({ tipo: 'subtitulo', subtitulo });
            filas.push(...subFilas);
          }
        }
      }
      return filas;
    };

    for (const [categoria, contenido] of Object.entries(NUTRIENTES)) {
      if (categoria.toLowerCase().includes('fisicoquímicas')) continue;
      const permiteDecimales = categoria === 'Micronutrientes';
      const subtablas: VdrSubTabla[] = [];
      if (contenido && typeof contenido === 'object' && !Array.isArray(contenido)) {
        for (const [subCat, subCont] of Object.entries(contenido as Record<string, unknown>)) {
          const filas = extraer(subCont, permiteDecimales);
          if (filas.length > 0) {
            subtablas.push({ titulo: subCat, filas });
          }
        }
      } else {
        const filas = extraer(contenido, permiteDecimales);
        if (filas.length > 0) {
          subtablas.push({ filas });
        }
      }

      if (subtablas.length > 0) {
        res.push({
          categoria,
          icono: CATEGORIA_ICONO[categoria] || 'tune',
          subtablas,
        });
      }
    }
    return res;
  }

  tieneValor(nombre: string): boolean {
    const valor = this.vdrDraft()[nombre];
    return typeof valor === 'number' && valor > 0;
  }

  onCeldaInput(event: Event, nombre: string, permiteDecimales: boolean): void {
    const target = event.target as HTMLElement;
    let texto = target.textContent || '';

    if (permiteDecimales) {
      texto = texto.replace(/[^0-9.,]/g, '').replace(',', '.');
      const partes = texto.split('.');
      if (partes.length > 2) texto = partes[0] + '.' + partes.slice(1).join('');

      const match = texto.match(/^(\d{0,4})(?:\.(\d{0,2}))?$/);
      if (!match) {
        const [enteros, decimales] = texto.split('.');
        const ent = (enteros || '').slice(0, 4);
        const dec = (decimales || '').slice(0, 2);
        texto = dec ? `${ent}.${dec}` : ent;
      }
    } else {
      texto = texto.replace(/[^0-9]/g, '').slice(0, 4);
    }

    if (isPlatformBrowser(this.platformId)) {
      const selRange = window.getSelection();
      const pos =
        selRange && selRange.rangeCount > 0 ? selRange.getRangeAt(0).startOffset : texto.length;

      target.textContent = texto;

      if (selRange) {
        const newRange = document.createRange();
        newRange.setStart(target.firstChild || target, Math.min(pos, texto.length));
        newRange.collapse(true);
        selRange.removeAllRanges();
        selRange.addRange(newRange);
      }
    }

    const valor = parseFloat(texto) || 0;
    this.vdrDraft.update((prev) => ({ ...prev, [nombre]: valor }));
  }

  enfocarCelda(event: MouseEvent): void {
    const td = event.currentTarget as HTMLElement;
    const editable = td.querySelector<HTMLElement>('[contenteditable="true"]');
    if (editable && event.target !== editable) {
      editable.focus();
    }
  }

  toggleCard(categoria: string): void {
    this.cardsColapsadas.update((map) => ({
      ...map,
      [categoria]: !map[categoria],
    }));
  }

  toggleSubtabla(key: string): void {
    this.subColapsadas.update((map) => ({
      ...map,
      [key]: !map[key],
    }));
  }

  cerrarVDR(): void {
    this.ui.closePanel('panel');
  }

  guardarVDR(): void {
    setTimeout(() => {
      this.ui.mostrarConfirmacion(
        '¿Querés guardar tus metas diarias de VDR%?',
        () => {
          const cont = this.tablaVdrRef()?.nativeElement;
          const nuevoVdr: Record<string, number> = {};
          if (cont) {
            cont
              .querySelectorAll<HTMLElement>('[contenteditable][data-nutriente]')
              .forEach((cel) => {
                const nombre = cel.dataset['nutriente'];
                const permiteDec = cel.dataset['decimales'] === 'true';
                const crudo = (cel.textContent || '').trim().replace(',', '.');
                const valor = parseFloat(crudo);
                if (nombre && !isNaN(valor) && valor > 0) {
                  nuevoVdr[nombre] = permiteDec
                    ? Math.min(9999.99, parseFloat(valor.toFixed(2)))
                    : Math.min(9999, Math.round(valor));
                }
              });
          }

          this.store.actualizarVDR(nuevoVdr);
          this.cerrarVDR();
          this.ui.syncScroll();
          this.ui.mostrarToast('Metas VDR% guardadas correctamente.', 2000, 'exito');
          this.store.enfocarPrimerPeso();
        },
        () => {
          this.ui.mostrarToast('Operación cancelada.', 1600, 'info');
        },
        {
          titulo: 'Guardar VDR%',
          tipo: 'guardar',
          textoAceptar: 'Guardar',
        },
      );
    }, 200);
  }
}
