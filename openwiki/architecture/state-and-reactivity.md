---
type: "Architecture"
title: "Estado y reactividad con Signals"
description: "Flujo de datos unidireccional sin zone.js entre NutritionStore multi-perfil, EmojiCatalog, FoodsCatalog, UiOverlay y los componentes OnPush."
language: "es"
tags: ["angular-signals", "state-management", "nutrition-store", "emoji-catalog", "caching"]
updated: "2026-12-03"
related: ["overview.md", "../concepts/nutrients-and-composition-model.md", "../operations/storage-persistence-and-migrations.md"]
sources:
  - id: "openwiki-source-860cf95c0989e479dfa2821f"
    resource: "repo://src/app/services/emoji-catalog.ts"
  - id: "openwiki-source-60f0a119039c0145c5cd1944"
    resource: "repo://src/app/services/emoji-rain.ts"
  - id: "openwiki-source-8c13e5d5681431e5b1384498"
    resource: "repo://src/app/services/foods-catalog.ts"
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
  - id: "openwiki-source-79d058cbee0c6a888af718cb"
    resource: "repo://src/app/services/ui-overlay.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-06T01:26:28.061Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-06T01:26:28.061Z"
---

# Estado y reactividad con Signals

Al prescindir de `zone.js`, toda actualización de la interfaz en **Calculadora Nutricional** depende de **Angular Signals** (`signal`, `computed`, `effect`) combinados con `ChangeDetectionStrategy.OnPush` en cada componente.

## Servicios singleton (`providedIn: 'root'`)

```mermaid
flowchart LR
  Store["NutritionStore Multi-Perfil"] --> ActiveUser["usuarioActualObj y perfilesHumanos"]
  Store --> TotalesComida["totalesPorComida computed + cache"]
  Store --> TotalItems["totalItemsActivo computed"]
  TotalItems --> TotalActivo["totalesTotalActivo computed"]
  Store --> MostrarTotal["mostrarResumenTotal computed"]
  Foods["FoodsCatalog"] --> SearchIdx["searchIndex precalculado"]
  Emojis["EmojiCatalog"] --> CanvasProbe["Sonda Canvas2D y FE0F heal"]
  Overlay["UiOverlay"] --> TopClose["closeTopOverlay LIFO"]
```

### `NutritionStore`

[`NutritionStore`](../../src/app/services/nutrition-store.ts) centraliza el estado nutricional multi-perfil sobre un usuario fantasma base (`GHOST_USER_KEY = 'Calculadora Nutricional'`) más todos los perfiles humanos creados:

- **Signals núcleo:**
  - `usuariosMap`: diccionario clave-valor de `UsuarioPerfil` (incluye perfil activo, `emoji`, `fechaNacimiento`, `edad`, `peso`, `altura`, metas `vdr` y `distribucionVDR` por usuario).
  - `ordenUsuarios` y `usuarioActivo`: orden personalizado del carrusel horizontal y clave del perfil seleccionado actualmente.
  - `datosComidasMap` y `datosOriginales`: mapas indexados por `${usuario}-${fecha}-${comida}` (con respaldo de migración para claves legadas de hoy) que almacenan los ítems actuales y la copia previa a la última división para permitir revertirla.
  - `lluviasIniciadasMap`: diccionario persistido bajo `lluviasIniciadas` con claves `${usuario}-${fecha}` para garantizar que la lluvia de emojis se dispare una única vez por perfil y fecha.
  - `editorUsuario`: estado compartido de apertura, título, modo edición y `editandoKey` entre `ProfilesPanel` y `ProfileEditor`.
  - `datosManualesMap` y `datosManualesUnidadesMap`: estado persistido en memoria del editor manual aislado por `${usuario}-${comida}`.
- **Proyecciones `computed` compatibles para el perfil activo:** `usuarioActualObj`, `tituloCalculadora`, `esPerfilHumanoActivo`, `perfilesHumanos`, `vdr`, `distribucionVDR`, `datosComidas`, `datosOriginalesActivo` y `resumenFechasUsuarioActivo` (que deduplica claves fechadas/legadas y calcula `estadoResumen` con `evaluarEstadoResumenCalendario`) derivan automáticamente al cambiar `usuarioActivo()`.
- **Caché por identidad de arreglo (`mealTotalsCache`):** Como las comidas sin modificaciones conservan la misma referencia `ComidaItem[]` al actualizar otra comida o perfil con `.update(...)`, `totalesPorComida` indexa por `${userKey}-${fecha}-${comida}` y compara `cached?.items === items` antes de invocar `calcularTotalesComida(items)`.
- **Signals derivados del día (`computed`):**
  - `totalItemsActivo`: concatena los ítems de las 4 comidas (`COMIDAS`) del usuario activo.
  - `totalesTotalActivo`: calcula los totales diarios agregados invocando `calcularTotalesComida(this.totalItemsActivo())`.
  - `comidasConAlimentosCount` y `mostrarResumenTotal`: habilitan tanto la quinta tarjeta `TotalSection` (`#card-total`) en el tablero principal como el acceso `Resumen total` en `LeftSidebar` cuando 2 o más comidas registran alimentos.
