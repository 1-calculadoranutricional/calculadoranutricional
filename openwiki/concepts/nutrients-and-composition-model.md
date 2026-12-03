---
type: "Concept"
title: "Modelo de 70 nutrientes y composición alimentaria"
description: "Jerarquía de cuatro grupos en nutrients.json, derivación automática de Sólidos totales, clasificación de nutrientes límite y perfiles clínicos VDR."
language: "es"
tags: ["nutrients-schema", "solidos-totales", "vdr-presets", "food-composition"]
updated: "2026-12-02"
related: ["food-catalog-and-custom-foods.md", "conversions-and-vdr-evaluation.md", "../testing/unit-testing-and-contracts.md"]
sources:
  - id: "openwiki-source-dccb615612ddaff4b1190b0b"
    resource: "repo://src/app/data/nutrients.data.ts"
  - id: "openwiki-source-e6cb719efa82b96fbce6cdb3"
    resource: "repo://src/app/data/nutrients.json"
  - id: "openwiki-source-91a8042d4f3f22221bcbd3da"
    resource: "repo://src/app/utils/nutrition.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T21:10:53.478Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T21:10:53.478Z"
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
- `NUTRIENTES_PLANOS`: arreglo ordenado con `id`, `nombre`, `unidad`, `descripcion`, `ruta` y `esLimite`.
- `NUTRIENTES_POR_ID` y `NUTRIENTES_POR_NOMBRE`: diccionarios O(1) con resolución segura (`resolverNombreNutriente` + `esNutrienteLimite`).
- `VDR_BASE`: metas diarias por defecto para adultos de referencia (2000 kcal base, 56 g proteína, 260 g carbohidratos, 65 g grasas totales, 28 g fibra, micronutrientes DRI y límites superiores para nutrientes no esenciales).

## Cálculo automático de `Sólidos totales`

Por invariante del proyecto, `foods.json` contiene como máximo **69 claves de nutrientes editables** por alimento (omitiendo siempre `solidos_totales`). Su valor se deriva automáticamente en dos contextos distintos:

```mermaid
flowchart TB
  Fuente["Origen de ingesta"] --> Catalogo["Alimento de catalogo o personalizado"]
  Fuente --> Manual["Editor manual por comida"]
  Catalogo --> FormulaCat["Solidos = max(0, Peso - Agua)"]
  Manual --> FormulaMan["Sumar max(Macro, SumaComponentes) + Micro + NoEsenciales"]
```

1. **Alimentos pesados del catálogo (`calcularTotalesComida`):** Suma `pesoTotal - totalAgua` acotado a `>= 0` (si falta agua explícita se descuenta `0`), manteniendo congruencia gravimétrica por cada 100 g.
2. **Entradas del editor manual (`ManualEditor.actualizarCalculosManual`):** Como el editor manual permite introducir nutrientes aislados sin un peso total externo declarado, estima los sólidos sumando las masas en gramos de macronutrientes (tomando el máximo entre cada macro principal y la suma de sus subcomponentes cuando aplica) más micronutrientes y compuestos no esenciales expresados en masa.

## Perfiles clínicos para límites no esenciales (`PERFILES_LIMITES`)

[`calcularLimitesPreset`](../../src/app/data/nutrients.data.ts) recalcula dinámicamente los 10 nutrientes marcados con `esLimite: true` escalando las proporciones energéticas según el objetivo activo de `Energía` (`factor = energiaKcal / 2000`):

- **`adulto_sano`**: grasas saturadas ≤ 10 % kcal (~22.22 g / 2000 kcal), grasas trans 0 g (referencia estricta < 1 % = ≤ 2.22 g), colesterol ≤ 300 mg, azúcares añadidos ≤ 10 % kcal (50 g), fructosa ≤ 25 g, alcohol ≤ 14 g, cafeína ≤ 400 mg, purinas ≤ 400 mg, oxalatos ≤ 200 mg.
- **`control_lipidico`**: endurece grasas saturadas al 7 % kcal (~15.56 g), grasas trans a `0 g`, colesterol a `200 mg`, azúcares añadidos al 5 % kcal (`25 g`), fructosa a `15 g` y alcohol a `0 g`.
- **`estricto_cero`**: fija a `0` todos los límites lipídicos, azúcares, alcohol, cafeína, purinas y oxalatos (`Lím. 0`), útil para escenarios clínicos de tolerancia cero validados por la interfaz y las pruebas automatizadas.

## Enlaces relacionados

- Descubre cómo se validan alimentos personalizados contra estos 70 nutrientes en [Catálogo y validación de alimentos](food-catalog-and-custom-foods.md).
- Consulta cómo se escalan unidades y semáforos en [Conversiones y evaluación VDR](conversions-and-vdr-evaluation.md).
