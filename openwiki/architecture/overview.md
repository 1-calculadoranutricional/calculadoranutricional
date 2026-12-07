---
type: "Overview"
title: "Visión general de la arquitectura"
description: "Topología de componentes standalone, capa de overlays apilados, sistema multiusuario de perfiles, barra lateral izquierda/derecha y organización de módulos en Angular 21."
language: "es"
tags: ["architecture", "angular-components", "ui-overlays", "profiles", "sidebar"]
updated: "2026-12-06"
related: ["state-and-reactivity.md", "../quickstart.md", "../workflows/mobile-drawers-and-overlays.md"]
sources:
  - id: "openwiki-source-d3086358408fd7acf5360013"
    resource: "repo://src/app/app.html"
  - id: "openwiki-source-407c70ba325b6f9e6aa4707e"
    resource: "repo://src/app/app.routes.ts"
  - id: "openwiki-source-533e7761316e2fac327194b8"
    resource: "repo://src/app/app.ts"
  - id: "openwiki-source-7e2607835ca5aad6cc19b4f4"
    resource: "repo://src/app/components/birth-date-picker/birth-date-picker.ts"
  - id: "openwiki-source-e424d5aa92df7aebf496060c"
    resource: "repo://src/app/components/custom-meal-modal/custom-meal-modal.ts"
  - id: "openwiki-source-0c3d1ca469258b1317e0608e"
    resource: "repo://src/app/components/emoji-picker/emoji-picker.ts"
  - id: "openwiki-source-3631d58e41a7edde431b567c"
    resource: "repo://src/app/components/left-sidebar/left-sidebar.ts"
  - id: "openwiki-source-6ece4a2d0145477922a35396"
    resource: "repo://src/app/components/profile-editor/profile-editor.ts"
  - id: "openwiki-source-6d44fa8ac00e7f593cd8301c"
    resource: "repo://src/app/components/profiles-panel/profiles-panel.ts"
  - id: "openwiki-source-89b33196532cce8a4e1568fb"
    resource: "repo://src/app/components/right-sidebar/right-sidebar.ts"
  - id: "openwiki-source-90557abc3fcd113a1b1fe7ed"
    resource: "repo://src/app/components/total-section/total-section.ts"
  - id: "openwiki-source-6a82e0dd3766a80ca5761f6b"
    resource: "repo://src/app/utils/birth-date.utils.ts"
  - id: "openwiki-source-d4189bbeecb62806cb297b5a"
    resource: "repo://src/main.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-07T07:11:09.277Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-07T07:11:09.277Z"
---

# Visión general de la arquitectura

**Calculadora Nutricional** adopta una arquitectura de página única (`App` arrancada desde [`main.ts`](../../src/main.ts) sin `zone.js` y sin rutas hijas activas en [`routes`](../../src/app/app.routes.ts)) donde el tablero diario y las cuatro comidas conviven en la vista principal, mientras que el detalle de cada comida, el resumen total, la gestión multi-perfil, las configuraciones, el editor manual, los alimentos personalizados y el mapa Wiki de código se presentan mediante **overlays apilados a pantalla completa**.

## Topología de componentes y capas

```mermaid
flowchart TB
  App["App Root"] --> TopBar["Header + Drawers"]
  App --> Left["LeftSidebar Nav, Perfiles y Resumen Total"]
  Left --> BirthPicker["BirthDatePicker Material"]
  Left --> EmoPickerLeft["EmojiPicker inline"]
  App --> Main["Main Workspace"]
  App --> Right["RightSidebar Historial, Metas y Alimentos"]
  Right --> MealCal["MealCalendar Historial"]
  Main --> HistBanner["Banner Historial si fecha != hoy"]
  Main --> Meals["4x MealSection"]
  Main --> TotalCard["TotalSection si 2 o mas comidas"]
  App --> Overlays["Capa de Overlays"]
  Overlays --> MealPg["MealPage"]
  Overlays --> TotalPg["TotalPage"]
  Overlays --> Profiles["ProfilesPanel (#panel1)"]
  Profiles --> ProfEd["ProfileEditor (#editor-usuario)"]
  ProfEd --> EmoPicker["EmojiPicker"]
  Overlays --> Vdr["VdrPanel (#panel)"]
  Overlays --> Dist["DistributionPanel (#panel2)"]
  Overlays --> Editor["ManualEditor"]
  Overlays --> Custom["CustomFoodModal"]
  Overlays --> CustomMeal["CustomMealModal"]
  Overlays --> Settings["SettingsModal"]
  Overlays --> Legal["LegalModal (#legal-modal)"]
  Overlays --> WikiModal["Visor Wiki (#openwiki)"]
  Overlays --> Alert["AlertModal + Toast"]
```

