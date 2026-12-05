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
import { COMIDAS, DISTRIBUCION_VDR_BASE } from '../../data/nutrients.data';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-distribution-panel',
  template: `
    <div
      id="panel2"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-panel2"
      tabindex="-1"
      [attr.aria-hidden]="ui.activePanel() !== 'panel2'"
      [inert]="ui.activePanel() !== 'panel2'"
      [class.abierto]="ui.activePanel() === 'panel2'"
    >
      <div class="barra">
        <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrar()">×</button>
        <h2 id="titulo-panel2" class="barra-titulo">Distribución VDR%</h2>
        <button
          type="button"
          class="icon-button btn-guardar-icono"
          aria-label="Guardar distribución VDR%"
          title="Guardar distribución VDR%"
          (click)="guardar()"
        >
          <span class="material-symbols-outlined icon" aria-hidden="true">save</span>
        </button>
      </div>
      <div id="tabla-distribucion-vdr" #tablaDist class="full-page-body">
        @if (ui.activePanel() === 'panel2') {
          <section class="seccion-card meal-accent-multi">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">
                  pie_chart
                </span>
                <span>Porcentaje por comida</span>
              </span>
              <span
                class="seccion-card-count"
                [style.color]="totalActual() === 100 ? 'var(--green)' : 'var(--red)'"
              >
                {{ totalActual() === 100 ? 'Total: 100%' : totalActual() + '% de 100%' }}
              </span>
            </div>

            <p class="custom-food-hint custom-food-hint-compact">
              Distribuí el porcentaje diario aplicable a metas VDR% y límites máximos en cada comida.
            </p>

            <table>
              <caption class="visually-hidden">Distribución diaria de VDR% por comida</caption>
              <thead>
                <tr>
                  <th scope="col">Comida</th>
                  <th scope="col">Cantidad</th>
                  <th scope="col">Unidad</th>
                  <th scope="col">VDR%</th>
                </tr>
              </thead>
              <tbody>
                @for (c of comidas; track c) {
                  <tr>
                    <td>{{ c }}</td>
                    <td>—</td>
                    <td>—</td>
                    <td (click)="enfocarCelda($event)">
                      <span class="dist-input-wrap">
                        <span
                          class="dist-input-sizer"
                          [attr.data-value]="draft()[c] ? draft()[c] + '' : '0'"
                        >
                          <input
                            type="text"
                            inputmode="numeric"
                            size="1"
                            maxlength="3"
                            [attr.data-comida]="c"
                            [attr.aria-label]="'Porcentaje de ' + c"
                            class="tabla-num-input tabla-num-input-inline"
                            placeholder="0"
                            [value]="inputInicial()[c]"
                            (input)="onValorInput($event, c)"
                            (keydown)="onInputKeydown($event)"
                          />
                        </span>
                        <span class="dist-percent-symbol" aria-hidden="true">%</span>
                      </span>
                    </td>
                  </tr>
                }
                <tr class="dist-total-row">
                  <td>Total</td>
                  <td>—</td>
                  <td>—</td>
                  <td [style.color]="totalActual() === 100 ? 'var(--green)' : 'var(--red)'">
                    {{ totalActual() }}%
                  </td>
                </tr>
              </tbody>
            </table>

            <button type="button" class="btn-secundario" (click)="restablecerEquitativo()">
              <span class="material-symbols-outlined" aria-hidden="true">balance</span>
              <span>Restablecer 25% en cada comida</span>
            </button>
          </section>
        }
      </div>
    </div>
  `,
})
export class DistributionPanel {
  readonly ui = inject(UiOverlay);
  private readonly store = inject(NutritionStore);

  private readonly tablaDistRef = viewChild<ElementRef<HTMLDivElement>>('tablaDist');

  readonly comidas = COMIDAS;
  readonly draft = signal<Record<string, number>>({ ...DISTRIBUCION_VDR_BASE });
  readonly inputInicial = signal<Record<string, string>>({
    Desayuno: '25',
    Almuerzo: '25',
    Merienda: '25',
    Cena: '25',
  });

