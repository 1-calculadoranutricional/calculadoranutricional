import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, Injectable, PLATFORM_ID, signal, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  ConfirmacionState,
  ConfirmChoiceOption,
  ConfirmOpcionesBoton,
  ConfirmTipo,
  PanelId,
  ToastTipo,
} from '../models/nutrition.model';

interface ToastItem {
  mensaje: string;
  duracion: number;
  tipo: ToastTipo;
  subtitulo: string;
  items: string[];
}

const BASE_TITLE = 'Calculadora Nutricional';

const PANEL_TITLES: Record<PanelId, string> = {
  panel: 'Personalizar VDR%',
  panel1: 'Perfiles',
  panel2: 'Distribución VDR%',
  settings: 'Ajustes',
  'custom-food': 'Alimentos personalizados',
  'custom-meal': 'Crear comida',
  openwiki: 'Mapa OpenWiki',
};

@Injectable({
  providedIn: 'root',
})
export class UiOverlay {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly title = inject(Title);

  readonly activePanel = signal<PanelId | null>(null);
  readonly activePage = signal<string | null>(null);
  readonly hasOpenOverlay = computed(
    () => this.activePanel() !== null || this.activePage() !== null,
  );

  readonly totalFocusRequest = signal<number>(0);

  readonly toastVisible = signal(false);
  readonly toastMensaje = signal('');
  readonly toastSubtitulo = signal('');
  readonly toastItems = signal<string[]>([]);
  readonly toastTipo = signal<ToastTipo>('info');

  readonly confirmacion = signal<ConfirmacionState>({
    visible: false,
    mostrar: false,
    titulo: 'Confirmar acción',
    tipo: 'info',
    soloAviso: false,
    mensaje: '',
    textoAceptar: 'Eliminar',
    colorAceptar: '',
    colorTexto: '',
  });

  private toastQueue: ToastItem[] = [];
  private toastActivo = false;
  private toastTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private toastStartedAt = 0;
  private toastRemainingMs = 0;
  private lastOverlayTrigger: HTMLElement | null = null;
  private prevHasOverlay = false;
  private subOverlayEscapeHandler: (() => boolean) | null = null;

  constructor() {
    effect(() => {
      const panel = this.activePanel();
      const page = this.activePage();

      if (panel) {
        this.title.setTitle(`${PANEL_TITLES[panel]} | ${BASE_TITLE}`);
      } else if (page === 'total') {
        this.title.setTitle(`Resumen total | ${BASE_TITLE}`);
      } else if (page) {
        this.title.setTitle(`${page} | ${BASE_TITLE}`);
      } else {
        this.title.setTitle(BASE_TITLE);
      }
    });

    effect(() => {
      const open = this.hasOpenOverlay();
      if (!isPlatformBrowser(this.platformId)) return;

      if (open && !this.prevHasOverlay) {
        const active = this.doc.activeElement;
        this.lastOverlayTrigger = active instanceof HTMLElement ? active : null;
      }

      if (open) {
        untracked(() => this.focusActiveOverlay());
      } else if (this.prevHasOverlay) {
        const trigger = this.lastOverlayTrigger;
        this.lastOverlayTrigger = null;
        requestAnimationFrame(() => {
          if (trigger && trigger.isConnected && !trigger.closest('[inert]')) {
            trigger.focus({ preventScroll: true });
            return;
          }
          const fallbackId = trigger?.closest('#rightSidebar')
            ? 'openRightSidebar'
            : trigger?.closest('#sidebar')
              ? 'openSidebar'
              : null;
          if (fallbackId) {
            this.doc.getElementById(fallbackId)?.focus({ preventScroll: true });
          }
        });
      }

      this.prevHasOverlay = open;
    });
  }

  private focusActiveOverlay(): void {
    const panel = this.activePanel();
    const page = this.activePage();
    const targetId = panel ?? (page === 'total' ? 'total-page' : page ? 'meal-page' : null);
    if (!targetId) return;

    requestAnimationFrame(() => {
      const overlayEl = this.doc.getElementById(targetId);
      if (!overlayEl) return;
      overlayEl.scrollTop = 0;
      if (panel === 'panel1') {
        const listaUsuariosDiv = this.doc.getElementById('lista-usuarios');
        if (listaUsuariosDiv) listaUsuariosDiv.scrollLeft = 0;
      }
      if (!overlayEl.contains(this.doc.activeElement)) {
        overlayEl.focus({ preventScroll: true });
      }
    });
  }

