import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  calcularLimitesPreset,
  esNutrienteLimite,
  NUTRIENTES,
  PERFILES_LIMITES,
  PerfilLimitesId,
  VDR_BASE,
} from '../../data/nutrients.data';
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
  esLimite?: boolean;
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
  'Nutrientes no esenciales': 'shield',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-vdr-panel',
  imports: [EditableInput],
  template: `
    <div
      id="panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-vdr-panel"
      tabindex="-1"
      [attr.aria-hidden]="ui.activePanel() !== 'panel'"
      [inert]="ui.activePanel() !== 'panel'"
      [class.abierto]="ui.activePanel() === 'panel'"
    >
      <div class="barra">
        <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrarVDR()">×</button>
        <h2 id="titulo-vdr-panel" class="barra-titulo">Personalizar VDR%</h2>
        <button
          type="button"
          class="icon-button btn-guardar-icono"
          aria-label="Guardar VDR%"
          title="Guardar VDR%"
          (click)="guardarVDR()"
        >
          <span class="material-symbols-outlined icon" aria-hidden="true">save</span>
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

              <div
                [attr.hidden]="cardsColapsadas()[sec.categoria] ? 'until-found' : null"
                (beforematch)="expandirCard(sec.categoria)"
              >
                @if (sec.categoria === 'Nutrientes no esenciales') {
                  <div class="vdr-presets-box">
                    <div class="vdr-presets-header">
                      <span>Perfiles sugeridos ({{ energiaReferenciaPreset() }} kcal/día):</span>
                      <span class="vdr-presets-note">Admite límite 0 para restricción estricta</span>
                    </div>
                    <div class="vdr-presets-bar">
                      @for (perfil of perfilesLimites; track perfil.id) {
                        <button
                          type="button"
                          class="vdr-preset-btn"
                          [class.is-active]="perfilActivo() === perfil.id"
                          [attr.data-preset]="perfil.id"
                          [title]="perfil.subtitulo"
                          (click)="aplicarPerfilLimites(perfil.id)"
                        >
                          <span class="vdr-preset-label">{{ perfil.etiqueta }}</span>
                        </button>
                      }
                    </div>
                  </div>
                }

                @for (sub of sec.subtablas; track sub.titulo || $index) {
                  <table>
                    <caption class="visually-hidden">
                      {{ sub.titulo ? sec.categoria + ' — ' + sub.titulo : sec.categoria }}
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
                      @for (
                        fila of sub.filas;
                        track fila.tipo === 'subtitulo' ? 's:' + fila.subtitulo : 'n:' + fila.nutriente!.nombre
                      ) {
                        @if (fila.tipo === 'subtitulo') {
                          <tr
                            [class.hidden]="!!(sub.titulo && subColapsadas()[sec.categoria + ':' + sub.titulo])"
                          >
                            <td colspan="4" class="tabla-subcategoria">
                              {{ fila.subtitulo }}
                            </td>
                          </tr>
                        } @else if (fila.nutriente; as n) {
                          <tr
                            [class.hidden]="!!(sub.titulo && subColapsadas()[sec.categoria + ':' + sub.titulo])"
                          >
                            <td>{{ n.nombre }}</td>
                            <td (click)="enfocarCelda($event)">
                              <input
                                type="text"
                                [attr.inputmode]="fila.permiteDecimales ? 'decimal' : 'numeric'"
                                appEditableInput
                                [permitirDecimales]="true"
                                [attr.data-nutriente]="n.nombre"
                                [attr.data-decimales]="fila.permiteDecimales ? 'true' : 'false'"
                                [attr.data-limite]="n.esLimite ? 'true' : 'false'"
                                [attr.aria-label]="
                                  (n.esLimite ? 'Límite diario para ' : 'Meta diaria para ') +
                                  n.nombre +
                                  ' en ' +
                                  n.unidad
                                "
                                class="tabla-num-input"
                                placeholder="0.00"
                                autocomplete="off"
                                [value]="vdrInicial()[n.nombre] ?? ''"
                                (input)="onCeldaInput($event, n, !!fila.permiteDecimales)"
                              />
                            </td>
                            <td>{{ n.unidad }}</td>
                            <td [style.color]="estadoVdr(n).color">
                              {{ estadoVdr(n).txt }}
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

  private readonly tablaVdrRef = viewChild<ElementRef<HTMLDivElement>>('tablaVdr');

  private readonly decimalesPorNutriente = new Set<string>();

  readonly secciones: VdrSeccion[] = this.construirSecciones();
  readonly perfilesLimites = PERFILES_LIMITES;
  readonly cardsColapsadas = signal<Record<string, boolean>>({});
  readonly subColapsadas = signal<Record<string, boolean>>({});
  readonly perfilActivo = signal<PerfilLimitesId | null>(null);

  readonly userVdr = computed(() => {
    return this.store.vdr() || VDR_BASE;
  });

  readonly vdrDraft = signal<Record<string, number>>({});
  readonly vdrInicial = signal<Record<string, string | undefined>>({});

  readonly energiaReferenciaPreset = computed<number>(() => {
    const e = this.vdrDraft()['Energía'];
    return typeof e === 'number' && Number.isFinite(e) && e > 0 ? Math.round(e) : 2000;
  });

  constructor() {
    effect(() => {
      if (this.ui.activePanel() === 'panel') {
        const actual = this.userVdr();
        const textos: Record<string, string> = {};
        for (const [k, v] of Object.entries(actual)) {
          if (typeof v === 'number' && (v > 0 || (v === 0 && esNutrienteLimite(k)))) {
            if (v === 0) {
              textos[k] = '0';
            } else if (this.decimalesPorNutriente.has(k)) {
              textos[k] = Math.min(9999.99, parseFloat(v.toFixed(2))).toString();
            } else {
              textos[k] = Math.min(9999, Math.round(v)).toString();
            }
          }
        }
        this.vdrInicial.set(textos);
        this.vdrDraft.set({ ...actual });
        this.perfilActivo.set(null);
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

    const nodoTieneLimites = (nodo: unknown): boolean => {
      if (Array.isArray(nodo)) {
        return (nodo as NutrienteInfo[]).some((n) => Boolean(n.esLimite));
      }
      if (nodo && typeof nodo === 'object') {
        return Object.values(nodo as Record<string, unknown>).some((v) => nodoTieneLimites(v));
      }
      return false;
    };

    for (const [categoria, contenido] of Object.entries(NUTRIENTES)) {
      if (categoria.toLowerCase().includes('fisicoquímicas')) continue;
      const permiteDecimales =
        categoria === 'Micronutrientes' || categoria === 'Nutrientes no esenciales';
      const subtablas: VdrSubTabla[] = [];
      if (contenido && typeof contenido === 'object' && !Array.isArray(contenido)) {
        for (const [subCat, subCont] of Object.entries(contenido as Record<string, unknown>)) {
          const filas = extraer(subCont, permiteDecimales);
          if (filas.length > 0) {
            subtablas.push({
              titulo: subCat,
              esLimite: categoria === 'Nutrientes no esenciales' && nodoTieneLimites(subCont),
              filas,
            });
          }
        }
      } else {
        const filas = extraer(contenido, permiteDecimales);
        if (filas.length > 0) {
          subtablas.push({
            esLimite: categoria === 'Nutrientes no esenciales' && nodoTieneLimites(contenido),
            filas,
          });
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

  estadoVdr(n: NutrienteInfo): { txt: string; color: string } {
    const valor = this.vdrDraft()[n.nombre];
    if (typeof valor !== 'number' || !Number.isFinite(valor)) {
      return { txt: n.esLimite ? '—' : '0.0%', color: 'var(--text-secondary)' };
    }
    if (n.esLimite && valor === 0) {
      return { txt: 'Lím. 0', color: 'var(--green)' };
    }
    if (valor > 0) {
      return { txt: '100%', color: 'var(--green)' };
    }
    return { txt: n.esLimite ? '—' : '0.0%', color: 'var(--text-secondary)' };
  }

  aplicarPerfilLimites(perfilId: PerfilLimitesId): void {
    const limites = calcularLimitesPreset(perfilId, this.energiaReferenciaPreset());
    const cont = this.tablaVdrRef()?.nativeElement;

    this.vdrDraft.update((prev) => ({ ...prev, ...limites }));
    this.vdrInicial.update((prev) => {
      const next = { ...prev };
      for (const [nombre, valor] of Object.entries(limites)) {
        next[nombre] = valor === 0 ? '0' : parseFloat(valor.toFixed(2)).toString();
      }
      return next;
    });

    if (cont) {
      for (const [nombre, valor] of Object.entries(limites)) {
        const cel = cont.querySelector<HTMLInputElement>(`input[data-nutriente="${nombre}"]`);
        if (cel) {
          cel.value = valor === 0 ? '0' : parseFloat(valor.toFixed(2)).toString();
        }
      }
    }

    this.perfilActivo.set(perfilId);
    const info = this.perfilesLimites.find((p) => p.id === perfilId);
    this.ui.mostrarToast(
      `Perfil "${info?.etiqueta || perfilId}" aplicado. Tocá guardar para confirmar.`,
      2200,
      'info',
    );
  }

  onCeldaInput(event: Event, n: NutrienteInfo, permiteDecimales: boolean): void {
    const target = event.target as HTMLInputElement;
    let texto = target.value || '';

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

    if (target.value !== texto) {
      target.value = texto;
    }

    const limpio = texto.trim();
    const valor = parseFloat(limpio);
    this.vdrDraft.update((prev) => {
      const next = { ...prev };
      if (limpio !== '' && !isNaN(valor) && (valor > 0 || (n.esLimite && valor === 0))) {
        next[n.nombre] = valor;
      } else {
        delete next[n.nombre];
      }
      return next;
    });

    if (n.esLimite !== undefined) {
      this.perfilActivo.set(null);
    }
  }

  enfocarCelda(event: MouseEvent): void {
    const td = event.currentTarget as HTMLElement;
    const inputEl = td.querySelector<HTMLInputElement>('input');
    if (inputEl && event.target !== inputEl) {
      inputEl.focus();
    }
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
              .querySelectorAll<HTMLInputElement>('input[data-nutriente]')
              .forEach((cel) => {
                const nombre = cel.dataset['nutriente'];
                const permiteDec = cel.dataset['decimales'] === 'true';
                const esLim = cel.dataset['limite'] === 'true';
                const crudo = (cel.value || '').trim().replace(',', '.');
                if (crudo !== '') {
                  const valor = parseFloat(crudo);
                  if (nombre && !isNaN(valor) && (valor > 0 || (esLim && valor === 0))) {
                    nuevoVdr[nombre] = permiteDec
                      ? Math.min(9999.99, parseFloat(valor.toFixed(2)))
                      : Math.min(9999, Math.round(valor));
                  }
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