### Contenedor principal (`App` y barras laterales)

- **`App`** ([`src/app/app.ts`](../../src/app/app.ts), [`src/app/app.html`](../../src/app/app.html)) coordina las consultas signal `viewChild(...)` hacia `#sidebar`, `#rightSidebar`, `#envoltorio`, botones de cabecera y `#overlay` para inicializar `DrawerController` tras el render (`afterNextRender`), presenta en la cabecera únicamente el título `<h1>{{ store.tituloCalculadora() }}</h1>` (nombre del perfil activo o `Calculadora Nutricional` en modo fantasma) sin botones, emojis ni disparadores de perfil, muestra `.historial-banner` con botón **Volver a hoy** sobre las comidas cuando `store.esFechaHistorica()` es verdadero, y responde a `document:keydown.escape` cerrando el overlay superior activo mediante `UiOverlay.closeTopOverlay()`.
- **`LeftSidebar`** ([`left-sidebar.ts`](../../src/app/components/left-sidebar/left-sidebar.ts)) gestiona directamente la sección superior `Perfiles` (`#sidebar-lista-usuarios`, título-botón discreto `#btn-toggle-vista-perfiles.menu-section-title-action` sin efectos ni botón de ojo lateral para ocultar otros perfiles y `+ Crear perfil` dejando centrado el perfil activo, creación/edición inline mediante `BirthDatePicker` con calendario Angular Material `multi-year` y `EmojiPicker` inline, cálculo automático de edad y reordenamiento/eliminación sobre `#sidebar-trash-bin`), navegación rápida hacia las 4 secciones de comida, el botón condicional `Resumen total` (visible cuando hay al menos 2 comidas con alimentos para abrir `TotalPage`), configuración (`Objetivos`, `Ajustes`) y la sección `Documentación` (`Wiki de código` `#btn-abrir-openwiki` y `Wiki de Nutrición` `#btn-abrir-nutriwiki`), cerrando los drawers móviles antes de activar la vista destino.
- **`RightSidebar`** ([`right-sidebar.ts`](../../src/app/components/right-sidebar/right-sidebar.ts)) encabeza la sección `Historial de Comidas` con el título-botón discreto `.menu-section-title-action` (sin efectos, animaciones ni botón `Hoy` adicional, ejecutando `irAHoy()` directamente en `.menu-section-header-row`) sobre [`MealCalendar`](../../src/app/components/meal-calendar/meal-calendar.ts) (tarjeta con borde superior multicolor `--app-gradient`, selección sin contorno azul y leyenda con nombres completos `Desayuno`, `Almuerzo`, `Merienda`, `Cena`), seguido de `Distribución VDR%` (`panel2`), `Personalizar VDR%` (`panel`), el bloque `Alimentos y comidas` con accesos a `Crear alimento` (`custom-food`) y `Crear comida` (`custom-meal`), y la tarjeta `Metas activas` con `Fecha`, `Perfil` (únicamente el nombre sin emoji mediante `store.tituloCalculadora()`), meta energética diaria y reparto porcentual vivo de `NutritionStore`.
- **`[inert]="ui.hasOpenOverlay()"`:** Cuando existe una página (`activePage()`) o un panel (`activePanel()`) abierto, el contenedor `.app-container` principal recibe el atributo nativo `inert` para impedir navegación por teclado o lectores de pantalla fuera del diálogo activo.

### Jerarquía de overlays y `z-index`

`UiOverlay` ([`ui-overlay.ts`](../../src/app/services/ui-overlay.ts)) administra niveles independientes con transferencia y restauración automática del foco (`document.activeElement`), apoyados sobre capas CSS ordenadas en [`src/styles.css`](../../src/styles.css) y `EmojiRain` (`#overlay` en `1350`, drawers laterales en `1400`, `#sidebar-trash-bin` dinámico en `1650`, `.cdk-overlay-container` de Material Datepicker en `1750` y `#lluvia-emojis` en `2100`):

| Capa | `z-index` | Estado en `UiOverlay` | Uso en plantilla | Propósito |
| --- | --- | --- | --- | --- |
| 1. Página activa | `1550` | `activePage()` (`comida` \| `'total'` \| `null`) | `MealPage`, `TotalPage` | Desglose tabular de los 51 nutrientes, gráficos, división y envío entre perfiles |
| 2. Panel lateral/modal | `1600` (dock `1620`, legal `1630`, popover emoji `1700`, Material `1750`) | `activePanel()` (`'panel1'` \| `'panel'` \| `'panel2'` \| `'settings'` \| `'custom-food'` \| `'custom-meal'` \| `'openwiki'`) + `legalModalAbierto()` | `ProfilesPanel`, `VdrPanel`, `DistributionPanel`, `SettingsModal`, `LegalModal`, `CustomFoodModal`, `CustomMealModal`, `OpenwikiModal` | Perfiles y selector emoji, metas VDR, porcentajes, ajustes y documentación legal, catálogo propio, comidas reutilizables y grafo de Wiki |
| 3. Confirmación / Aviso y Toast | `2000` (`Toast`: `2050`, `#lluvia-emojis`: `2100`) | `confirmacion().visible` / `toast()` | `AlertModal`, `Toast`, `EmojiRain` | Confirmaciones, opciones de guardado, checklist de perfiles destino, alertas, avisos efímeros y lluvia de emojis |

