import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MealCalendar } from './meal-calendar';
import { NutritionStore } from '../../services/nutrition-store';
import { getLocalDateString } from '../../utils/date-history.utils';

describe('MealCalendar Component', () => {
  let component: MealCalendar;
  let fixture: ComponentFixture<MealCalendar>;
  let store: NutritionStore;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [MealCalendar],
    }).compileComponents();

    fixture = TestBed.createComponent(MealCalendar);
    component = fixture.componentInstance;
    store = TestBed.inject(NutritionStore);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders monthly calendar with 7 columns and weekday labels', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const grid = compiled.querySelector('.cal-grid');
    expect(grid).toBeTruthy();

    const weekdayLabels = compiled.querySelectorAll('.cal-weekday-label');
    expect(weekdayLabels.length).toBe(7);
    expect(weekdayLabels[0].textContent?.trim()).toBe('L');
    expect(weekdayLabels[6].textContent?.trim()).toBe('D');
  });

  it('navigates across months with previous and next buttons', () => {
    const initialTitle = component.tituloMes();
    component.mesSiguiente();
    fixture.detectChanges();
    expect(component.tituloMes()).not.toBe(initialTitle);

    component.mesAnterior();
    fixture.detectChanges();
    expect(component.tituloMes()).toBe(initialTitle);
  });

  it('selects a date and updates store.fechaActiva and history state', () => {
    const hoyStr = getLocalDateString();
    expect(store.fechaActiva()).toBe(hoyStr);
    expect(store.esFechaHistorica()).toBe(false);

    // Seleccionar una fecha histórica fija
    component.seleccionarFecha('2026-11-15');
    fixture.detectChanges();

    expect(store.fechaActiva()).toBe('2026-11-15');
    expect(store.esFechaHistorica()).toBe(true);

    // Botón hoy vuelve a la fecha actual
    component.irAHoy();
    fixture.detectChanges();

    expect(store.fechaActiva()).toBe(hoyStr);
    expect(store.esFechaHistorica()).toBe(false);
  });

  it('shows meal indicator dots when meals are recorded for a date', () => {
    // Agregar un alimento al desayuno en la fecha activa
    store.agregarAlimento('Desayuno', {
      nombre: 'Avena integral',
      composicion: { Energía: 389, Proteínas: 16 },
    }, 50);
    fixture.detectChanges();

    const resumen = store.resumenFechasUsuarioActivo();
    const hoy = store.fechaHoy();
    expect(resumen[hoy]).toBeDefined();
    expect(resumen[hoy].comidas).toContain('Desayuno');

    // Comprobar que en la celda de hoy se renderiza el dot de desayuno
    const compiled = fixture.nativeElement as HTMLElement;
    const dotDesayuno = compiled.querySelector('.cal-today .cal-dot-desayuno');
    expect(dotDesayuno).toBeTruthy();
  });
});
