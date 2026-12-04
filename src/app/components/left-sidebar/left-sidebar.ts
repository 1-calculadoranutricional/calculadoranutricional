import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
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
import Sortable from 'sortablejs';
import { EditableInput } from '../../directives/editable-input';
import { DrawerController } from '../../services/drawer-controller';
import { EmojiCatalog } from '../../services/emoji-catalog';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import {
  calcularEdadDesdeTexto,
  dividirNombrePerfil,
  NombrePerfilPartes,
} from '../../utils/nutrition.utils';
import { EmojiPicker } from '../emoji-picker/emoji-picker';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-left-sidebar',
  imports: [EditableInput, EmojiPicker],
  template: `
    <div class="sidebar-content">
      <div class="menu-section">
        <div class="menu-section-title">Perfiles</div>

        <div
          #listaUsuarios
          id="sidebar-lista-usuarios"
          class="sidebar-lista-usuarios sin-scrollbar"
          [class.con-perfiles]="store.perfilesHumanos().length > 0"
        >
          @for (perfil of store.perfilesHumanos(); track perfil.nombre) {
            <div
              class="sidebar-perfil-item"
              [class.active]="perfil.nombre === store.usuarioActivo()"
              [attr.data-nombre]="perfil.nombre"
              tabindex="0"
              role="button"
              [attr.aria-pressed]="perfil.nombre === store.usuarioActivo()"
              (click)="seleccionarPerfil(perfil.nombre)"
              (keydown.enter)="seleccionarPerfil(perfil.nombre)"
              (keydown.space)="$event.preventDefault(); seleccionarPerfil(perfil.nombre)"
            >
              <div class="perfil-avatar">
                <span class="emoji" aria-hidden="true">{{ perfil.emoji || '🙂' }}</span>
                <span class="perfil-nombre">
                  @let partes = dividirNombre(perfil.nombreVisual);
                  <span class="perfil-nombre-linea">{{ partes.nombrePrincipal }}</span>
                  @if (partes.apellido) {
                    {{ ' ' }}<span class="perfil-nombre-linea">{{ partes.apellido }}</span>
                  }
                </span>
              </div>
            </div>
          }

          <div
            id="btn-crear-perfil-sidebar"
            class="sidebar-perfil-item add"
            [class.active]="creadorAbierto() && !editandoKey()"
            tabindex="0"
            role="button"
            [attr.aria-expanded]="creadorAbierto() && !editandoKey()"
            aria-controls="sidebar-profile-creator"
            (click)="toggleCreador()"
            (keydown.enter)="toggleCreador()"
            (keydown.space)="$event.preventDefault(); toggleCreador()"
          >
            <div class="perfil-avatar add">
              <span class="emoji" aria-hidden="true">+</span>
              <span class="perfil-nombre">Crear perfil</span>
            </div>
          </div>
        </div>

        @if (store.perfilesHumanos().length > 0 && store.esPerfilHumanoActivo() && !creadorAbierto()) {
          <button
            #btnEditar
            type="button"
            id="sidebar-btn-editar-perfiles"
            class="menu-item sidebar-edit-profile-btn"
            (click)="editarPerfilActivo()"
          >
            <span class="material-symbols-outlined" aria-hidden="true">edit</span>
            <span>Editar perfil</span>
          </button>
        }

        @if (creadorAbierto()) {
          <div id="sidebar-profile-creator" class="sidebar-profile-creator">
            <section class="seccion-card meal-accent-multi sidebar-profile-card" aria-label="Configurar perfil">
              <button
                type="button"
                class="seccion-card-header seccion-card-header-toggle"
                [class.is-collapsed]="datosColapsados()"
                [attr.aria-expanded]="!datosColapsados()"
                aria-controls="sidebar-profile-card-body"
                (click)="toggleDatosColapsados()"
              >
                <span class="seccion-card-title seccion-card-title-with-icon">
                  <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                    {{ editandoKey() ? 'edit' : 'badge' }}
                  </span>
                  <span>{{ editandoKey() ? 'Editar perfil' : 'Nuevo perfil' }}</span>
                </span>
                <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                  {{ datosColapsados() ? 'expand_more' : 'expand_less' }}
                </span>
              </button>

              <div
                id="sidebar-profile-card-body"
                [attr.hidden]="datosColapsados() ? 'until-found' : null"
                (beforematch)="expandirDatos()"
              >
                <div id="sidebar-avatar-preview" class="perfil-avatar sidebar-avatar-preview" aria-live="polite">
                  <span class="emoji">{{ avatarSeleccionado() }}</span>
                </div>

                <div class="sidebar-profile-form">
                  <div class="custom-food-field">
                    <label class="custom-food-label" for="sidebar-input-nombre-usuario">Nombre</label>
                    <input
                      #nombreEl
                      id="sidebar-input-nombre-usuario"
                      type="text"
                      class="custom-food-input sidebar-profile-input input-nombre-centrado"
                      appEditableInput
                      [maxDigitos]="23"
                      maxlength="23"
                      placeholder="Nombre del perfil"
                      autocomplete="off"
                    />
                  </div>

                  <div class="custom-food-field">
                    <label class="custom-food-label" for="sidebar-input-fecha">Fecha de nacimiento</label>
                    <input
                      #fechaEl
                      id="sidebar-input-fecha"
                      type="text"
                      class="custom-food-input sidebar-profile-input sidebar-profile-input-date"
                      appEditableInput
                      [maxDigitos]="10"
                      maxlength="10"
                      inputmode="numeric"
                      placeholder="Ej: 14/01/1997"
                      autocomplete="off"
                      (input)="onFechaInput()"
                    />
                  </div>

                  <div class="sidebar-profile-metrics">
                    <div class="sidebar-profile-metric-row">
                      <label class="custom-food-label" for="sidebar-input-edad">Edad</label>
                      <input
                        #edadEl
                        id="sidebar-input-edad"
                        type="text"
                        class="custom-food-input sidebar-profile-metric-input"
                        appEditableInput
                        [soloEnteros]="true"
                        [maxDigitos]="3"
                        maxlength="3"
                        inputmode="decimal"
                        placeholder="28"
                        autocomplete="off"
                      />
                    </div>

                    <div class="sidebar-profile-metric-row">
                      <label class="custom-food-label" for="sidebar-input-altura">Altura (cm)</label>
                      <input
                        #alturaEl
                        id="sidebar-input-altura"
                        type="text"
                        class="custom-food-input sidebar-profile-metric-input"
                        appEditableInput
                        [soloEnteros]="true"
                        [maxDigitos]="3"
                        maxlength="3"
                        inputmode="decimal"
                        placeholder="178"
                        autocomplete="off"
                      />
                    </div>

                    <div class="sidebar-profile-metric-row">
                      <label class="custom-food-label" for="sidebar-input-peso">Peso (kg)</label>
                      <input
                        #pesoEl
                        id="sidebar-input-peso"
                        type="text"
                        class="custom-food-input sidebar-profile-metric-input"
                        appEditableInput
                        [soloEnteros]="true"
                        [maxDigitos]="3"
                        maxlength="3"
                        inputmode="decimal"
                        placeholder="65"
                        autocomplete="off"
                      />
                    </div>
                  </div>

                  <div class="sidebar-profile-actions">
                    @if (editandoKey()) {
                      <button
                        type="button"
                        id="sidebar-btn-eliminar-perfil"
                        class="sidebar-profile-btn sidebar-profile-btn-danger"
                        aria-label="Eliminar perfil"
                        title="Eliminar perfil"
                        (click)="eliminarPerfilEditado()"
                      >
                        <span class="material-symbols-outlined" aria-hidden="true">delete</span>
                      </button>
                    }
                    <button
                      type="button"
                      id="sidebar-btn-cancelar-perfil"
                      class="sidebar-profile-btn sidebar-profile-btn-cancel"
                      (click)="cancelarCreador()"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      id="sidebar-btn-guardar-perfil"
                      class="sidebar-profile-btn sidebar-profile-btn-save"
                      (click)="guardarPerfil()"
                    >
                      <span class="material-symbols-outlined" aria-hidden="true">save</span>
                      <span>Guardar</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <app-emoji-picker
              listId="sidebar-lista-emojis"
              [compact]="true"
              [sinTarjeta]="true"
              [mostrarEncabezado]="false"
              [activo]="creadorAbierto()"
              (emojiSeleccionado)="onEmojiSeleccionado($event)"
            />
          </div>
        }
      </div>

      <div class="menu-section">
        <div class="menu-section-title">Comidas</div>
        <button type="button" class="menu-item" (click)="irAComida('Desayuno')">
          <span class="material-symbols-outlined" aria-hidden="true">bakery_dining</span>
          <span>Desayuno</span>
        </button>
        <button type="button" class="menu-item" (click)="irAComida('Almuerzo')">
          <span class="material-symbols-outlined" aria-hidden="true">restaurant</span>
          <span>Almuerzo</span>
        </button>
        <button type="button" class="menu-item" (click)="irAComida('Merienda')">
          <span class="material-symbols-outlined" aria-hidden="true">coffee</span>
          <span>Merienda</span>
        </button>
        <button type="button" class="menu-item" (click)="irAComida('Cena')">
          <span class="material-symbols-outlined" aria-hidden="true">dark_mode</span>
          <span>Cena</span>
        </button>
      </div>

      @if (store.mostrarResumenTotal()) {
        <div class="menu-section">
          <div class="menu-section-title">Análisis</div>
          <button type="button" class="menu-item" (click)="irATotal()">
            <span class="material-symbols-outlined" aria-hidden="true">fact_check</span>
            <span>Resumen total</span>
          </button>
        </div>
      }

      <div class="menu-section">
        <div class="menu-section-title">Configuración</div>
        <button type="button" class="menu-item" (click)="abrirObjetivos()">
          <span class="material-symbols-outlined" aria-hidden="true">flag</span>
          <span>Objetivos</span>
        </button>
        <button type="button" class="menu-item" (click)="abrirAjustes()">
          <span class="material-symbols-outlined" aria-hidden="true">settings</span>
          <span>Ajustes</span>
        </button>
      </div>

      <div class="menu-section">
        <div class="menu-section-title">Documentación</div>
        <button type="button" id="btn-abrir-openwiki" class="menu-item" (click)="abrirOpenWiki()">
          <span class="material-symbols-outlined" aria-hidden="true">hub</span>
          <span>Mapa OpenWiki</span>
        </button>
      </div>
    </div>
  `,
})
export class LeftSidebar {
  private readonly ui = inject(UiOverlay);
  private readonly drawer = inject(DrawerController);
  private readonly catalog = inject(EmojiCatalog);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  readonly store = inject(NutritionStore);

