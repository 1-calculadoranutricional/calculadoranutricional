import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { COMIDAS } from '../../data/nutrients.data';
import { NutritionStore } from '../../services/nutrition-store';
import {
  CeldaCalendario,
  EstadoResumenCalendario,
  formatDateReadable,
  formatMonthYearHeader,
  generarGrillaMes,
  parseDateString,
} from '../../utils/date-history.utils';

const DIAS_CABECERA = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-meal-calendar',
  template: `
    <div class="meal-calendar-root" role="region" aria-label="Historial de comidas">
      <div class="cal-nav-header">
        <button
          type="button"
          class="cal-nav-btn"
          (click)="mesAnterior()"
          aria-label="Mes anterior"
          title="Ver mes anterior"
        >
          <span class="material-symbols-outlined" aria-hidden="true">chevron_left</span>
        </button>

        <span class="cal-month-title">
          {{ tituloMes() }}
        </span>

        <button
          type="button"
          class="cal-nav-btn"
          (click)="mesSiguiente()"
          aria-label="Mes siguiente"
          title="Ver mes siguiente"
        >
          <span class="material-symbols-outlined" aria-hidden="true">chevron_right</span>
        </button>
      </div>

      <div class="cal-weekdays-row" aria-hidden="true">
        @for (dia of diasCabecera; track $index) {
          <span class="cal-weekday-label">{{ dia }}</span>
        }
      </div>

      <div class="cal-grid" role="grid" [attr.aria-label]="tituloMes()">
        @for (celda of celdas(); track celda.fechaStr) {
          @let info = resumenPorFecha()[celda.fechaStr];
          <button
            type="button"
            role="gridcell"
            class="cal-day-cell"
            [class.cal-other-month]="!celda.esMesActual"
            [class.cal-today]="celda.esHoy"
            [class.cal-selected]="celda.esSeleccionada"
            [class.cal-has-meals]="info && info.comidas.length > 0"
            [class.cal-status-verde]="info?.estadoResumen === 'verde'"
            [class.cal-status-amarillo]="info?.estadoResumen === 'amarillo'"
            [class.cal-status-rojo]="info?.estadoResumen === 'rojo'"
            [attr.aria-label]="obtenerEtiquetaCelda(celda, info)"
            [attr.aria-selected]="celda.esSeleccionada"
            [title]="obtenerTituloCelda(celda, info)"
            (click)="seleccionarFecha(celda.fechaStr)"
          >
            <span class="cal-day-num">{{ celda.diaNumero }}</span>
            <span class="cal-dots" aria-hidden="true">
              @if (info) {
                @if (tieneComida(info.comidas, 'Desayuno')) {
                  <span class="cal-dot cal-dot-desayuno" title="Desayuno"></span>
                }
                @if (tieneComida(info.comidas, 'Almuerzo')) {
                  <span class="cal-dot cal-dot-almuerzo" title="Almuerzo"></span>
                }
                @if (tieneComida(info.comidas, 'Merienda')) {
                  <span class="cal-dot cal-dot-merienda" title="Merienda"></span>
                }
                @if (tieneComida(info.comidas, 'Cena')) {
                  <span class="cal-dot cal-dot-cena" title="Cena"></span>
                }
              }
            </span>
          </button>
        }
      </div>

      <div class="cal-legend" aria-hidden="true">
        <span class="cal-legend-item">
          <span class="cal-dot cal-dot-desayuno"></span>
          <span>Desayuno</span>
        </span>
        <span class="cal-legend-item">
          <span class="cal-dot cal-dot-almuerzo"></span>
          <span>Almuerzo</span>
        </span>
        <span class="cal-legend-item">
          <span class="cal-dot cal-dot-merienda"></span>
          <span>Merienda</span>
        </span>
        <span class="cal-legend-item">
          <span class="cal-dot cal-dot-cena"></span>
          <span>Cena</span>
        </span>
      </div>
    </div>
  `,
})
export class MealCalendar {
  readonly store = inject(NutritionStore);