  openMealPage(comida: string): void {
    this.activePage.set(comida);
    this.syncScroll();
  }

  openTotalPage(): void {
    this.activePage.set('total');
    this.syncScroll();
  }

  closePage(): void {
    this.activePage.set(null);
    this.syncScroll();
  }

  requestTotalView(): void {
    this.totalFocusRequest.update((n) => n + 1);
    this.openTotalPage();
  }

  openPanel(id: PanelId): void {
    this.activePanel.set(id);
    this.syncScroll();
  }

  closePanel(id: PanelId): void {
    if (this.activePanel() === id) {
      this.activePanel.set(null);
    }
    this.syncScroll();
  }

  registerSubOverlayEscape(handler: (() => boolean) | null): void {
    this.subOverlayEscapeHandler = handler;
  }

  closeTopOverlay(): void {
    if (this.confirmacion().visible) {
      this.cancelarConfirmacion(true);
      return;
    }
    if (this.subOverlayEscapeHandler?.()) {
      return;
    }
    const panel = this.activePanel();
    if (panel) {
      this.closePanel(panel);
      return;
    }
    if (this.activePage() !== null) {
      this.closePage();
    }
  }

  syncScroll(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const activePanel = this.activePanel();
    const activePage = this.activePage();

    if (activePanel) {
      requestAnimationFrame(() => {
        const panelEl = this.doc.getElementById(activePanel);
        if (panelEl) panelEl.scrollTop = 0;
        if (activePanel === 'panel1') {
          const listaUsuariosDiv = this.doc.getElementById('lista-usuarios');
          if (listaUsuariosDiv) listaUsuariosDiv.scrollLeft = 0;
        }
      });
    } else if (activePage) {
      requestAnimationFrame(() => {
        const pageEl = this.doc.getElementById(activePage === 'total' ? 'total-page' : 'meal-page');
        if (pageEl) pageEl.scrollTop = 0;
      });
    }
  }

  mostrarToast(
    mensaje: string,
    duracion = 3200,
    tipo?: ToastTipo,
    subtitulo = '',
    items: string[] = [],
  ): void {
    const tipoResuelto = tipo ?? this.inferirToastTipo(mensaje);
    this.toastQueue.push({
      mensaje,
      duracion: Number.isFinite(duracion) && duracion > 0 ? duracion : 3200,
      tipo: tipoResuelto,
      subtitulo,
      items,
    });
    this.procesarToast();
  }

  private inferirToastTipo(mensaje: string): ToastTipo {
    const lower = mensaje.toLowerCase();
    if (lower.includes('copiado')) return 'copiado';
    if (
      lower.includes('inválid') ||
      lower.includes('superaría') ||
      lower.includes('debe ser 100') ||
      lower.includes('debe dar 100') ||
      lower.includes('no se pudo') ||
      lower.includes('error')
    ) {
      return 'error';
    }
    if (
      lower.includes('guardad') ||
      lower.includes('vaciadas') ||
      lower.includes('restaurad') ||
      lower.includes('eliminad') ||
      lower.includes('compartid')
    ) {
      return 'exito';
    }
    return 'info';
  }

  pausarToastTimer(): void {
    if (!this.toastActivo || this.toastTimeoutId === null) return;
    clearTimeout(this.toastTimeoutId);
    this.toastTimeoutId = null;
    const elapsed = Date.now() - this.toastStartedAt;
    this.toastRemainingMs = Math.max(400, this.toastRemainingMs - elapsed);
  }

  reanudarToastTimer(): void {
    if (!this.toastActivo || this.toastTimeoutId !== null || this.toastRemainingMs <= 0) return;
    this.toastStartedAt = Date.now();
    this.toastTimeoutId = setTimeout(() => {
      this.cerrarToastActual();
    }, this.toastRemainingMs);
  }

  cerrarToastActual(): void {
    if (!this.toastActivo) return;
    if (this.toastTimeoutId !== null) {
      clearTimeout(this.toastTimeoutId);
      this.toastTimeoutId = null;
    }
    this.toastRemainingMs = 0;
    this.toastVisible.set(false);
    this.toastActivo = false;
    setTimeout(() => this.procesarToast(), 200);
  }