  private readonly listaUsuariosRef = viewChild<ElementRef<HTMLDivElement>>('listaUsuarios');
  private readonly btnEditarRef = viewChild<ElementRef<HTMLButtonElement>>('btnEditar');
  private readonly nombreRef = viewChild<ElementRef<HTMLInputElement>>('nombreEl');
  private readonly fechaRef = viewChild<ElementRef<HTMLInputElement>>('fechaEl');
  private readonly edadRef = viewChild<ElementRef<HTMLInputElement>>('edadEl');
  private readonly alturaRef = viewChild<ElementRef<HTMLInputElement>>('alturaEl');
  private readonly pesoRef = viewChild<ElementRef<HTMLInputElement>>('pesoEl');

  readonly creadorAbierto = signal(false);
  readonly datosColapsados = signal(false);
  readonly editandoKey = signal<string | null>(null);
  readonly avatarSeleccionado = signal<string>('🙂');

  private focusTimer: ReturnType<typeof setTimeout> | null = null;
  private sortableInstance: Sortable | null = null;
  private trashBin: HTMLDivElement | null = null;
  private dragCard: HTMLElement | null = null;
  private dragNombre: string | null = null;
  private isDragging = false;
  private isOverTrash = false;
  private lastScrollTime = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private currentScrollFrame: number | null = null;
  private scrollCheckFrame: number | null = null;

