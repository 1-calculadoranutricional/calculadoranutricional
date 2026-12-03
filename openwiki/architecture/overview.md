---
type: "Overview"
title: "Visión general de la arquitectura"
description: "Topología de componentes standalone, capa de overlays apilados, barra lateral izquierda/derecha y organización de módulos en Angular 21."
language: "es"
tags: ["architecture", "angular-components", "ui-overlays", "sidebar", "routing"]
updated: "2026-12-02"
related: ["state-and-reactivity.md", "../quickstart.md", "../workflows/mobile-drawers-and-overlays.md"]
sources:
  - id: "openwiki-source-d3086358408fd7acf5360013"
    resource: "repo://src/app/app.html"
  - id: "openwiki-source-407c70ba325b6f9e6aa4707e"
    resource: "repo://src/app/app.routes.ts"
  - id: "openwiki-source-533e7761316e2fac327194b8"
    resource: "repo://src/app/app.ts"
  - id: "openwiki-source-3631d58e41a7edde431b567c"
    resource: "repo://src/app/components/left-sidebar/left-sidebar.ts"
  - id: "openwiki-source-89b33196532cce8a4e1568fb"
    resource: "repo://src/app/components/right-sidebar/right-sidebar.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T01:44:05.206Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T01:44:05.206Z"
---

# Visión general de la arquitectura

**Calculadora Nutricional** adopta una arquitectura de página única (`App` sin rutas hijas activas en [`routes`](../../src/app/app.routes.ts)) donde el resumen diario y las cuatro comidas conviven en la vista principal, mientras que el detalle de cada comida, el resumen total, las configuraciones, el editor manual, los alimentos personalizados y el mapa OpenWiki se presentan mediante **overlays apilados a pantalla completa**.

## Topología de componentes y capas

```mermaid
flowchart TB
  App["App Root"] --> TopBar["Header + Iconos Drawer"]
  App --> Left["LeftSidebar Nav y Resumen Total"]
  App --> Main["Main Workspace"]
  App --> Right["RightSidebar Metas VDR y Alimentos"]
  Main --> Meals["4x MealSection"]
  App --> Overlays["Capa de Overlays"]
  Overlays --> MealPg["MealPage"]
  Overlays --> TotalPg["TotalPage"]
  Overlays --> Vdr["VdrPanel (#panel)"]
  Overlays --> Dist["DistributionPanel (#panel2)"]
  Overlays --> Editor["ManualEditor"]
  Overlays --> Custom["CustomFoodModal"]
  Overlays --> Settings["SettingsModal"]
  Overlays --> OpenWiki["OpenwikiModal (#openwiki)"]
  Overlays --> Alert["AlertModal + Toast"]
```

### Contenedor principal (`App` y barras laterales)

- **`App`** ([`src/app/app.ts`](../../src/app/app.ts), [`src/app/app.html`](../../src/app/app.html)) coordina las referencias `@ViewChild` de `#sidebar`, `#rightSidebar`, `#envoltorio`, botones de cabecera y `#overlay` para inicializar `DrawerController` tras el render (`afterNextRender`) y responde a `document:keydown.escape` cerrando el overlay superior activo mediante `UiOverlay.closeTopOverlay()`.
- **`LeftSidebar`** ([`left-sidebar.ts`](../../src/app/components/left-sidebar/left-sidebar.ts)) expone navegación rápida hacia las 4 secciones de comida, el botón condicional `Resumen total` (visible cuando hay al menos 2 comidas con alimentos para abrir `TotalPage`), configuración (`Objetivos`, `Ajustes`) y el botón `Mapa OpenWiki`, cerrando los drawers móviles antes de activar la vista destino.
- **`RightSidebar`** ([`right-sidebar.ts`](../../src/app/components/right-sidebar/right-sidebar.ts)) muestra `Distribución VDR%` (`panel2`), `Personalizar VDR%` (`panel`), acceso a `Crear alimento` (`custom-food`) y el bloque `Metas activas` con la meta energética diaria y el reparto porcentual vivo de `NutritionStore`.
- **`[inert]="ui.hasOpenOverlay()"`:** Cuando existe una página (`activePage()`) o un panel (`activePanel()`) abierto, el contenedor `.app-container` principal recibe el atributo nativo `inert` para impedir navegación por teclado o lectores de pantalla fuera del diálogo activo.

### Jerarquía de overlays y `z-index`

`UiOverlay` ([`ui-overlay.ts`](../../src/app/services/ui-overlay.ts)) administra niveles independientes con transferencia y restauración automática del foco (`document.activeElement`):

| Capa | Estado en `UiOverlay` | Uso en plantilla | Propósito |
| --- | --- | --- | --- |
| 1. Página activa | `activePage()` (`comida` \| `'total'` \| `null`) | `MealPage`, `TotalPage` | Desglose tabular de los 70 nutrientes y gráficos |
| 2. Panel lateral/modal | `activePanel()` (`'panel'` \| `'panel2'` \| `'settings'` \| `'custom-food'` \| `'openwiki'`) | `VdrPanel`, `DistributionPanel`, `SettingsModal`, `CustomFoodModal`, `OpenwikiModal` | Configuración VDR, porcentajes, gestión de datos, catálogo propio y grafo OpenWiki |
| 3. Confirmación / Aviso | `confirmacion().visible` | `AlertModal` | Confirmaciones destructivas, restauraciones y alertas |

Un contrato fundamental heredado por las pruebas es que **`VdrPanel` (`#panel`) y `DistributionPanel` (`#panel2`) siempre permanecen montados en el DOM** (ocultos visualmente cuando están cerrados) para permitir consultas síncronas inmediatas, mientras que `MealPage` y `TotalPage` se montan condicionalmente con `@if`.

## Separación de responsabilidades por carpeta

- **`src/app/models/`** — Interfaces estrictas (`Alimento`, `ComidaItem`, `NutrientePlano`, `PanelId`, `ConfirmacionState`, `ToastTipo`).
- **`src/app/data/`** — Definición de nutrientes (`nutrients.json` + `nutrients.data.ts`), perfiles clínicos de límites y normalización/validación bioquímica de alimentos (`foods.data.ts`).
- **`src/app/utils/`** — Funciones puras de conversión de unidades, agregación por comida y evaluación de semáforos VDR/Límite (`nutrition.utils.ts`).
- **`src/app/services/`** — Estado reactivo (`NutritionStore`, `FoodsCatalog`, `UiOverlay`) y controlador táctil GPU (`DrawerController`).
- **`src/app/components/`** — Componentes standalone `OnPush` encapsulados por dominio funcional (`MealSection`, `MealPage`, `TotalPage`, `NutrientTable`, `DonutChart`, `ManualEditor`, `OpenwikiModal`, etc.).
- **`src/app/directives/`** — Directiva `EditableInput` para edición inline limpia de porciones y metas VDR.

## Enlaces relacionados

- Profundiza en el grafo de señales en [Estado y reactividad con Signals](state-and-reactivity.md).
- Revisa el ciclo de vida móvil en [Drawers móviles y capa de overlays](../workflows/mobile-drawers-and-overlays.md).
