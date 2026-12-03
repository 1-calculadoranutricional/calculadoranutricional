import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { EditableInput } from '../../directives/editable-input';
import { EmojiCatalog } from '../../services/emoji-catalog';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import { calcularEdadDesdeTexto } from '../../utils/nutrition.utils';
import { EmojiPicker } from '../emoji-picker/emoji-picker';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-profile-editor',
  imports: [EditableInput, EmojiPicker],
  template: `
    <div
      #editorRoot
      id="editor-usuario"
      [class.hidden]="!store.editorUsuario().abierto"
    >
      <div #barraEditor class="barra">
        @if (store.editorUsuario().esEditar) {
          <button
            type="button"
            id="btn-eliminar-usuario"
            class="icon-button barra-btn-danger"
            aria-label="Eliminar perfil"
            title="Eliminar perfil"
            (mousedown)="bloquearModoFoco()"
            (click)="eliminar()"
          >
            <span class="material-symbols-outlined icon" aria-hidden="true">delete</span>
          </button>
        } @else {
          <button
            type="button"
            id="btn-cancelar"
            class="icon-button cerrar"
            aria-label="Cancelar"
            title="Cancelar"
            (click)="cancelar()"
          >
            ×
          </button>
        }

        <h2 id="titulo-editor" class="barra-titulo">{{ store.editorUsuario().titulo }}</h2>

        <button
          type="button"
          id="btn-guardar-usuario"
          class="icon-button btn-guardar-icono"
          aria-label="Guardar perfil"
          title="Guardar perfil"
          (mousedown)="bloquearModoFoco()"
          (click)="guardar()"
        >
          <span class="material-symbols-outlined icon" aria-hidden="true">save</span>
        </button>
      </div>

      <div class="full-page-body editor-usuario-body">
        <section class="seccion-card meal-accent-multi">
          <div id="avatar-preview" class="perfil-avatar editor-avatar-preview" aria-live="polite">
            <span class="emoji">{{ avatarSeleccionado() }}</span>
          </div>

          <div class="datos-usuario">
            <div class="custom-food-field campo-integrado campo-nombre">
              <label class="custom-food-label" for="input-nombre-usuario">Nombre</label>
              <input
                #nombreEl
                id="input-nombre-usuario"
                type="text"
                class="custom-food-input input-integrado input-nombre-centrado"
                appEditableInput
                [maxDigitos]="23"
                maxlength="23"
                placeholder="Nombre del perfil"
                autocomplete="off"
                (focus)="onCampoFocus()"
                (blur)="onCampoBlur($event)"
              />
            </div>

            <div class="fila-campos">
              <div class="custom-food-field campo-integrado">
                <label class="custom-food-label" for="input-fecha">Fecha de nacimiento</label>
                <input
                  #fechaEl
                  id="input-fecha"
                  type="text"
                  class="custom-food-input input-integrado"
                  appEditableInput
                  [maxDigitos]="10"
                  maxlength="10"
                  inputmode="numeric"
                  placeholder="Ej: 14/01/1997"
                  autocomplete="off"
                  (focus)="onCampoFocus()"
                  (blur)="onCampoBlur($event)"
                  (input)="onFechaInput()"
                />
              </div>

              <div class="custom-food-field campo-integrado">
                <label class="custom-food-label" for="input-edad">Edad</label>
                <input
                  #edadEl
                  id="input-edad"
                  type="text"
                  class="custom-food-input input-integrado"
                  appEditableInput
                  [soloEnteros]="true"
                  [maxDigitos]="3"
                  maxlength="3"
                  inputmode="decimal"
                  placeholder="Ej: 28 (años)"
                  autocomplete="off"
                  (focus)="onCampoFocus()"
                  (blur)="onCampoBlur($event)"
                />
              </div>

              <div class="custom-food-field campo-integrado">
                <label class="custom-food-label" for="input-altura">Altura (cm)</label>
                <input
                  #alturaEl
                  id="input-altura"
                  type="text"
                  class="custom-food-input input-integrado"
                  appEditableInput
                  [soloEnteros]="true"
                  [maxDigitos]="3"
                  maxlength="3"
                  inputmode="decimal"
                  placeholder="Ej: 178"
                  autocomplete="off"
                  (focus)="onCampoFocus()"
                  (blur)="onCampoBlur($event)"
                />
              </div>

              <div class="custom-food-field campo-integrado">
                <label class="custom-food-label" for="input-peso">Peso (kg)</label>
                <input
                  #pesoEl
                  id="input-peso"
                  type="text"
                  class="custom-food-input input-integrado"
                  appEditableInput
                  [soloEnteros]="true"
                  [maxDigitos]="3"
                  maxlength="3"
                  inputmode="decimal"
                  placeholder="Ej: 65"
                  autocomplete="off"
                  (focus)="onCampoFocus()"
                  (blur)="onCampoBlur($event)"
                />
              </div>
            </div>
          </div>
        </section>

        <app-emoji-picker
          [activo]="store.editorUsuario().abierto"
          (emojiSeleccionado)="onEmojiSeleccionado($event)"
        />
      </div>
    </div>
  `,
})
export class ProfileEditor {
  readonly store = inject(NutritionStore);
  private readonly catalog = inject(EmojiCatalog);
  private readonly ui = inject(UiOverlay);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private readonly editorRootRef = viewChild<ElementRef<HTMLDivElement>>('editorRoot');
  private readonly barraEditorRef = viewChild<ElementRef<HTMLDivElement>>('barraEditor');
  private readonly nombreRef = viewChild<ElementRef<HTMLInputElement>>('nombreEl');
  private readonly fechaRef = viewChild<ElementRef<HTMLInputElement>>('fechaEl');
  private readonly edadRef = viewChild<ElementRef<HTMLInputElement>>('edadEl');
  private readonly alturaRef = viewChild<ElementRef<HTMLInputElement>>('alturaEl');
  private readonly pesoRef = viewChild<ElementRef<HTMLInputElement>>('pesoEl');