- **Mutación reactiva sincronizada con la UI:** `agregarAlimento`, `agregarItemManual`, `eliminarItem`, `dividirAlimentos`, `revertirDivision`, `compartirAlimentos`, `guardarPerfil`, `eliminarUsuario`, `seleccionarUsuario`, `actualizarOrdenUsuarios`, `actualizarVDR`, `actualizarDistribucion`, `vaciarComidas` y `restaurarMetas` producen referencias inmutables nuevas y persisten en `localStorage`.

### `EmojiCatalog` y `EmojiRain`

- [`EmojiCatalog`](../../src/app/services/emoji-catalog.ts) carga de forma perezosa y deduplicada los archivos locales `/assets/emojibase/es/{data.json,messages.json}` (cacheando bajo `emojibase_es_18_0_0_local_v1`), combina `couple` y `face-hat-glasses`, excluye `1F46A`, repara secuencias sin `\uFE0F` (`normalizarEmojiGuardado`) y filtra emojis no soportados mediante una sonda Canvas2D dual (`initProbe` + `checkEmojiOnCanvas`).
- [`EmojiRain`](../../src/app/services/emoji-rain.ts) proyecta una lluvia interactiva de hasta `MAX_EMOJIS_LLUVIA = 20` emojis alimentarios sobre `#lluvia-emojis` (`z-index: 2100`, visible por encima de páginas, paneles y modales) cuando el perfil activo completa las 4 comidas por primera vez en una fecha; `NutritionStore.verificarLluvia()` registra `${activo}-${fechaActiva}` en `lluviasIniciadasMap` para no reiniciarla tras recargar, navegar entre vistas o borrar y volver a cargar comidas, y tras el 20.º emoji (`lluviaFinalizada = true`) se auto-desactiva al salir todos de pantalla o ser tocados.

### `FoodsCatalog`

[`FoodsCatalog`](../../src/app/services/foods-catalog.ts) gestiona el catálogo base y los alimentos creados por el usuario:

- **Carga asíncrona y deduplicación:** Inicia `cargarAlimentos()` de forma perezosa con caché de promesa compartida, descargando `/assets/data/foods.json` y normalizando cada registro mediante `parseFoodsJson`.
- **Fusión reactiva e índice de búsqueda (`searchIndex`):** Combina alimentos base y personalizados en un `computed` y precalcula cadenas normalizadas con `normalizarTextoBusqueda()` una sola vez al cambiar el catálogo.
- **Acciones CRUD de catálogo propio:** `agregarAlimentoPersonalizado`, `actualizarAlimentoPersonalizado` y `eliminarAlimentoPersonalizado` devuelven `CustomFoodActionResult`, persistiendo en `calculadora_nutricional_custom_foods_v1`.

### `UiOverlay`

[`UiOverlay`](../../src/app/services/ui-overlay.ts) coordina pila de visibilidad, foco y notificaciones efímeras:

- **Pila LIFO de cierre (`closeTopOverlay()`):** Al pulsar `Escape`, cierra en estricto orden descendente: `confirmacion` → `activePanel` → `activePage`.
- **Gestión automática de foco y título:** Un `effect` actualiza el `<title>` del documento según la capa activa (incluyendo `panel1: 'Perfiles'`) y otro `effect` guarda `document.activeElement` antes de abrir un overlay, enfocando el diálogo activo, reiniciando `#lista-usuarios.scrollLeft = 0` al abrir `'panel1'`, y devolviendo el foco al disparador al cerrarse.
- **Confirmaciones con checklist y Toast con listas:** `AlertModal` soporta `checkboxOpciones` + `toggleConfirmCheckbox(value)` + `onAceptarSeleccion` para compartir comidas entre perfiles, y `Toast` soporta `toastItems` para enumerar destinatarios exitosos o bloqueados.

## Enlaces relacionados

- Revisa las reglas de mutación e hidratación en [Almacenamiento y migraciones](../operations/storage-persistence-and-migrations.md).
- Consulta cómo se optimizó el cálculo en [Conversiones de unidades y evaluación VDR](../concepts/conversions-and-vdr-evaluation.md).
