---
type: "Concept"
title: "Modelo de 70 nutrientes y composición alimentaria"
description: "Jerarquía de cuatro grupos en nutrients.json, derivación automática de Sólidos totales, clasificación de nutrientes límite y perfiles clínicos VDR."
language: "es"
tags: ["nutrients-schema", "solidos-totales", "vdr-presets", "food-composition"]
updated: "2026-12-05"
related: ["food-catalog-and-custom-foods.md", "conversions-and-vdr-evaluation.md", "../testing/unit-testing-and-contracts.md"]
sources:
  - id: "openwiki-source-8b6a5ec96e9e0f8c75621c54"
    resource: "repo://src/app/components/manual-editor/manual-editor.ts"
  - id: "openwiki-source-dccb615612ddaff4b1190b0b"
    resource: "repo://src/app/data/nutrients.data.ts"
  - id: "openwiki-source-e6cb719efa82b96fbce6cdb3"
    resource: "repo://src/app/data/nutrients.json"
  - id: "openwiki-source-f0422d70b7a6e2e7d24760ec"
    resource: "repo://src/app/utils/custom-meal.utils.ts"
  - id: "openwiki-source-91a8042d4f3f22221bcbd3da"
    resource: "repo://src/app/utils/nutrition.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-06T03:21:16.679Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-06T03:21:16.679Z"
---

# Modelo de 70 nutrientes y composición alimentaria

El motor nutricional modela exactamente **70 nutrientes** estructurados jerárquicamente en [`src/app/data/nutrients.json`](../../src/app/data/nutrients.json) e indexados de forma plana y determinista en [`nutrients.data.ts`](../../src/app/data/nutrients.data.ts).

## Taxonomía jerárquica de 4 tarjetas

| Tarjeta / Sección raíz | Cantidad | Desglose interno | Comportamiento especial |
| --- | --- | --- | --- |
| `Peso Total` | 2 | `Agua`, `Sólidos totales` | `Sólidos totales` nunca se edita ni guarda en `foods.json`; se deriva en runtime |
| `Macronutrientes` | 27 | 4 principales, 17 aminoácidos (9 esenciales + 8 cond.), 5 ácidos grasos (2 esenciales + 3 cond.), `Fibra total` | Alimentan `DonutChart`, cálculo calórico Atwater y evaluación VDR |
| `Micronutrientes` | 29 | 13 vitaminas (4 liposolubles + 9 hidrosolubles), 13 minerales (6 macro + 7 oligo), `Colina`, `L-Carnitina`, `Mioinositol` | Evalúan cumplimiento frente a `VDR_BASE` o metas personalizadas |
| `Nutrientes no esenciales` | 12 | Lípidos límite (3), Grasas insaturadas saludables (2), Azúcares límite (3), Alcohol y cafeína (2), Purinas y oxalatos (2) | 10 poseen `esLimite: true`; `Grasas monoinsaturadas` y `poliinsaturadas` usan `esLimite: false` |

Durante la carga del módulo [`nutrients.data.ts`](../../src/app/data/nutrients.data.ts), una función recursiva puebla:
- `NUTRIENTES_PLANOS`: arreglo ordenado con `id`, `nombre`, `unidad`, `descripcion`, `niveles` y `esLimite`.
- `NUTRIENTES_POR_ID` y `NUTRIENTES_POR_NOMBRE`: diccionarios O(1) con resolución segura (`resolverNombreNutriente` + `esNutrienteLimite`).
- `VDR_BASE`: diccionario inicialmente vacío (`{}`) que representa un perfil sin metas configuradas hasta que la persona ingresa sus valores VDR o aplica un preset clínico.
- `DISTRIBUCION_VDR_BASE`: reparto equitativo por defecto (`{ Desayuno: 25, Almuerzo: 25, Merienda: 25, Cena: 25, Total: 100 }`).

## Cálculo automático de `Sólidos totales`

Por invariante del proyecto, `foods.json` contiene como máximo **69 claves de nutrientes editables** por alimento (omitiendo siempre `solidos_totales`). Su valor se deriva automáticamente en dos contextos distintos:

```mermaid
flowchart TB
  Fuente["Origen de ingesta"] --> Catalogo["Alimento de catalogo o personalizado"]
  Fuente --> Manual["Editor manual por comida"]
  Catalogo --> FormulaCat["Solidos = max(0, Peso - Agua)"]
  Manual --> FormulaMan["Sumar max(Macro, SumaComponentes) + Micro"]
```

1. **Alimentos pesados del catálogo (`calcularTotalesComida`):** Suma `pesoTotal - totalAgua` acotado a `>= 0` (si falta agua explícita se descuenta `0`), manteniendo congruencia gravimétrica por cada 100 g.
2. **Entradas del editor manual (`ManualEditor.calcularSolidosManualG` y `construirItemsDesdeEditorManual`):** Como el editor manual permite introducir nutrientes aislados sin un peso total externo declarado, estima los sólidos mediante `Math.max(protG, compProtG) + Math.max(carbG, compCarbosG) + Math.max(grasG, compGrasasG) + microG`, sumando macronutrientes (o el máximo con sus subcomponentes en gramos) más micronutrientes en unidades de masa, sin incluir `Nutrientes no esenciales`. En [`custom-meal.utils.ts`](../../src/app/utils/custom-meal.utils.ts), `construirItemsDesdeEditorManual` replica exactamente esta fórmula para `CustomMealModal` y `construirItemSuplementoManual` deriva `'Sólidos totales'` para nutrientes de masa (`!== 'Agua' && !== 'Energía'`).

## Perfiles clínicos para límites no esenciales (`PERFILES_LIMITES`)

[`calcularLimitesPreset`](../../src/app/data/nutrients.data.ts) recalcula dinámicamente **12 nutrientes** (los 10 marcados con `esLimite: true` más `Grasas monoinsaturadas` y `Grasas poliinsaturadas totales`) escalando las proporciones energéticas según el objetivo activo de `Energía` (`factorKcal = energiaKcal / 2000`):

- **`adulto_sano` (`Adulto sano`):** grasas saturadas ≤ 10 % kcal (~22.22 g / 2000 kcal), grasas trans ≤ 1 % kcal (~2.22 g), colesterol ≤ 300 mg, monoinsaturadas 12 % kcal (~26.67 g), poliinsaturadas 8 % kcal (~17.78 g), azúcares totales `90 * factorKcal`, azúcares añadidos ≤ 10 % kcal (50 g), fructosa `50 * factorKcal`, alcohol ≤ 20 g, cafeína ≤ 400 mg, purinas ≤ 400 mg, oxalatos ≤ 200 mg.
- **`control_lipidico` (`Control lipídico`):** endurece grasas saturadas al 7 % kcal (~15.56 g), grasas trans a `0 g`, colesterol a `200 mg`, eleva monoinsaturadas al 15 % kcal (~33.33 g) y poliinsaturadas al 9 % kcal (~20 g), azúcares totales a `65 * factorKcal`, azúcares añadidos al 5 % kcal (`25 g`), fructosa a `25 * factorKcal`, alcohol a `0 g`, cafeína a `300 mg`, purinas a `300 mg` y oxalatos a `150 mg`.
- **`estricto_cero` (`Sin colesterol / Estricto`):** fija en `0` los límites estrictos de `Grasas trans`, `Colesterol` y `Alcohol (etanol)` (`Lím. 0`), y acota grasas saturadas al 6 % kcal (~13.33 g), monoinsaturadas al 15 % kcal, poliinsaturadas al 9 % kcal, azúcares totales a `50 * factorKcal`, azúcares añadidos al 5 % kcal (`25 g`), fructosa a `20 * factorKcal`, cafeína a `200 mg`, purinas a `200 mg` y oxalatos a `50 mg`.

## Enlaces relacionados

- Descubre cómo se validan alimentos personalizados contra estos 70 nutrientes en [Catálogo y validación de alimentos](food-catalog-and-custom-foods.md).
- Consulta cómo se escalan unidades y semáforos en [Conversiones y evaluación VDR](conversions-and-vdr-evaluation.md).