  private readonly onPointerMoveBound = (e: PointerEvent | MouseEvent | TouchEvent) =>
    this.onPointerMove(e);

  constructor() {
    effect(() => {
      const abierto = this.drawer.leftOpen();
      if (!isPlatformBrowser(this.platformId)) return;
      if (!abierto) {
        this.resetScrollPerfiles();
      } else {
        requestAnimationFrame(() => this.resetScrollPerfiles());
      }
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.crearTrashBin();
      this.inicializarSortable();
    });

    this.destroyRef.onDestroy(() => {
      if (this.focusTimer !== null) clearTimeout(this.focusTimer);
      this.limpiarDragListeners();
      if (this.sortableInstance) {
        this.sortableInstance.destroy();
        this.sortableInstance = null;
      }
      if (this.trashBin) {
        this.trashBin.remove();
        this.trashBin = null;
      }
    });
  }

  private resetScrollPerfiles(): void {
    const lista = this.listaUsuariosRef()?.nativeElement;
    if (lista && lista.scrollLeft !== 0) {
      lista.scrollLeft = 0;
    }
  }

  dividirNombre(nombre: string): NombrePerfilPartes {
    return dividirNombrePerfil(nombre);
  }

  toggleCreador(): void {
    if (this.creadorAbierto() && !this.editandoKey()) {
      this.cancelarCreador();
      return;
    }

    this.editandoKey.set(null);
    this.avatarSeleccionado.set('🙂');
    this.datosColapsados.set(false);
    this.creadorAbierto.set(true);

    this.programarFocoYLimpiarCampos();
  }

