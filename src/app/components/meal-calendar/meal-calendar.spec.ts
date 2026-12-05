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

    const legendLabels = Array.from(compiled.querySelectorAll('.cal-legend-item')).map((el) =>
      el.textContent?.trim(),
    );
    expect(legendLabels).toEqual(['Desayuno', 'Almuerzo', 'Merienda', 'Cena']);
    expect(compiled.querySelector('.cal-today-action')).toBeNull();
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

  it('applies green, yellow, and red status classes matching Resumen Total VDR% without double-counting today', () => {
    store.actualizarVDR({ Energía: 2000 });
    const hoy = store.fechaHoy();

    // Con solo 1 comida (500 kcal), Resumen Total aún no se muestra -> sin clase de estado
    store.agregarAlimento(
      'Desayuno',
      { nombre: 'Comida 1', composicion: { Energía: 500 } },
      100,
    );
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const hoyBtn = () => compiled.querySelector('.cal-today') as HTMLButtonElement;
    expect(hoyBtn().classList.contains('cal-status-verde')).toBe(false);
    expect(hoyBtn().classList.contains('cal-status-amarillo')).toBe(false);
    expect(hoyBtn().classList.contains('cal-status-rojo')).toBe(false);
    expect(store.resumenFechasUsuarioActivo()[hoy].totalKcal).toBe(500);

    // Completar 4 comidas llegando a 1000 kcal (50% < 90%) -> rojo
    store.agregarAlimento('Almuerzo', { nombre: 'Comida 2', composicion: { Energía: 200 } }, 100);
    store.agregarAlimento('Merienda', { nombre: 'Comida 3', composicion: { Energía: 150 } }, 100);
    store.agregarAlimento('Cena', { nombre: 'Comida 4', composicion: { Energía: 150 } }, 100);
    fixture.detectChanges();
    expect(store.resumenFechasUsuarioActivo()[hoy].totalKcal).toBe(1000);
    expect(hoyBtn().classList.contains('cal-status-rojo')).toBe(true);

    // Subir Cena a 1000 kcal -> total 1850 kcal (92.5%) -> amarillo
    store.agregarAlimento('Cena', { nombre: 'Extra amarilla', composicion: { Energía: 850 } }, 100);
    fixture.detectChanges();
    expect(hoyBtn().classList.contains('cal-status-amarillo')).toBe(true);
    expect(hoyBtn().classList.contains('cal-status-rojo')).toBe(false);

    // Subir Cena 150 kcal más -> total 2000 kcal (100.0%) -> verde
    store.agregarAlimento('Cena', { nombre: 'Meta exacta', composicion: { Energía: 150 } }, 100);
    fixture.detectChanges();
    expect(store.resumenFechasUsuarioActivo()[hoy].totalKcal).toBe(2000);
    expect(hoyBtn().classList.contains('cal-status-verde')).toBe(true);
    expect(hoyBtn().classList.contains('cal-status-amarillo')).toBe(false);
  });
});