  readonly avatarSeleccionado = signal<string>('🙂');

  private modoFocoBloqueado = false;
  private lenguaTimeout1: ReturnType<typeof setTimeout> | null = null;
  private lenguaTimeout2: ReturnType<typeof setTimeout> | null = null;
  private focusTimer: ReturnType<typeof setTimeout> | null = null;
  private wasAbierto = false;
  private wasModalVisible = false;

  constructor() {
    effect(() => {
      const state = this.store.editorUsuario();
      if (!isPlatformBrowser(this.platformId)) return;

      if (state.abierto && !this.wasAbierto) {
        this.wasAbierto = true;
        this.inicializarEditor(state);
      } else if (!state.abierto && this.wasAbierto) {
        this.wasAbierto = false;
        this.limpiarTimersLengua();
        this.restaurarModoFoco();
      }
    });

    effect(() => {
      const modalVisible = this.ui.confirmacion().visible;
      if (this.wasModalVisible && !modalVisible && this.modoFocoBloqueado) {
        this.restaurarModoFoco();
      }
      this.wasModalVisible = modalVisible;
    });

    this.destroyRef.onDestroy(() => {
      this.limpiarTimersLengua();
      if (this.focusTimer !== null) clearTimeout(this.focusTimer);
    });
  }

  private inicializarEditor(state: ReturnType<NutritionStore['editorUsuario']>): void {
    const emojiInicial =
      state.emojiInicial && this.catalog.isEmojiSupported(state.emojiInicial)
        ? this.catalog.normalizarEmojiGuardado(state.emojiInicial)
        : '🙂';
    this.avatarSeleccionado.set(emojiInicial);
    this.modoFocoBloqueado = false;

    const nombreEl = this.nombreRef()?.nativeElement;
    const fechaEl = this.fechaRef()?.nativeElement;
    const edadEl = this.edadRef()?.nativeElement;
    const alturaEl = this.alturaRef()?.nativeElement;
    const pesoEl = this.pesoRef()?.nativeElement;

    if (nombreEl) nombreEl.value = state.nombreInicial || '';

    const u =
      state.esEditar && state.editandoKey
        ? this.store.usuariosMap()[state.editandoKey]
        : undefined;

    if (u) {
      if (fechaEl) fechaEl.value = u.fechaNacimiento || '';
      if (pesoEl) pesoEl.value = u.peso != null ? String(u.peso) : '';
      if (alturaEl) alturaEl.value = u.altura != null ? String(u.altura) : '';
      if (edadEl) edadEl.value = u.edad != null ? String(u.edad) : '';
    } else {
      if (fechaEl) fechaEl.value = '';
      if (pesoEl) pesoEl.value = '';
      if (alturaEl) alturaEl.value = '';
      if (edadEl) edadEl.value = '';
    }

    this.activarModoFoco();

    if (!state.esEditar) {
      this.limpiarTimersLengua();
      this.lenguaTimeout1 = setTimeout(() => {
        const original = this.avatarSeleccionado();
        this.avatarSeleccionado.set('😛');
        this.lenguaTimeout2 = setTimeout(() => {
          this.avatarSeleccionado.set(original);
        }, 500);
      }, 2000);
    }

    if (this.focusTimer !== null) clearTimeout(this.focusTimer);
    this.focusTimer = setTimeout(() => {
      if (!nombreEl) return;
      nombreEl.focus();
      const len = nombreEl.value.length;
      if (typeof nombreEl.setSelectionRange === 'function') {
        nombreEl.setSelectionRange(len, len);
      }
    }, 0);
  }

  private limpiarTimersLengua(): void {
    if (this.lenguaTimeout1 !== null) {
      clearTimeout(this.lenguaTimeout1);
      this.lenguaTimeout1 = null;
    }
    if (this.lenguaTimeout2 !== null) {
      clearTimeout(this.lenguaTimeout2);
      this.lenguaTimeout2 = null;
    }
  }

  private getElementosAOcultar(): HTMLElement[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    return Array.from(
      this.doc.querySelectorAll<HTMLElement>(
        '#panel1 .barra:not(#editor-usuario .barra), #panel1 .perfiles-panel-body',
      ),
    );
  }