Un contrato fundamental heredado por las pruebas es que **`VdrPanel` (`#panel`) y `DistributionPanel` (`#panel2`) siempre mantienen montada su barra superior en el DOM** (envolviendo únicamente su cuerpo interno `#tabla-vdr` / `#tabla-distribucion-vdr` con `@if (ui.activePanel() === ...)`) para permitir consultas síncronas inmediatas a `.btn-guardar-icono`, mientras que `MealPage` y `TotalPage` se montan condicionalmente con `@if`. `ProfilesPanel` (`#panel1`) también permanece montado junto con `ProfileEditor` (`#editor-usuario`) para sostener el carrusel horizontal con `SortableJS` y el receptor de arrastre `#trash-bin`, y los hosts de `SettingsModal`, `LegalModal`, `CustomFoodModal`, `CustomMealModal` y `OpenwikiModal` permanecen declarados en `app.html` con cuerpo condicional interno.

## Separación de responsabilidades por carpeta

- **`src/app/models/`** — Interfaces y tipos estrictos (`NutrienteInfo`, `NutrientePlano`, `CategoriaGrupo`, `Alimento`, `ComidaItem`, `UsuarioPerfil`, `EtiquetaComidaPersonalizada`, `ComidaPersonalizada`, `PanelId`, `ConfirmTipo`, `ToastTipo`, `ConfirmCheckboxColor`, `ConfirmCheckboxOption`, `ConfirmChoiceOption`, `ConfirmOpcionesBoton`, `ConfirmacionState`).
- **`src/app/data/`** — Definición de 51 nutrientes (`nutrients.json` + `nutrients.data.ts`), tablas poblacionales offline (`vdr-referencias-oficiales.json`), documentos legales, privacidad y fuentes científicas (`legal-documents.data.ts`) y normalización/validación bioquímica de alimentos (`foods.data.ts`).
- **`src/app/utils/`** — Funciones puras de conversión de unidades, agregación por comida, evaluación de semáforos VDR/Límite y banda dual de sodio, cálculo de edad (`calcularEdadDesdeTexto`), filtrado de nombres (`soloLetras`) y división de nombres (`dividirNombrePerfil`) en `nutrition.utils.ts`; cálculo de EER NASEM 2023 y generación VDR/UL en `vdr-referencias.utils.ts`; armado/expansión de comidas guardadas con nutrientes manuales (`custom-meal.utils.ts`); fechas locales y grilla/estado del calendario (`date-history.utils.ts`); calendario de nacimiento (`birth-date.utils.ts`); y física de arrastre en bordes (`profile-drag.utils.ts`).
- **`src/app/services/`** — Estado reactivo multi-perfil (`NutritionStore`), catálogo de alimentos (`FoodsCatalog`), comidas compuestas guardadas (`MealsCatalog`), catálogo local Emojibase ES (`EmojiCatalog`), lluvia de emojis (`EmojiRain`), overlays/toast (`UiOverlay`) y controlador táctil GPU (`DrawerController`).
- **`src/app/components/`** — Los 23 componentes standalone `OnPush` encapsulados por dominio funcional (`LeftSidebar`, `BirthDatePicker`, `RightSidebar`, `MealCalendar`, `ProfilesPanel`, `ProfileEditor`, `EmojiPicker`, `MealSection`, `TotalSection`, `MealPage`, `TotalPage`, `NutrientTable`, `DonutChart`, `ManualEditor`, `VdrPanel`, `DistributionPanel`, `CustomFoodModal`, `CustomMealModal`, `SettingsModal`, `LegalModal`, `OpenwikiModal`, `AlertModal`, `Toast`).
- **`src/app/directives/`** — Directiva `EditableInput` para edición inline limpia de porciones, metas VDR y campos numéricos de perfil.

## Enlaces relacionados

- Profundiza en el grafo de señales en [Estado y reactividad con Signals](state-and-reactivity.md).
- Revisa el ciclo de vida móvil en [Drawers móviles y capa de overlays](../workflows/mobile-drawers-and-overlays.md).