  editarPerfilActivo(): void {
    const activo = this.store.usuarioActivo();
    const u = this.store.usuariosMap()[activo];
    if (!u || !this.store.esPerfilHumanoActivo()) return;

    const emojiCandidato = u.emoji ? this.catalog.normalizarEmojiGuardado(u.emoji) : '🙂';
    const emojiInicial = this.catalog.isEmojiSupported(emojiCandidato) ? emojiCandidato : '🙂';

    this.editandoKey.set(activo);
    this.avatarSeleccionado.set(emojiInicial);
    this.datosColapsados.set(false);
    this.creadorAbierto.set(true);

    if (isPlatformBrowser(this.platformId)) {
      if (this.focusTimer !== null) clearTimeout(this.focusTimer);
      this.focusTimer = setTimeout(() => {
        const nombreEl = this.nombreRef()?.nativeElement;
        const fechaEl = this.fechaRef()?.nativeElement;
        const edadEl = this.edadRef()?.nativeElement;
        const alturaEl = this.alturaRef()?.nativeElement;
        const pesoEl = this.pesoRef()?.nativeElement;

        if (nombreEl) {
          nombreEl.value = u.nombreVisual || '';
          nombreEl.focus();
        }
        if (fechaEl) fechaEl.value = u.fechaNacimiento || '';
        if (edadEl) edadEl.value = u.edad != null ? String(u.edad) : '';
        if (alturaEl) alturaEl.value = u.altura != null ? String(u.altura) : '';
        if (pesoEl) pesoEl.value = u.peso != null ? String(u.peso) : '';
      }, 0);
    }
  }

