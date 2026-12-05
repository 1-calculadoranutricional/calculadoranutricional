---
type: "Concept"
title: "Catálogo de alimentos y validación bioquímica"
description: "Estructura del catálogo foods.json por 21 categorías, normalización segura de entradas y validaciones bioquímicas de alimentos personalizados por 100 g."
language: "es"
tags: ["foods-catalog", "custom-foods", "validation", "biochemistry", "atwater"]
updated: "2026-12-02"
related: ["nutrients-and-composition-model.md", "../workflows/meal-logging-and-manual-editor.md", "../integrations/security-and-sanitization.md"]
sources:
  - id: "openwiki-source-e167c510391e86ae2493392d"
    resource: "repo://public/assets/data/foods.json"
  - id: "openwiki-source-8b6a5ec96e9e0f8c75621c54"
    resource: "repo://src/app/components/manual-editor/manual-editor.ts"
  - id: "openwiki-source-753a9033cc8a2230e703a4b8"
    resource: "repo://src/app/data/foods.data.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-05T22:54:29.828Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-05T22:54:29.828Z"
---

# Catálogo de alimentos y validación bioquímica

El catálogo combina alimentos base inmutables almacenados en [`public/assets/data/foods.json`](../../public/assets/data/foods.json) (16 alimentos de referencia verificados con USDA/técnicas oficiales) y alimentos creados por el usuario persistidos en `localStorage`, normalizados y validados por [`foods.data.ts`](../../src/app/data/foods.data.ts).

## Taxonomía de 21 categorías y subcategorías

[`CATEGORIAS_ESTRUCTURA`](../../src/app/data/nutrients.data.ts) define **21 categorías** principales agrupadas con sus subcategorías específicas (por ejemplo `Huevos` → `Clara de huevo`, `Huevo entero`, `Ovoproductos`, `Yema de huevo`; `Lácteos` → `Cremas, natas y dulce de leche`, `Leches`, `Quesos`, `Yogures y leches fermentadas`; `Alimentos infantiles y fórmulas`, `Suplementos nutricionales`, entre otras), indexadas también en `SUBCATEGORIAS_POR_CATEGORIA`.

## Normalización y protección contra datos corruptos

Cada entrada proveniente de `foods.json` o `localStorage` pasa por [`normalizarAlimento`](../../src/app/data/foods.data.ts):

- Resuelve claves de composición tanto por `nombre` legible (`"Proteínas"`) como por `id` canónico (`"proteinas"`) mediante `NUTRIENTES_POR_ID` y `NUTRIENTES_POR_NOMBRE`.
- Excluye explícitamente `Sólidos totales` y `solidos_totales` de `composicion` para mantener la invariante de almacenamiento.
- Valida `Object.hasOwn` y bloquea claves prototipo (`__proto__`, `constructor`, `prototype`), garantizando valores finitos `>= 0`.
- Normaliza búsquedas en [`normalizarTextoBusqueda`](../../src/app/data/foods.data.ts) mediante descomposición NFD eliminando diacríticos y pasando a minúsculas.

## Reglas bioquímicas para alimentos personalizados (`construirAlimentoPersonalizado`)

Al crear o editar un alimento propio desde [`CustomFoodModal`](../../src/app/components/custom-food-modal/custom-food-modal.ts), [`construirAlimentoPersonalizado`](../../src/app/data/foods.data.ts) exige una porción de referencia positiva (`porcionG > 0`), convierte todos los nutrientes introducidos a la base canónica **por 100 g** (`valor100 = valor * (100 / porcionG)`) y aplica controles fisiológicos estrictos con tolerancias para redondeo de etiquetas:

| Validación bioquímica | Restricción verificada (base 100 g) |
| --- | --- |
| Agua máxima | `agua <= 100 g` |
| Masa efectiva declarada | `agua + max(prot, aminoSumG) + max(carb, fibra, azucaresTotales) + max(gras, lipidSubSum, pufaSumG) + alcohol + mineralG <= 105.5 g` |
| Perfil proteico | Si se declaran `Proteínas`: `aminoSumG <= prot * 1.05 + 0.05 g` |
| Perfil glucídico | Si se declaran `Carbohidratos`: `fibra <= carb + 0.05 g`, `azucaresTotales/azucaresAnadidos/fructosa <= carb + 0.1 g` y `fibra + azucaresTotales <= carb + 0.5 g`. Si se declaran `Azúcares totales`: `azucaresAnadidos <= azucaresTotales + 0.1 g` y `fructosa <= azucaresTotales + 0.05 g` |
| Perfil lipídico | Si se declaran `Grasas totales`: cada subfracción (`sat`, `mono`, `poli`, `trans`) `<= gras + 0.1 g`, `sat + mono + poli <= gras + 0.25 g` y `pufaSumG <= gras + 0.1 g` |
| PUFA y ácidos grasos | Si se declaran `Grasas poliinsaturadas totales`: `omega_3_ala + omega_6_la + (ara + epa + dha)/1000 <= poliinsaturadas + 0.35 g` |

### Energía Atwater: diferencia documentada entre `CustomFoodModal` y `ManualEditor`

- **`CustomFoodModal` / `construirAlimentoPersonalizado`:** Cuando el usuario deja la energía sin especificar o consulta `energiaEstimadaPorPorcion`, calcula la fibra a **2 kcal/g** y los carbohidratos disponibles (`max(0, carb - fibra)`) a **4 kcal/g**:
  `prot * 4 + max(0, carb - fibra) * 4 + fibra * 2 + grasas * 9 + alcohol * 7`.
- **`ManualEditor` (`calcularEnergiaManualKcal`):** Cuando el editor manual autocalcula calorías desde macros ingresados manualmente, aplica los factores clásicos sobre carbohidratos totales (`prot * 4 + carb * 4 + grasas * 9 + alcohol * 7`).

## Enlaces relacionados

- Revisa la gestión reactiva de búsquedas en [Estado y reactividad](../architecture/state-and-reactivity.md).
- Consulta las pruebas de regresión de validación bioquímica en [Pruebas unitarias y contratos DOM](../testing/unit-testing-and-contracts.md).
