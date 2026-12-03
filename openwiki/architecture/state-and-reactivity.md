---
type: "Architecture"
title: "Estado y reactividad con Signals"
description: "Flujo de datos unidireccional sin zone.js entre NutritionStore, FoodsCatalog, UiOverlay y los componentes OnPush."
language: "es"
tags: ["angular-signals", "state-management", "nutrition-store", "computed", "caching"]
updated: "2026-12-02"
related: ["overview.md", "../concepts/nutrients-and-composition-model.md", "../operations/storage-persistence-and-migrations.md"]
sources:
  - id: "openwiki-source-8c13e5d5681431e5b1384498"
    resource: "repo://src/app/services/foods-catalog.ts"
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
  - id: "openwiki-source-79d058cbee0c6a888af718cb"
    resource: "repo://src/app/services/ui-overlay.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T01:44:05.206Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T01:44:05.206Z"
---

# Estado y reactividad con Signals

Al prescindir de `zone.js`, toda actualización de la interfaz en **Calculadora Nutricional** depende de **Angular Signals** (`signal`, `computed`, `effect`) combinados con `ChangeDetectionStrategy.OnPush` en cada componente.

## Servicios singleton (`providedIn: 'root'`)

```mermaid
flowchart LR
  Store["NutritionStore"] --> TotalesComida["totalesPorComida computed + cache"]
  Store --> TotalItems["totalItemsActivo computed"]
  TotalItems --> TotalActivo["totalesTotalActivo computed"]
  Store --> MostrarTotal["mostrarResumenTotal computed"]
  Foods["FoodsCatalog"] --> SearchIdx["alimentosConIndice precalculado"]
  Overlay["UiOverlay"] --> TopClose["closeTopOverlay LIFO"]
```

### `NutritionStore`

[`NutritionStore`](../../src/app/services/nutrition-store.ts) centraliza el estado nutricional del usuario único (esquema v2):

- **Signals núcleo:**
  - `datosComidas`: `Record<string, ComidaItem[]>` por cada comida (`Desayuno`, `Almuerzo`, `Merienda`, `Cena`).
  - `vdr`: metas y límites diarios para los 70 nutrientes, inicializadas desde `VDR_BASE`.
  - `distribucionVDR`: porcentaje objetivo por comida (`25`, `35`, `15`, `25` por defecto), más `distribucionTemp` para edición en curso.
  - `datosManuales` y `datosManualesUnidades`: estado persistido en memoria del editor manual por comida.
- **Caché por identidad de arreglo (`mealTotalsCache`):** Como las comidas sin modificaciones conservan la misma referencia `ComidaItem[]` al actualizar otra comida con `.update(...)`, `totalesPorComida` compara `cached?.items === items` antes de invocar `calcularTotalesComida(items)`. De este modo, agregar un alimento en `Desayuno` no recalcula `Almuerzo`, `Merienda` ni `Cena`.
- **Signals derivados del día (`computed`):**
  - `totalItemsActivo`: concatena los ítems de las 4 comidas (`COMIDAS`).
  - `totalesTotalActivo`: calcula los totales diarios agregados invocando `calcularTotalesComida(this.totalItemsActivo())`.
  - `comidasConAlimentosCount` y `mostrarResumenTotal`: habilitan el acceso a `Resumen total` en `LeftSidebar` cuando 2 o más comidas registran alimentos.
- **Mutación reactiva sincronizada con la UI:** `agregarAlimento`, `agregarItemManual`, `eliminarItem`, `actualizarVDR`, `actualizarDistribucion`, `vaciarComidas` y `restaurarMetas` producen referencias inmutables nuevas y persisten el esquema v2 en `localStorage`.

### `FoodsCatalog`

[`FoodsCatalog`](../../src/app/services/foods-catalog.ts) gestiona el catálogo base y los alimentos creados por el usuario:

- **Carga asíncrona y deduplicación:** Inicia `cargarSiNecesario()` de forma perezosa con caché de promesa compartida (`cargaEnCurso`), descargando `/assets/data/foods.json` con `fetch` y normalizando cada registro mediante `parseFoodsJson`.
- **Fusión reactiva e índice de búsqueda (`alimentosConIndice`):** Combina `alimentosBase()` + `alimentosPersonalizados()` en un `computed` y precalcula `nombreNormalizado`, `categoriaNormalizada` y `subcategoriaNormalizada` con `normalizarTextoBusqueda()` una sola vez al cambiar el catálogo, eliminando el coste de normalización Unicode NFD en cada pulsación de búsqueda.
- **Acciones CRUD de catálogo propio:** `agregarAlimentoPersonalizado`, `actualizarAlimentoPersonalizado` y `eliminarAlimentoPersonalizado` devuelven una unión discriminada tipada (`CustomFoodActionResult`) con `ok: true` o `errores: string[]`, persistiendo automáticamente en `calculadora_nutricional_custom_foods_v1`.

### `UiOverlay`

[`UiOverlay`](../../src/app/services/ui-overlay.ts) coordina pila de visibilidad, foco y notificaciones efímeras:

- **Pila LIFO de cierre (`closeTopOverlay()`):** Al pulsar `Escape`, cierra en estricto orden descendente: `confirmacion` → `activePanel` → `activePage`.
- **Gestión automática de foco y título:** Un `effect` actualiza el `<title>` del documento según la capa activa y otro `effect` guarda `document.activeElement` antes de abrir un overlay, enfocando el diálogo activo y devolviendo el foco al disparador (o botón de menú correspondiente) al cerrarse.
- **Toast con cola y pausa:** `ToastState` / `mostrarToast()` encola notificaciones no bloqueantes (`info`, `exito`, `error`, `copiado`) con temporizador pausable en interacción.

## Enlaces relacionados

- Revisa las reglas de mutación e hidratación en [Almacenamiento y migraciones](../operations/storage-persistence-and-migrations.md).
- Consulta cómo se optimizó el cálculo en [Conversiones de unidades y evaluación VDR](../concepts/conversions-and-vdr-evaluation.md).
