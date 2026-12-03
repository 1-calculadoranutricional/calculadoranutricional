---
type: "Workflow"
title: "Resumen diario, tablas VDR y exportación compartida"
description: "Flujo de consolidación en TotalPage desde LeftSidebar, alternancia de gráfico/tablas, gráficas DonutChart y exportación al portapapeles por perfil."
language: "es"
tags: ["total-summary", "sharing", "nutrient-table", "donut-chart", "vdr-progress"]
updated: "2026-12-03"
related: ["meal-logging-and-manual-editor.md", "../concepts/conversions-and-vdr-evaluation.md", "../concepts/theming-and-chart-rendering.md"]
sources:
  - id: "openwiki-source-3631d58e41a7edde431b567c"
    resource: "repo://src/app/components/left-sidebar/left-sidebar.ts"
  - id: "openwiki-source-f18b68e2e8920877cafd27b4"
    resource: "repo://src/app/components/total-page/total-page.ts"
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T21:10:53.478Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T21:10:53.478Z"
---

# Resumen diario, tablas VDR y exportación compartida

El consolidado diario reúne las ingestas de `Desayuno`, `Almuerzo`, `Merienda` y `Cena` del perfil activo en el overlay detallado [`TotalPage`](../../src/app/components/total-page/total-page.ts), accesible desde el acceso **Resumen total** en [`LeftSidebar`](../../src/app/components/left-sidebar/left-sidebar.ts) cuando al menos dos comidas contienen alimentos (`store.mostrarResumenTotal()`).

## Vista completa (`TotalPage`) y alternancia Gráfico / Tablas

- **Activación y foco (`requestTotalView`):** Al pulsar **Resumen total**, `LeftSidebar` cierra los drawers móviles y llama a `ui.requestTotalView()`, que incrementa `totalFocusRequest()` y abre `#total-page` mostrando tanto el gráfico como las tablas.
- **`TotalPage`:** Reutiliza [`NutrientTable`](../../src/app/components/nutrient-table/nutrient-table.ts) pasando `comida="total"` (donde el factor de distribución equivale a `1` y el umbral verde VDR cambia a `>= 80 %`) y [`DonutChart`](../../src/app/components/donut-chart/donut-chart.ts) para comparar:
  - Distribución energética de macronutrientes (`Proteínas`, `Carbohidratos`, `Grasas totales`, `Alcohol`).
  - Calidad lipídica (`Grasas saturadas`, `Monoinsaturadas`, `Poliinsaturadas`, `Trans`) con cálculo automático de ratios `SFA:MUFA:PUFA` y relación `ω-6 : ω-3`.
- **Barra de visibilidad:** Los botones `Gráfico` (`#btn-grafico-total`), `Todo` (`#btn-seccion-total`) y `Tablas` (`#btn-tabla-total`) alternan `graficoVisible` y `tablaVisible` sin recalcular `totalesTotalActivo()`.

## Exportación estructurada al portapapeles (`compartirResultados`)

Tanto [`MealPage`](../../src/app/components/meal-page/meal-page.ts) como [`TotalPage`](../../src/app/components/total-page/total-page.ts) exponen un botón **Compartir** que invoca `NutritionStore.compartirResultados(comida)` ([`nutrition-store.ts`](../../src/app/services/nutrition-store.ts)):

1. Si el usuario activo es un perfil humano (`usuario !== GHOST_USER_KEY`), incluye su nombre filtrado con `soloLetras` tanto en el encabezado del reporte (`📊 Resultados Totales de <Nombre>` / `🍽️ <Comida> de <Nombre>`) como en el mensaje del `Toast`.
2. Reúne los 70 nutrientes formateados con su unidad activa y prefijo de cumplimiento (`✔️`, `⚠️`, `❌`, `ℹ️`), incluyendo límites en `0`.
3. Incluye `Sólidos totales` con su VDR% derivado cuando corresponde.
4. Copia el reporte en texto plano mediante `navigator.clipboard.writeText(texto)` y dispara un `Toast` de confirmación (`tipo: 'copiado'`).

## Enlaces relacionados

- Revisa las fórmulas de coloración y límites en [Conversiones de unidades y evaluación VDR](../concepts/conversions-and-vdr-evaluation.md).
- Consulta cómo `DonutChart` resuelve colores claro/oscuro en [Tematización y renderizado de gráficos](../concepts/theming-and-chart-rendering.md).
