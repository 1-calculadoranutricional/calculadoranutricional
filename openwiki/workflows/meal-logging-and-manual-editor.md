---
type: "Workflow"
title: "Registro de comidas, buscador de alimentos y editor manual"
description: "Flujo completo en MealSection, MealPage, ManualEditor (dock adaptativo visualViewport) y CustomFoodModal."
language: "es"
tags: ["meal-logging", "manual-editor", "food-search", "visual-viewport", "custom-food-modal"]
updated: "2026-12-02"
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
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T01:44:05.206Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T01:44:05.206Z"
---

# Registro de comidas, buscador de alimentos y editor manual

Cada una de las cuatro comidas (`Desayuno`, `Almuerzo`, `Merienda`, `Cena`) dispone de una tarjeta resumen [`MealSection`](../../src/app/components/meal-section/meal-section.ts) en el tablero principal y un panel completo [`MealPage`](../../src/app/components/meal-page/meal-page.ts) para añadir, ajustar o eliminar ingestas.

## Flujo de registro por catálogo y porción

```mermaid
flowchart LR
  Card["MealSection"] --> Page["MealPage"]
  Page --> Filter["Filtro Categoria y Subcategoria"]
  Page --> Search["Buscador sobre alimentosConIndice"]
  Filter --> Match["Lista de sugerencias"]
  Search --> Match
  Match --> Store["NutritionStore.agregarAlimento"]
  Page --> Manual["ManualEditor"]
  Manual --> StoreMan["NutritionStore.agregarItemManual"]
```

1. **Carga bajo demanda:** Al entrar en `MealPage`, se invoca `catalog.cargarSiNecesario()` de [`FoodsCatalog`](../../src/app/services/foods-catalog.ts).
2. **Filtrado jerárquico y búsqueda instantánea:** El usuario puede filtrar por categoría y subcategoría (`Lácteos` → `Leches`) y escribir consultas que se comparan contra los índices NFD precalculados en `alimentosConIndice`.
3. **Topes numéricos de seguridad:** `NutritionStore.agregarAlimento` y `actualizarCantidadAlimento` acotan la masa por ítem hasta `MAX_PESO_ALIMENTO_G = 1_000_000` g (1 tonelada), evitando desbordamientos de sumatoria en los 70 nutrientes.
4. **Edición de porciones y limpieza:** Las filas registradas muestran controles inline con `EditableInput`, botón de eliminación por ítem y opción de vaciar la comida desde `MealSection` o `MealPage` previa confirmación en `AlertModal`.

## Editor manual de nutrientes (`ManualEditor`)

[`ManualEditor`](../../src/app/components/manual-editor/manual-editor.ts) se abre desde `#btn-aplicar-<Comida>` para registrar aportes aislados (por ejemplo suplementos, dosis clínicas o bebidas no catalogadas):

- Exposición de **69 entradas editables** organizadas en las 4 secciones de `NUTRIENTES`, con cálculo vivo en pantalla de `Energía` (`4 * prot + 4 * carb + 9 * gras + 7 * alcohol`) y `Sólidos totales`.
- **Dock adaptativo al teclado virtual móvil:** Suscribe eventos pasivos `resize` y `scroll` sobre `window.visualViewport` para elevar la barra flotante de acciones (`Guardar` / `Cancelar`) justo por encima del teclado virtual en dispositivos táctiles.

## Creación y edición de alimentos propios (`CustomFoodModal`)

[`CustomFoodModal`](../../src/app/components/custom-food-modal/custom-food-modal.ts) comparte la misma adaptación `visualViewport` y permite capturar valores por porción declarada (en gramos) mostrando la conversión automática a 100 g y la estimación calórica Atwater (fibra a 2 kcal/g) antes de validar con `construirAlimentoPersonalizado`.

## Enlaces relacionados

- Revisa las reglas bioquímicas detalladas en [Catálogo de alimentos y validación bioquímica](../concepts/food-catalog-and-custom-foods.md).
- Consulta cómo se consolidan los totales del día en [Resumen diario y exportación compartida](total-summary-and-sharing.md).
