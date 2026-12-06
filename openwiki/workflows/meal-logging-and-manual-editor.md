---
type: "Workflow"
title: "Registro de comidas, buscador, división y perfiles"
description: "Flujo completo en MealSection, MealPage (catálogo, Alimentos y comidas, dividir comida, compartir y guardar como comida), ManualEditor, CustomFoodModal y CustomMealModal."
language: "es"
tags: ["meal-logging", "meal-splitting", "profile-sharing", "manual-editor", "custom-food-modal", "custom-meals"]
updated: "2026-12-05"
related: ["../concepts/food-catalog-and-custom-foods.md", "total-summary-and-sharing.md", "../concepts/nutrients-and-composition-model.md"]
sources:
  - id: "openwiki-source-c7e6eeadaa9d160c58158393"
    resource: "repo://src/app/components/custom-food-modal/custom-food-modal.ts"
  - id: "openwiki-source-8b6a5ec96e9e0f8c75621c54"
    resource: "repo://src/app/components/manual-editor/manual-editor.ts"
  - id: "openwiki-source-f2f620c1f719a2f574b71838"
    resource: "repo://src/app/components/meal-page/meal-page.ts"
  - id: "openwiki-source-d4e846275722d58d7a13ba07"
    resource: "repo://src/app/components/meal-section/meal-section.ts"
  - id: "openwiki-source-a66e28a9cec15782487b5220"
    resource: "repo://src/app/services/meals-catalog.ts"
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
  - id: "openwiki-source-f0422d70b7a6e2e7d24760ec"
    resource: "repo://src/app/utils/custom-meal.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-06T01:26:28.061Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-06T01:26:28.061Z"
---

# Registro de comidas, buscador, división y perfiles

Cada una de las cuatro comidas (`Desayuno`, `Almuerzo`, `Merienda`, `Cena`) dispone de una tarjeta resumen [`MealSection`](../../src/app/components/meal-section/meal-section.ts) en el tablero principal y un panel completo [`MealPage`](../../src/app/components/meal-page/meal-page.ts) —encabezado por el icono acentuado de la comida (`bakery_dining`, `restaurant`, `coffee`, `dark_mode`) junto al nombre del perfil activo (`store.tituloCalculadora()`)— para añadir, dividir, compartir entre perfiles o eliminar ingestas.

## Flujo de registro por catálogo y porción

```mermaid
flowchart LR
  Card["MealSection"] --> Page["MealPage"]
  Page --> Filter["Filtro Categoria y Subcategoria"]
  Page --> Search["Buscador sobre searchIndex"]
  Filter --> Match["Lista de sugerencias"]
  Search --> Match
  Meals["MealsCatalog / FoodsCatalog (Alimentos y comidas)"] --> Match
  Match --> Store["NutritionStore.agregarAlimento"]
  Match --> StoreBatch["NutritionStore.agregarItemsDeComida"]
  Page --> Split["Dividir entre N / Revertir"]
  Page --> ShareP["Compartir comida entre perfiles"]
  Page --> SaveAs["Guardar como comida o alimento"]
  Page --> Manual["ManualEditor"]
  Manual --> StoreMan["NutritionStore.agregarItemManual"]
```

1. **Carga bajo demanda:** Al entrar en `MealPage`, se invoca `foodsCatalog.cargarAlimentos()` de [`FoodsCatalog`](../../src/app/services/foods-catalog.ts).
2. **Filtrado jerárquico y búsqueda instantánea:** El usuario puede filtrar por categoría y subcategoría (`Lácteos` → `Leches`) o por `Alimentos y comidas` (mostrado cuando existen alimentos personalizados o comidas creadas, con subcategorías `Alimentos` + momentos activos `Desayuno`, `Almuerzo`, `Merienda`, `Cena`, `Postres y snacks`, `General`), manteniendo intactas las 21 categorías bromatológicas base cuando no hay ítems creados. La tarjeta superior se titula **Nutrientes y Alimentos** y su tabla `#lista-<Comida>` muestra la columna `Nutriente / Alimento`. Al escribir consultas se comparan simultáneamente `MealsCatalog.searchIndex()` y `FoodsCatalog.searchIndex()` sin asignaciones Unicode repetidas.
3. **Topes numéricos de seguridad:** `NutritionStore.agregarAlimento` y la inserción atómica por lote `NutritionStore.agregarItemsDeComida` acotan la masa por ítem hasta `MAX_PESO_ALIMENTO_G = 1_000_000` g (1 tonelada), el tope por comida (`MAX_ITEMS_POR_COMIDA = 500`) y evitan desbordar `MAX_NUTRIENTE_TOTAL` en la comida ni en el acumulado diario.
4. **División de porciones (`.divisor-box`):** Permite dividir toda la comida entre un divisor positivo (ajustando pesos de alimentos normales o cantidades y `displayManual` en ítems manuales), resguardando una copia en `datosOriginales` para restaurarla con el botón **Revertir**.
5. **Acciones secundarias (`.meal-secondary-actions`):** Reúne **Compartir comida entre perfiles** (`.btn-compartir-perfiles`, abre `AlertModal` `tipo: 'info'` con checkboxes coloreados por comida mostrando únicamente los nombres sin emoji de los otros perfiles humanos y verificando el tope `MAX_NUTRIENTE_TOTAL` incluyendo `Sólidos totales`) y **Guardar como comida o alimento** (`#btn-guardar-como-comida-<Comida>`, pre-carga los alimentos y nutrientes manuales activos en `MealsCatalog` y abre [`CustomMealModal`](../../src/app/components/custom-meal-modal/custom-meal-modal.ts)).

