---
type: "Concept"
title: "Conversiones de unidades y evaluación VDR"
description: "Algoritmos puros de conversión métrica, puente masa-volumen para agua y reglas de coloración VDR%/Límite%."
language: "es"
tags: ["unit-conversion", "vdr-evaluation", "pure-functions"]
updated: "2026-12-02"
related: ["nutrients-and-composition-model.md", "../workflows/total-summary-and-sharing.md", "../workflows/vdr-and-distribution-settings.md"]
sources:
  - id: "openwiki-source-91a8042d4f3f22221bcbd3da"
    resource: "repo://src/app/utils/nutrition.utils.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T21:23:46.879Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T21:23:46.879Z"
---

# Conversiones de unidades y evaluación VDR

Toda la aritmética nutricional reutilizable reside en funciones puras dentro de [`src/app/utils/nutrition.utils.ts`](../../src/app/utils/nutrition.utils.ts), acompañadas por un diccionario precalculado (`NUTRIENTE_METADATOS_MAP`) que evita recorrer la taxonomía completa durante el renderizado de tablas.

## Matriz de conversión y regla especial del agua

[`CONVERSIONES`](../../src/app/utils/nutrition.utils.ts) y [`convertir`](../../src/app/utils/nutrition.utils.ts) soportan tres dominios dimensionales independientes:

- **Energía:** `kcal` (`1`) ↔ `kJ` (`4.184`).
- **Masa:** `g` (`1`), `mg` (`0.001`), `µg` (`0.000001`).
- **Volumen:** `L` (`1`), `ml` (`0.001`).
- **Puente masa ↔ volumen exclusivo para `Agua`:** Dado que la densidad estándar del agua es `1 g/ml` (`1000 g/L`), convertir `Agua` entre `g`/`mg`/`µg` y `L`/`ml` convierte primero a gramos/mililitros equivalentes; para cualquier otro nutriente, la conversión cruzada entre masa y volumen está deshabilitada y retorna el valor original.

## Semáforo VDR% vs. Límite% (`evaluarMetaOLimite`)

[`evaluarMetaOLimite`](../../src/app/utils/nutrition.utils.ts) distingue entre metas nutricionales positivas y límites máximos tolerables (`esLimite = true`):

| Modo | Regla de evaluación | Verde (`--green`) | Amarillo (`--yellow`) | Rojo (`--red`) |
| --- | --- | --- | --- | --- |
| **Meta VDR estándar** | Cumplimiento por comida (`factorDist`) o total (`esTotal = true`) | `>= 100 %` (en comida) o `>= 80 %` (en total) | `50 % – 99.9 %` (comida) o `< 80 %` (total) | `< 50 %` (solo por comida) |
| **Límite máximo (`esLimite`)** | Porcentaje respecto al máximo diario o por comida | `<= 90 %` del límite | `> 90 %` hasta `<= 100 %` | `> 100 %` (texto `Excedido` cuando el límite es `0` y valor `> 0`) |

- Para **límite estricto `0`** (como `Grasas trans` o `Colesterol = 0` en perfil `Control lipídico` o `Estricto cero`): si el consumo es `0`, muestra `0.0%` en verde (`--green`); si el consumo supera `0`, muestra **`Excedido`** en rojo (`--red`).

## Proporciones calóricas de macronutrientes

[`calcularPorcentajesMacrosVDR`](../../src/app/utils/nutrition.utils.ts) calcula qué porcentaje de la meta energética diaria representa cada macronutriente calórico (usando `4 kcal/g` en proteínas y carbohidratos, `9 kcal/g` en grasas totales), mientras que [`calcularProporcionesBarraVDR`](../../src/app/utils/nutrition.utils.ts) acota la suma visual a `100 %` cuando el total excede el 100 % energético para que las barras segmentadas de resumen no desborden.

## Enlaces relacionados

- Revisa las columnas y colores en las tablas de nutrientes dentro de [Resumen diario, tablas VDR y exportación compartida](../workflows/total-summary-and-sharing.md).
- Consulta las constantes de colores y perfiles clínicos en [Modelo de 70 nutrientes y composición alimentaria](nutrients-and-composition-model.md).