  private programarFocoYLimpiarCampos(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.focusTimer !== null) clearTimeout(this.focusTimer);
    this.focusTimer = setTimeout(() => {
      const nombreEl = this.nombreRef()?.nativeElement;
      const fechaEl = this.fechaRef()?.nativeElement;
      const edadEl = this.edadRef()?.nativeElement;
      const alturaEl = this.alturaRef()?.nativeElement;
      const pesoEl = this.pesoRef()?.nativeElement;
      if (fechaEl) fechaEl.value = '';
      if (edadEl) edadEl.value = '';
      if (alturaEl) alturaEl.value = '';
      if (pesoEl) pesoEl.value = '';
      if (nombreEl) {
        nombreEl.value = '';
        nombreEl.focus();
      }
    }, 0);
  }

  toggleDatosColapsados(): void {
    this.datosColapsados.update((v) => !v);
  }

  expandirDatos(): void {
    this.datosColapsados.set(false);
  }

  cancelarCreador(): void {
    if (this.focusTimer !== null) {
      clearTimeout(this.focusTimer);
      this.focusTimer = null;
    }
    this.creadorAbierto.set(false);
    this.editandoKey.set(null);
    this.datosColapsados.set(false);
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

  eliminarPerfilEditado(): void {
    const key = this.editandoKey();
    if (!key) return;
    this.creadorAbierto.set(false);
    this.editandoKey.set(null);
    this.store.eliminarUsuario(key);
  }

  guardarPerfil(): void {
    const nombreEl = this.nombreRef()?.nativeElement;
    const fechaEl = this.fechaRef()?.nativeElement;
    const edadEl = this.edadRef()?.nativeElement;
    const pesoEl = this.pesoRef()?.nativeElement;
    const alturaEl = this.alturaRef()?.nativeElement;
    if (!nombreEl) return;

    const nombreInput = nombreEl.value.trim();

    if (!nombreInput) {
      this.expandirDatos();
      this.ui.mostrarToast('Escribí un nombre para el perfil.', 2000, 'error');
      nombreEl.focus();
      return;
    }

    const editKey = this.editandoKey();
    const map = this.store.usuariosMap();
    const existe = editKey
      ? Object.values(map).some((u) => u.nombreVisual === nombreInput && u !== map[editKey])
      : Object.values(map).some((u) => u.nombreVisual === nombreInput);

    if (existe) {
      this.expandirDatos();
      this.ui.mostrarToast('Ese nombre ya existe.', 2000, 'error');
      nombreEl.focus();
      return;
    }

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
          editandoKey: editKey,
        });
        this.creadorAbierto.set(false);
        this.editandoKey.set(null);
        this.datosColapsados.set(false);
        this.drawer.closeAll();
      },
      () => {
        this.ui.mostrarToast('Operación cancelada.', 1600, 'info');
      },
      {
        titulo: 'Guardar perfil',
        tipo: 'guardar',
        textoAceptar: 'Aceptar',
      },
    );
  }

  seleccionarPerfil(nombre: string): void {
    this.creadorAbierto.set(false);
    this.editandoKey.set(null);
    this.store.seleccionarUsuario(nombre);
    this.drawer.closeAll();
  }

  irAComida(comida: string): void {
    this.drawer.closeAll();
    this.ui.openMealPage(comida);
  }

  irATotal(): void {
    this.drawer.closeAll();
    this.ui.requestTotalView();
  }

  abrirObjetivos(): void {
    this.drawer.closeAll();
    this.ui.openPanel('panel');
  }

  abrirAjustes(): void {
    this.drawer.closeAll();
    this.ui.openPanel('settings');
  }

  abrirOpenWiki(): void {
    this.drawer.closeAll();
    this.ui.openPanel('openwiki');
  }

  private crearTrashBin(): void {
    if (this.trashBin) return;
    const tb = this.doc.createElement('div');
    tb.id = 'sidebar-trash-bin';
    tb.textContent = '🗑️';
    tb.setAttribute('aria-hidden', 'true');
    Object.assign(tb.style, {
      display: 'none',
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      fontSize: '2.8rem',
      zIndex: '1650',
      pointerEvents: 'none',
      filter: 'drop-shadow(0 0 1px rgba(0, 0, 0, 0.5))',
      transition: 'transform .12s ease, filter .12s ease',
    });
    this.doc.body.appendChild(tb);
    this.trashBin = tb;
  }

  private toggleTrashAnchor(opacity: string): void {
    const avatar = this.doc.getElementById('sidebar-avatar-preview');
    const btnEditar = this.btnEditarRef()?.nativeElement || null;
    [avatar, btnEditar].forEach((el) => {
      if (!el) return;
      el.style.transition = 'opacity 0s ease';
      el.style.opacity = opacity;
    });
  }

  private posicionarTrashBin(): void {
    if (!this.trashBin) return;
    const avatar = this.doc.getElementById('sidebar-avatar-preview');
    const btnEditar = this.btnEditarRef()?.nativeElement || null;
    const lista = this.listaUsuariosRef()?.nativeElement || null;

    let targetEl: HTMLElement | null = null;
    if (avatar && avatar.offsetParent !== null) {
      targetEl = avatar;
    } else if (btnEditar && btnEditar.offsetParent !== null) {
      targetEl = btnEditar;
    }

    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      Object.assign(this.trashBin.style, {
        position: 'fixed',
        top: `${rect.top + rect.height / 2}px`,
        left: `${rect.left + rect.width / 2}px`,
        transform: 'translate(-50%, -50%)',
        display: 'block',
      });
      this.toggleTrashAnchor('0');
    } else if (lista) {
      const rect = lista.getBoundingClientRect();
      Object.assign(this.trashBin.style, {
        position: 'fixed',
        top: `${rect.bottom + 36}px`,
        left: `${rect.left + rect.width / 2}px`,
        transform: 'translate(-50%, -50%)',
        display: 'block',
      });
    }
  }

  private inicializarSortable(): void {
    const container = this.listaUsuariosRef()?.nativeElement;
    if (!container || this.sortableInstance) return;

    this.sortableInstance = Sortable.create(container, {
      group: 'sidebar-usuarios',
      animation: 300,
      draggable: '.sidebar-perfil-item:not(.add)',
      handle: '.perfil-avatar .emoji',
      filter: '.add',
      forceFallback: true,
      fallbackOnBody: true,
      ghostClass: 'drag-ghost',
      fallbackClass: 'drag-fallback',
      delay: 100,
      swapThreshold: 0.4,
      delayOnTouchOnly: true,
      scroll: false,
      onStart: (evt) => {
        this.dragCard = evt.item;
        this.dragNombre = this.dragCard.getAttribute('data-nombre');
        this.posicionarTrashBin();
        this.isOverTrash = false;
        this.isDragging = true;

        const orig = (evt as unknown as { originalEvent?: Event }).originalEvent;
        if (orig) {
          this.actualizarCoordenadas(orig);
        }

        window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
        window.addEventListener('mousemove', this.onPointerMoveBound);
        window.addEventListener('touchmove', this.onPointerMoveBound, { passive: true });
        this.scrollCheckFrame = requestAnimationFrame(() => this.checkScroll());
      },
      onEnd: (evt) => {
        this.isDragging = false;
        this.limpiarDragListeners();
        this.lastScrollTime = 0;
        this.lastPointerX = 0;
        this.lastPointerY = 0;

        if (this.trashBin) this.trashBin.style.display = 'none';
        this.toggleTrashAnchor('1');

        const nuevoOrden = Array.from(container.children)
          .filter(
            (el) => el.classList.contains('sidebar-perfil-item') && !el.classList.contains('add'),
          )
          .map((el) => el.getAttribute('data-nombre'))
          .filter((n): n is string => !!n);

        this.store.actualizarOrdenUsuarios(nuevoOrden);

        if (this.isOverTrash) {
          const nombreArrastrado =
            this.dragNombre || evt.item?.getAttribute('data-nombre') || undefined;
          if (nombreArrastrado) {
            this.creadorAbierto.set(false);
            this.editandoKey.set(null);
            this.store.eliminarUsuario(nombreArrastrado);
          }
        }

        this.dragCard = null;
        this.dragNombre = null;
        this.isOverTrash = false;
      },
    });
  }

  private limpiarDragListeners(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('mousemove', this.onPointerMoveBound);
    window.removeEventListener('touchmove', this.onPointerMoveBound);
    if (this.scrollCheckFrame !== null) {
      cancelAnimationFrame(this.scrollCheckFrame);
      this.scrollCheckFrame = null;
    }
    if (this.currentScrollFrame !== null) {
      cancelAnimationFrame(this.currentScrollFrame);
      this.currentScrollFrame = null;
    }
  }

  private animateScroll(container: HTMLElement, distance: number, duration = 300): void {
    if (this.currentScrollFrame !== null) cancelAnimationFrame(this.currentScrollFrame);
    const start = container.scrollLeft;
    const startTime = performance.now();

    const step = (time: number) => {
      const t = Math.min(1, (time - startTime) / duration);
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      container.scrollLeft = start + distance * eased;
      if (t < 1) {
        this.currentScrollFrame = requestAnimationFrame(step);
      } else {
        this.currentScrollFrame = null;
      }
    };
    this.currentScrollFrame = requestAnimationFrame(step);
  }

  private checkScroll(): void {
    if (!this.isDragging || !this.dragCard) return;
    const container = this.listaUsuariosRef()?.nativeElement;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const now = Date.now();
    const insideContainer =
      this.lastPointerX >= rect.left &&
      this.lastPointerX <= rect.right &&
      this.lastPointerY >= rect.top &&
      this.lastPointerY <= rect.bottom;
    const nearEdge = this.lastPointerX - rect.left < 20 || rect.right - this.lastPointerX < 20;

    if (this.sortableInstance) {
      this.sortableInstance.option('swapThreshold', nearEdge ? 1 : 0.4);
    }

    if (insideContainer && now - this.lastScrollTime >= 310) {
      this.lastScrollTime = now;
      const card = container.querySelector<HTMLElement>('.sidebar-perfil-item');
      if (card) {
        const cardWidth = card.offsetWidth;
        if (this.lastPointerX - rect.left < 20) {
          this.animateScroll(container, -cardWidth);
        } else if (rect.right - this.lastPointerX < 20) {
          this.animateScroll(container, cardWidth);
        }
      }
    }

    this.scrollCheckFrame = requestAnimationFrame(() => this.checkScroll());
  }

  private actualizarCoordenadas(e: Event): void {
    const touchEvt = e as TouchEvent;
    if ('touches' in touchEvt && touchEvt.touches.length > 0) {
      this.lastPointerX = touchEvt.touches[0].clientX;
      this.lastPointerY = touchEvt.touches[0].clientY;
      return;
    }
    const ptrEvt = e as PointerEvent | MouseEvent;
    if (typeof ptrEvt.clientX === 'number' && typeof ptrEvt.clientY === 'number') {
      this.lastPointerX = ptrEvt.clientX;
      this.lastPointerY = ptrEvt.clientY;
    }
  }

  private onPointerMove(e: PointerEvent | MouseEvent | TouchEvent): void {
    this.actualizarCoordenadas(e);

    if (!this.trashBin) return;
    const rect = this.trashBin.getBoundingClientRect();
    const nowOver =
      this.lastPointerX >= rect.left &&
      this.lastPointerX <= rect.right &&
      this.lastPointerY >= rect.top &&
      this.lastPointerY <= rect.bottom;

    if (nowOver !== this.isOverTrash) {
      this.isOverTrash = nowOver;
      if (this.isOverTrash) {
        this.trashBin.style.transform = 'translate(-50%, -50%) scale(1.08)';
      } else {
        this.trashBin.style.transform = 'translate(-50%, -50%) scale(1)';
      }
    }
  }
}