## Editor manual de nutrientes (`ManualEditor`)

[`ManualEditor`](../../src/app/components/manual-editor/manual-editor.ts) se abre desde `#btn-aplicar-<Comida>` para registrar aportes aislados (por ejemplo suplementos, dosis clínicas o bebidas no catalogadas):

- Exposición de **69 entradas editables** organizadas en las 4 secciones de `NUTRIENTES`, con cálculo vivo en pantalla de `Energía` (`4 * prot + 4 * carb + 9 * gras + 7 * alcohol`) y `Sólidos totales`.
- **Dock adaptativo al teclado virtual móvil:** Suscribe eventos pasivos `resize` y `scroll` sobre `window.visualViewport` para elevar la barra flotante de acciones (`Limpiar` / `Aplicar`) justo por encima del teclado virtual en dispositivos táctiles.

## Creación y edición de alimentos y comidas reutilizables (`CustomFoodModal` y `CustomMealModal`)

[`CustomFoodModal`](../../src/app/components/custom-food-modal/custom-food-modal.ts) comparte la misma adaptación `visualViewport`, organiza `Datos del alimento` en una grilla alineada (`Nombre del alimento` y `Porción de la etiqueta (g)` arriba; `Categoría` y `Subcategoría (opcional)` al 50/50 debajo con altura homogénea e iconos neutros `--text-secondary`), presenta la tarjeta **Nutrientes por 100 g** con cuatro cajas idénticas a `CustomMealModal` (`Energía total`, `Proteínas`, `Carbohidratos` y `Grasas`) y el conteo `X / 69 nutrientes`, y separa mediante `.seccion-tablas-grupo` con línea divisora el encabezado **Editor Manual** (`edit_note`) sobre el buscador y las 4 tablas editables antes de validar con `construirAlimentoPersonalizado`.

[`CustomMealModal`](../../src/app/components/custom-meal-modal/custom-meal-modal.ts) organiza la edición con iconos neutros (`--text-secondary`) en tres tarjetas —**Datos de la comida**, **Agregar alimentos** (buscador por categoría/subcategoría y peso en gramos) y **Nutrientes y Alimentos** (cuatro tarjetas separadas de `Energía total`, `Proteínas`, `Carbohidratos` y `Grasas`, más la lista con edición inline)— seguidas de la sección siempre visible **Editor Manual** (`#editor-custom-meal`), que monta directamente [`ManualEditor`](../../src/app/components/manual-editor/manual-editor.ts) en `modoBorrador` con sus 4 tablas (`Peso Total`, `Macronutrientes`, `Micronutrientes`, `Nutrientes no esenciales`). Al aplicar o guardar, `construirItemsDesdeEditorManual` en [`custom-meal.utils.ts`](../../src/app/utils/custom-meal.utils.ts) genera ítems individuales idénticos a `MealPage` (nutriente ingresado + `Energía` Atwater + `Sólidos totales` sin doble conteo), y `manualEditorTieneDock` alterna los docks flotantes para que nunca se superpongan. Al seleccionar una comida guardada desde `Alimentos y comidas` en `MealPage` con el campo de peso vacío se expanden todos sus elementos a `1×` en `#lista-<Comida>` y `NutrientTable`; si se especifica un peso positivo en gramos, `expandirItemsComidaPersonalizada` escala proporcionalmente alimentos y nutrientes manuales antes de la inserción atómica en `NutritionStore`.

## Enlaces relacionados

- Revisa las reglas bioquímicas detalladas en [Catálogo de alimentos y validación bioquímica](../concepts/food-catalog-and-custom-foods.md).
- Consulta cómo se consolidan los totales del día en [Resumen diario y exportación compartida](total-summary-and-sharing.md).