  readonly diasCabecera = DIAS_CABECERA;
  readonly comidas = COMIDAS;

  private readonly initialDate = parseDateString(this.store.fechaActiva()) ?? new Date();
  readonly displayYear = signal<number>(this.initialDate.getFullYear());
  readonly displayMonth = signal<number>(this.initialDate.getMonth());

  readonly tituloMes = computed<string>(() => {
    return formatMonthYearHeader(this.displayYear(), this.displayMonth());
  });

  readonly resumenPorFecha = computed(() => {
    return this.store.resumenFechasUsuarioActivo();
  });

  readonly celdas = computed<CeldaCalendario[]>(() => {
    return generarGrillaMes(
      this.displayYear(),
      this.displayMonth(),
      this.store.fechaActiva(),
      this.store.fechaHoy(),
    );
  });

  mesAnterior(): void {
    const m = this.displayMonth();
    const y = this.displayYear();
    if (m === 0) {
      this.displayMonth.set(11);
      this.displayYear.set(y - 1);
    } else {
      this.displayMonth.set(m - 1);
    }
  }

  mesSiguiente(): void {
    const m = this.displayMonth();
    const y = this.displayYear();
    if (m === 11) {
      this.displayMonth.set(0);
      this.displayYear.set(y + 1);
    } else {
      this.displayMonth.set(m + 1);
    }
  }

  irAHoy(): void {
    const hoyObj = parseDateString(this.store.fechaHoy()) ?? new Date();
    this.displayYear.set(hoyObj.getFullYear());
    this.displayMonth.set(hoyObj.getMonth());
    this.store.seleccionarFechaHoy();
  }

  seleccionarFecha(fechaStr: string): void {
    const targetObj = parseDateString(fechaStr);
    if (targetObj) {
      this.displayYear.set(targetObj.getFullYear());
      this.displayMonth.set(targetObj.getMonth());
    }
    this.store.seleccionarFecha(fechaStr);
  }

  tieneComida(lista: string[] | undefined, nombre: string): boolean {
    if (!lista) return false;
    const lower = nombre.toLowerCase();
    return lista.some((c) => c.toLowerCase() === lower);
  }

  private descripcionEstadoResumen(estado: EstadoResumenCalendario | null | undefined): string {
    if (estado === 'verde') return 'Objetivo cumplido';
    if (estado === 'amarillo') return 'Cerca del objetivo';
    if (estado === 'rojo') return 'Fuera de objetivo';
    return '';
  }

  obtenerTituloCelda(
    celda: CeldaCalendario,
    info: { comidas: string[]; totalKcal: number; estadoResumen?: EstadoResumenCalendario | null } | undefined,
  ): string {
    const readable = formatDateReadable(celda.fechaStr, this.store.fechaHoy());
    if (!info || info.comidas.length === 0) {
      return `${readable} (sin comidas registradas)`;
    }
    const comidasTexto = info.comidas.join(', ');
    const kcalTexto = Math.round(info.totalKcal);
    const estadoTexto = this.descripcionEstadoResumen(info.estadoResumen);
    return estadoTexto
      ? `${readable} · ${comidasTexto} (${kcalTexto} kcal) · ${estadoTexto}`
      : `${readable} · ${comidasTexto} (${kcalTexto} kcal)`;
  }

  obtenerEtiquetaCelda(
    celda: CeldaCalendario,
    info: { comidas: string[]; totalKcal: number; estadoResumen?: EstadoResumenCalendario | null } | undefined,
  ): string {
    const base = formatDateReadable(celda.fechaStr, this.store.fechaHoy());
    if (info && info.comidas.length > 0) {
      const estadoTexto = this.descripcionEstadoResumen(info.estadoResumen);
      return estadoTexto
        ? `${base}, ${info.comidas.join(', ')}, ${estadoTexto}`
        : `${base}, ${info.comidas.join(', ')}`;
    }
    return base;
  }
}