  private activarModoFoco(): void {
    const editor = this.editorRootRef()?.nativeElement;
    const barra = this.barraEditorRef()?.nativeElement;
    if (!editor || !barra) return;

    this.getElementosAOcultar().forEach((el) => (el.style.display = 'none'));
    barra.style.display = 'flex';
    editor.classList.add('editor-foco-activo');
  }

  private desactivarModoFoco(e?: FocusEvent): void {
    if (this.modoFocoBloqueado) return;
    const editor = this.editorRootRef()?.nativeElement;
    const newFocus = e?.relatedTarget as Node | null;
    if (newFocus && editor?.contains(newFocus)) return;

    setTimeout(() => {
      if (this.modoFocoBloqueado || this.store.editorUsuario().abierto) return;
      this.getElementosAOcultar().forEach((el) => (el.style.display = ''));
      editor?.classList.remove('editor-foco-activo');
    }, 0);
  }

  private restaurarModoFoco(): void {
    const editor = this.editorRootRef()?.nativeElement;
    const barra = this.barraEditorRef()?.nativeElement;
    this.getElementosAOcultar().forEach((el) => (el.style.display = ''));
    if (barra) barra.style.display = 'flex';
    editor?.classList.remove('editor-foco-activo');
    this.modoFocoBloqueado = false;
  }

  onCampoFocus(): void {
    this.activarModoFoco();
  }

  onCampoBlur(event: FocusEvent): void {
    this.desactivarModoFoco(event);
  }

  onFechaInput(): void {
    const fechaEl = this.fechaRef()?.nativeElement;
    const edadEl = this.edadRef()?.nativeElement;
    if (!fechaEl || !edadEl) return;

    const fecha = fechaEl.value.trim();
    const edad = calcularEdadDesdeTexto(fecha);
    edadEl.value = edad !== null ? String(edad) : '';
  }

  onEmojiSeleccionado(emoji: string): void {
    const normalizado = this.catalog.normalizarEmojiGuardado(emoji);
    if (this.catalog.isEmojiSupported(normalizado)) {
      this.avatarSeleccionado.set(normalizado);
    }
  }

  bloquearModoFoco(): void {
    this.modoFocoBloqueado = true;
  }

  cancelar(): void {
    this.store.cerrarEditorUsuario();
    this.restaurarModoFoco();
    this.store.verificarLluvia();
  }

  eliminar(): void {
    this.modoFocoBloqueado = true;
    setTimeout(() => {
      this.store.eliminarUsuario();
    }, 200);
  }

  guardar(): void {
    const nombreEl = this.nombreRef()?.nativeElement;
    const fechaEl = this.fechaRef()?.nativeElement;
    const edadEl = this.edadRef()?.nativeElement;
    const pesoEl = this.pesoRef()?.nativeElement;
    const alturaEl = this.alturaRef()?.nativeElement;
    if (!nombreEl) return;

    const nombreInput = nombreEl.value.trim();

    if (!nombreInput) {
      setTimeout(() => {
        this.ui.mostrarToast('Escribí un nombre para el perfil.', 2000, 'error');
        this.modoFocoBloqueado = false;
      }, 200);

      setTimeout(() => {
        nombreEl.focus();
      }, 1301);
      return;
    }

    const editKey = this.store.editorUsuario().editandoKey;
    const map = this.store.usuariosMap();
    const existe = editKey
      ? Object.values(map).some((u) => u.nombreVisual === nombreInput && u !== map[editKey])
      : Object.values(map).some((u) => u.nombreVisual === nombreInput);

    if (existe) {
      setTimeout(() => {
        this.ui.mostrarToast('Ese nombre ya existe.', 2000, 'error');
        this.modoFocoBloqueado = false;
      }, 200);

      setTimeout(() => {
        nombreEl.focus();
      }, 1301);
      return;
    }

    this.modoFocoBloqueado = true;

    setTimeout(() => {
      this.ui.mostrarConfirmacion(
        '¿Querés guardar este perfil?',
        () => {
          nombreEl.blur();

          const limpiarNumero = (el: HTMLInputElement | undefined): number | null => {
            if (!el) return null;
            const raw = el.value.trim().replace(',', '.');
            if (!raw) return null;
            const n = parseFloat(raw);
            return Number.isFinite(n) ? n : null;
          };

          const peso = limpiarNumero(pesoEl);
          const altura = limpiarNumero(alturaEl);
          const fechaNacimiento = fechaEl ? fechaEl.value.trim() : '';
          const edadDesdeFecha = calcularEdadDesdeTexto(fechaNacimiento);
          const edad = fechaNacimiento ? edadDesdeFecha : limpiarNumero(edadEl);

          this.store.guardarPerfil({
            nombreInput,
            emoji: this.avatarSeleccionado(),
            fechaNacimiento,
            edad,
            peso,
            altura,
          });
          this.restaurarModoFoco();
        },
        () => {
          this.ui.mostrarToast('Operación cancelada.', 1600, 'info');
          this.restaurarModoFoco();
        },
        {
          titulo: 'Guardar perfil',
          tipo: 'guardar',
          textoAceptar: 'Aceptar',
        },
      );
    }, 200);
  }
}