  private procesarToast(): void {
    if (this.toastActivo || this.toastQueue.length === 0) return;
    if (this.confirmacion().visible) return;

    const item = this.toastQueue.shift()!;
    this.toastMensaje.set(item.mensaje);
    this.toastSubtitulo.set(item.subtitulo);
    this.toastItems.set(item.items);
    this.toastTipo.set(item.tipo);
    this.toastVisible.set(true);
    this.toastActivo = true;
    this.toastRemainingMs = item.duracion;
    this.toastStartedAt = Date.now();

    this.toastTimeoutId = setTimeout(() => {
      this.cerrarToastActual();
    }, item.duracion);
  }

  mostrarAviso(
    mensaje: string,
    opciones: { titulo?: string; textoBoton?: string; tipo?: ConfirmTipo } = {},
  ): void {
    this.mostrarConfirmacion(mensaje, undefined, undefined, {
      titulo: opciones.titulo ?? 'Atención',
      tipo: opciones.tipo ?? 'alerta',
      textoAceptar: opciones.textoBoton ?? 'Entendido',
      soloAviso: true,
    });
  }

  mostrarConfirmacion(
    mensaje: string,
    onAceptar?: () => void,
    onCancelar?: () => void,
    opcionesBoton: ConfirmOpcionesBoton = {},
  ): void {
    this.confirmacion.set({
      visible: true,
      mostrar: false,
      titulo: opcionesBoton.titulo ?? 'Confirmar acción',
      tipo: opcionesBoton.tipo ?? 'info',
      icono: opcionesBoton.icono,
      soloAviso: !!opcionesBoton.soloAviso,
      mensaje,
      textoAceptar: opcionesBoton.textoAceptar ?? 'Aceptar',
      colorAceptar: opcionesBoton.colorAceptar ?? '',
      colorTexto: opcionesBoton.colorTexto ?? '',
      checkboxColor: opcionesBoton.checkboxColor,
      checkboxOpciones: opcionesBoton.checkboxOpciones?.map((opt) => ({ ...opt })),
      accionesOpciones: opcionesBoton.accionesOpciones?.map((opt) => ({ ...opt })),
      onAceptar,
      onAceptarSeleccion: opcionesBoton.onAceptarSeleccion,
      onCancelar,
    });

    setTimeout(() => {
      this.confirmacion.update((s) => ({ ...s, mostrar: true }));
    }, 0);
  }

  toggleConfirmCheckbox(value: string): void {
    this.confirmacion.update((s) => {
      if (!s.checkboxOpciones) return s;
      return {
        ...s,
        checkboxOpciones: s.checkboxOpciones.map((opt) =>
          opt.value === value ? { ...opt, checked: !opt.checked } : opt,
        ),
      };
    });
  }

  cerrarConfirmacion(): void {
    this.confirmacion.update((s) => ({ ...s, mostrar: false }));
    setTimeout(() => {
      this.confirmacion.update((s) => ({
        ...s,
        visible: false,
        icono: undefined,
        checkboxColor: undefined,
        checkboxOpciones: undefined,
        accionesOpciones: undefined,
        onAceptar: undefined,
        onAceptarSeleccion: undefined,
        onCancelar: undefined,
      }));
      this.procesarToast();
    }, 0);
  }

  seleccionarOpcionConfirmacion(opcion: ConfirmChoiceOption): void {
    const cb = opcion.onSelect;
    this.cerrarConfirmacion();
    cb();
  }

  aceptarConfirmacion(): void {
    const current = this.confirmacion();
    const cb = current.onAceptar;
    const cbSeleccion = current.onAceptarSeleccion;
    const seleccionados =
      current.checkboxOpciones?.filter((o) => o.checked).map((o) => o.value) ?? [];

    setTimeout(() => {
      this.cerrarConfirmacion();
      if (cbSeleccion) {
        cbSeleccion(seleccionados);
      } else if (cb) {
        cb();
      }
    }, 100);
  }

  cancelarConfirmacion(inmediato = false): void {
    const cb = this.confirmacion().onCancelar;
    if (inmediato) {
      this.cerrarConfirmacion();
      if (cb) cb();
      return;
    }
    setTimeout(() => {
      this.cerrarConfirmacion();
      if (cb) cb();
    }, 100);
  }
}