  readonly totalActual = computed(() => {
    const d = this.draft();
    return COMIDAS.reduce((acc, c) => acc + (Number(d[c]) || 0), 0);
  });

  constructor() {
    effect(() => {
      if (this.ui.activePanel() === 'panel2') {
        const base = this.store.distribucionVDR() || DISTRIBUCION_VDR_BASE;
        const inicial: Record<string, number> = {};
        const textos: Record<string, string> = {};
        COMIDAS.forEach((c) => {
          const val = Number(base[c]) || 0;
          inicial[c] = val;
          textos[c] = val > 0 ? String(val) : '';
        });
        inicial['Total'] = 100;
        this.draft.set(inicial);
        this.inputInicial.set(textos);
      }
    });
  }

  onValorInput(event: Event, comida: string): void {
    const inputEl = event.target as HTMLInputElement;
    const limpio = inputEl.value.replace(/[^0-9]/g, '').slice(0, 3);
    let num = limpio ? parseInt(limpio, 10) : 0;
    if (num > 100) num = 100;
    const textoFinal = limpio === '' ? '' : String(num);
    if (inputEl.value !== textoFinal) {
      inputEl.value = textoFinal;
    }

    const siguiente = { ...this.draft(), [comida]: num };
    siguiente['Total'] = COMIDAS.reduce((acc, c) => acc + (Number(siguiente[c]) || 0), 0);
    this.draft.set(siguiente);
    this.store.setDistribucionTemp(comida, num);
  }

  onInputKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== 'Tab') return;
    const cont = this.tablaDistRef()?.nativeElement;
    if (!cont) return;
    event.preventDefault();
    const inputs = Array.from(cont.querySelectorAll<HTMLInputElement>('input.tabla-num-input'));
    const idx = inputs.indexOf(event.target as HTMLInputElement);
    const next = event.shiftKey ? inputs[idx - 1] : inputs[idx + 1];
    if (next) {
      next.focus();
      next.select();
    }
  }

  enfocarCelda(event: MouseEvent): void {
    const td = event.currentTarget as HTMLElement;
    const inputEl = td.querySelector<HTMLInputElement>('input');
    if (inputEl && event.target !== inputEl) {
      inputEl.focus();
    }
  }

  restablecerEquitativo(): void {
    const equitativo: Record<string, number> = { ...DISTRIBUCION_VDR_BASE };
    this.draft.set(equitativo);
    this.inputInicial.set({
      Desayuno: '25',
      Almuerzo: '25',
      Merienda: '25',
      Cena: '25',
    });
    COMIDAS.forEach((c) => this.store.setDistribucionTemp(c, 25));

    const cont = this.tablaDistRef()?.nativeElement;
    if (cont) {
      cont.querySelectorAll<HTMLInputElement>('input[data-comida]').forEach((el) => {
        el.value = '25';
      });
    }
  }

  cerrar(): void {
    this.store.descartarDistribucionTemp();
    this.ui.closePanel('panel2');
  }

  guardar(): void {
    const total = this.totalActual();
    if (total !== 100) {
      this.ui.mostrarAviso(
        `El total de las cuatro comidas sí o sí debe dar 100% (actualmente suma ${total}%).`,
        {
          titulo: 'Total incompleto',
          textoBoton: 'Entendido',
          tipo: 'alerta',
        },
      );
      return;
    }

    setTimeout(() => {
      this.ui.mostrarConfirmacion(
        '¿Querés guardar esta distribución de VDR% por comida?',
        () => {
          const finalDist: Record<string, number> = { ...this.draft(), Total: 100 };
          this.store.actualizarDistribucion(finalDist);

          this.ui.closePanel('panel2');
          this.ui.mostrarToast('Distribución VDR% guardada correctamente.', 3200, 'exito');
          this.store.enfocarPrimerPeso();
        },
        () => {
          this.ui.mostrarToast('Operación cancelada.', 3200, 'info');
        },
        {
          titulo: 'Guardar distribución VDR%',
          tipo: 'guardar',
          textoAceptar: 'Guardar',
        },
      );
    }, 200);
  }
}
