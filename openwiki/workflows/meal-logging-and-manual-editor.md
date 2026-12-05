---
type: "Workflow"
title: "Registro de comidas, buscador, división y perfiles"
description: "Flujo completo en MealSection, MealPage (catálogo, Mis comidas, dividir comida, compartir y guardar como comida), ManualEditor, CustomFoodModal y CustomMealModal."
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
  at: "2026-12-05T22:54:29.828Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-05T22:54:29.828Z"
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
  Meals["MealsCatalog Mis comidas"] --> Match
  Match --> Store["NutritionStore.agregarAlimento"]
  Match --> StoreBatch["NutritionStore.agregarItemsDeComida"]
  Page --> Split["Dividir entre N / Revertir"]
  Page --> ShareP["Compartir"]
  Page --> SaveAs["Guardar como comida"]
  Page --> Manual["ManualEditor"]
  Manual --> StoreMan["NutritionStore.agregarItemManual"]
```

1. **Carga bajo demanda:** Al entrar en `MealPage`, se invoca `foodsCatalog.cargarAlimentos()` de [`FoodsCatalog`](../../src/app/services/foods-catalog.ts).
2. **Filtrado jerárquico y búsqueda instantánea:** El usuario puede filtrar por categoría y subcategoría (`Lácteos` → `Leches`) o por `Mis comidas` + momento (`Desayuno`, `Almuerzo`, `Merienda`, `Cena`, `Postres y snacks`, `General`) cuando existen comidas creadas, manteniendo intactas las 21 categorías bromatológicas base cuando no hay comidas guardadas. Al escribir consultas se comparan simultáneamente `MealsCatalog.searchIndex()` y `FoodsCatalog.searchIndex()` sin asignaciones Unicode repetidas.
3. **Topes numéricos de seguridad:** `NutritionStore.agregarAlimento` y la inserción atómica por lote `NutritionStore.agregarItemsDeComida` acotan la masa por ítem hasta `MAX_PESO_ALIMENTO_G = 1_000_000` g (1 tonelada), el tope por comida (`MAX_ITEMS_POR_COMIDA = 500`) y evitan desbordar `MAX_NUTRIENTE_TOTAL` en la comida ni en el acumulado diario.
4. **División de porciones (`.divisor-box`):** Permite dividir toda la comida entre un divisor positivo (ajustando pesos de alimentos normales o cantidades y `displayManual` en ítems manuales), resguardando una copia en `datosOriginales` para restaurarla con el botón **Revertir**.
5. **Acciones secundarias (`.meal-secondary-actions`):** Reúne **Compartir** (`.btn-compartir-perfiles`, abre `AlertModal` `tipo: 'info'` con checkboxes coloreados por comida mostrando únicamente los nombres sin emoji de los otros perfiles humanos y verificando el tope `MAX_NUTRIENTE_TOTAL` incluyendo `Sólidos totales`) y **Guardar como comida** (`#btn-guardar-como-comida-<Comida>`, pre-carga los alimentos y suplementos activos en `MealsCatalog` y abre [`CustomMealModal`](../../src/app/components/custom-meal-modal/custom-meal-modal.ts)).

## Editor manual de nutrientes (`ManualEditor`)

[`ManualEditor`](../../src/app/components/manual-editor/manual-editor.ts) se abre desde `#btn-aplicar-<Comida>` para registrar aportes aislados (por ejemplo suplementos, dosis clínicas o bebidas no catalogadas):

- Exposición de **69 entradas editables** organizadas en las 4 secciones de `NUTRIENTES`, con cálculo vivo en pantalla de `Energía` (`4 * prot + 4 * carb + 9 * gras + 7 * alcohol`) y `Sólidos totales`.
- **Dock adaptativo al teclado virtual móvil:** Suscribe eventos pasivos `resize` y `scroll` sobre `window.visualViewport` para elevar la barra flotante de acciones (`Limpiar` / `Aplicar`) justo por encima del teclado virtual en dispositivos táctiles.

## Creación y edición de alimentos y comidas reutilizables (`CustomFoodModal` y `CustomMealModal`)

[`CustomFoodModal`](../../src/app/components/custom-food-modal/custom-food-modal.ts) comparte la misma adaptación `visualViewport` y permite capturar valores por porción declarada (en gramos) mostrando la conversión automática a 100 g y la estimación calórica Atwater (fibra a 2 kcal/g) antes de validar con `construirAlimentoPersonalizado`.

[`CustomMealModal`](../../src/app/components/custom-meal-modal/custom-meal-modal.ts) permite armar comidas completas combinando alimentos del catálogo (con pesos editables inline) y suplementos/vitaminas manuales (mediante `construirItemSuplementoManual` en [`custom-meal.utils.ts`](../../src/app/utils/custom-meal.utils.ts)). Al seleccionar una comida guardada desde `MealPage` con el campo de peso vacío se expanden todos sus elementos a `1×` en `#lista-<Comida>` y `NutrientTable`; si se especifica un peso positivo en gramos, `expandirItemsComidaPersonalizada` escala proporcionalmente ingredientes y suplementos antes de la inserción atómica en `NutritionStore`.

## Enlaces relacionados

- Revisa las reglas bioquímicas detalladas en [Catálogo de alimentos y validación bioquímica](../concepts/food-catalog-and-custom-foods.md).
- Consulta cómo se consolidan los totales del día en [Resumen diario y exportación compartida](total-summary-and-sharing.md).
