import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { COMIDAS, DISTRIBUCION_VDR_BASE, VDR_BASE } from '../../data/nutrients.data';
import { DrawerController } from '../../services/drawer-controller';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import { MealCalendar } from '../meal-calendar/meal-calendar';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MealCalendar],
  selector: 'app-right-sidebar',
  template: `
    <div class="sidebar-content">
      <div class="menu-section menu-calendar-section">
        <div class="menu-section-header-row">
          <button
            type="button"
            class="menu-section-title menu-section-title-action"
            (click)="irAHoy()"
          >
            Historial de Comidas
          </button>
        </div>
        <app-meal-calendar />
      </div>

      <div class="menu-section">
        <div class="menu-section-title">Valores Diarios (VDR%)</div>
        <button type="button" class="menu-item" (click)="abrirDistribucion()">
          <span class="material-symbols-outlined" aria-hidden="true">pie_chart</span>
          <span>Distribución VDR%</span>
        </button>
        <button type="button" class="menu-item" (click)="abrirVdr()">
          <span class="material-symbols-outlined" aria-hidden="true">tune</span>
          <span>Personalizar VDR%</span>
        </button>
      </div>

      <div class="menu-section">
        <div class="menu-section-title">Alimentos y comidas</div>
        <button
          type="button"
          id="btn-crear-alimento"
          class="menu-item"
          (click)="abrirCrearAlimento()"
        >
          <span class="material-symbols-outlined" aria-hidden="true">add_circle</span>
          <span>Crear alimento</span>
        </button>
        <button
          type="button"
          id="btn-crear-comida"
          class="menu-item"
          (click)="abrirCrearComida()"
        >
          <span class="material-symbols-outlined" aria-hidden="true">restaurant_menu</span>
          <span>Crear comida</span>
        </button>
      </div>

      <div class="menu-section right-summary-box">
        <div class="menu-section-title right-summary-title">Metas activas</div>
        <div class="right-summary-row">
          <span>Fecha</span>
          <strong [title]="store.fechaActiva()">
            {{ store.fechaActivaLegible() }}
          </strong>
        </div>
        <div class="right-summary-row">
          <span>Perfil</span>
          <strong>{{ store.tituloCalculadora() }}</strong>
        </div>
        <div class="right-summary-row">
          <span>Energía diaria</span>
          <strong>{{ metaEnergia() }} kcal</strong>
        </div>
        @for (c of comidas; track c) {
          <div class="right-summary-row">
            <span>{{ c }}</span>
            <strong>{{ distribucion()[c] || 0 }}%</strong>
          </div>
        }
        <div class="right-summary-row right-summary-total">
          <span>Total</span>
          <strong>{{ totalDistribucion() }}%</strong>
        </div>
      </div>
    </div>
  `,
})
export class RightSidebar {
  private readonly ui = inject(UiOverlay);
  readonly store = inject(NutritionStore);
  private readonly drawer = inject(DrawerController);

  private readonly calendar = viewChild(MealCalendar);

  readonly comidas = COMIDAS;

  readonly metaEnergia = computed(() => {
    return Math.round(this.store.vdr()['Energía'] || VDR_BASE['Energía'] || 0);
  });

  readonly distribucion = computed(() => {
    return this.store.distribucionVDR() || DISTRIBUCION_VDR_BASE;
  });

  readonly totalDistribucion = computed(() => {
    const dist = this.distribucion();
    return COMIDAS.reduce((acc, c) => acc + (Number(dist[c]) || 0), 0);
  });

  irAHoy(): void {
    const cal = this.calendar();
    if (cal) {
      cal.irAHoy();
    } else {
      this.store.seleccionarFechaHoy();
    }
  }

  abrirDistribucion(): void {
    this.drawer.closeAll();
    this.ui.openPanel('panel2');
  }

  abrirVdr(): void {
    this.drawer.closeAll();
    this.ui.openPanel('panel');
  }

  abrirCrearAlimento(): void {
    this.drawer.closeAll();
    this.ui.openPanel('custom-food');
  }

  abrirCrearComida(): void {
    this.drawer.closeAll();
    this.ui.openPanel('custom-meal');
  }
}
