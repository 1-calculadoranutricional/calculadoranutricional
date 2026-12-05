import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  Injectable,
  input,
  output,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE,
  MAT_NATIVE_DATE_FORMATS,
  NativeDateAdapter,
} from '@angular/material/core';
import { MatDatepicker, MatDatepickerModule } from '@angular/material/datepicker';
import {
  formatDatePartsToDisplay,
  formatDateToDisplay,
  MIN_BIRTH_YEAR,
  parseDisplayDate,
} from '../../utils/birth-date.utils';

@Injectable()
export class SpanishBirthDateAdapter extends NativeDateAdapter {
  override getFirstDayOfWeek(): number {
    return 1;
  }

  override format(date: Date, displayFormat: object): string {
    if (displayFormat === MAT_NATIVE_DATE_FORMATS.display.dateInput) {
      return formatDatePartsToDisplay(date.getDate(), date.getMonth() + 1, date.getFullYear());
    }
    return super.format(date, displayFormat);
  }

  override parse(value: unknown): Date | null {
    if (typeof value === 'string') {
      const parsed = parseDisplayDate(value);
      return parsed ? parsed.date : null;
    }
    return super.parse(value);
  }
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-birth-date-picker',
  imports: [MatDatepickerModule],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'es-ES' },
    { provide: DateAdapter, useClass: SpanishBirthDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: MAT_NATIVE_DATE_FORMATS },
  ],
  template: `
    <div class="custom-food-field sidebar-date-field">
      <label class="custom-food-label" for="sidebar-input-fecha">Fecha de nacimiento</label>

      <div class="sidebar-date-input-wrap">
        <button
          type="button"
          id="sidebar-date-open-material"
          class="sidebar-date-icon-btn"
          aria-label="Abrir calendario"
          title="Abrir calendario"
          (click)="openMaterialPicker()"
        >
          <span class="material-symbols-outlined" aria-hidden="true">calendar_month</span>
        </button>

        <input
          id="sidebar-input-fecha"
          type="text"
          class="custom-food-input sidebar-profile-input sidebar-profile-input-date sidebar-date-with-btn"
          [matDatepicker]="matPicker"
          [min]="minDateObj"
          [max]="maxDateObj"
          [value]="dateObjValue()"
          placeholder="DD/MM/AAAA"
          autocomplete="off"
          readonly
          aria-label="Fecha de nacimiento"
          (click)="openMaterialPicker()"
          (dateChange)="onMaterialDateChange($event.value)"
        />

        @if (fecha()) {
          <button
            type="button"
            id="sidebar-date-clear-material"
            class="sidebar-date-clear-btn"
            aria-label="Limpiar fecha"
            title="Limpiar fecha"
            (click)="clearDate()"
          >
            <span class="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        }

        <mat-datepicker
          #matPicker
          startView="multi-year"
          [startAt]="materialStartAt()"
          [touchUi]="isTouchViewport()"
          panelClass="nutri-mat-datepicker-panel"
        />
      </div>
    </div>
  `,
})
export class BirthDatePicker {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly fecha = input<string>('');
  readonly fechaChange = output<string>();

  private readonly matPickerRef = viewChild<MatDatepicker<Date>>('matPicker');

  readonly minDateObj = new Date(MIN_BIRTH_YEAR, 0, 1);
  readonly maxDateObj = new Date();
  readonly isTouchViewport = signal(false);

  readonly dateObjValue = computed(() => parseDisplayDate(this.fecha())?.date ?? null);

  readonly materialStartAt = computed(
    () => this.dateObjValue() ?? new Date(1995, 0, 1),
  );

  constructor() {
    if (isPlatformBrowser(this.platformId) && typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(max-width: 767px)');
      this.isTouchViewport.set(mql.matches);
      const onChange = (e: MediaQueryListEvent) => this.isTouchViewport.set(e.matches);
      mql.addEventListener('change', onChange);
      this.destroyRef.onDestroy(() => mql.removeEventListener('change', onChange));
    }
  }

  openMaterialPicker(): void {
    this.matPickerRef()?.open();
  }

  onMaterialDateChange(date: Date | null): void {
    if (!date) {
      this.fechaChange.emit('');
      return;
    }
    this.fechaChange.emit(formatDateToDisplay(date));
  }

  clearDate(): void {
    this.fechaChange.emit('');
    const picker = this.matPickerRef();
    if (picker?.opened) {
      picker.close();
    }
  }
}
