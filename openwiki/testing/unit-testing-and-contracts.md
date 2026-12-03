---
type: "Testing"
title: "Pruebas unitarias con Vitest y contratos DOM"
description: "Cobertura de app.spec.ts, nutrients.data.spec.ts y foods-catalog.spec.ts, junto con los contratos DOM síncronos y de renderizado."
language: "es"
tags: ["vitest", "unit-tests", "jsdom", "dom-contracts", "regression-suite"]
updated: "2026-12-02"
related: ["../architecture/overview.md", "../concepts/nutrients-and-composition-model.md", "../workflows/mobile-drawers-and-overlays.md"]
sources:
  - id: "openwiki-source-46765014c454f37f94d95d13"
    resource: "repo://src/app/app.spec.ts"
  - id: "openwiki-source-57fdfc46fe332fbb6d829c34"
    resource: "repo://src/app/components/openwiki-modal/openwiki-modal.spec.ts"
  - id: "openwiki-source-f9e1fe6e841854fb576fc7c9"
    resource: "repo://src/app/data/nutrients.data.spec.ts"
  - id: "openwiki-source-19ea3758fcbd95401fbb3cfe"
    resource: "repo://src/app/services/foods-catalog.spec.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T01:44:05.206Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T01:44:05.206Z"
---

# Pruebas unitarias con Vitest y contratos DOM

La suite de pruebas ejecuta **Vitest + jsdom** mediante `npm test -- --watch=false`, cubriendo desde integridad bioquímica de datos hasta interacciones completas del DOM sin `zone.js`.

## Mapa de archivos de prueba

| Archivo de spec | Alcance principal | Verificaciones destacadas |
| --- | --- | --- |
| [`app.spec.ts`](../../src/app/app.spec.ts) | Integración end-to-end de `App` y componentes | Migración `v1 -> v2`, edición en `VdrPanel`/`DistributionPanel`, `ManualEditor`, `CustomFoodModal`, límites no esenciales, presets clínicos, gestos táctiles `DrawerController` y portapapeles |
| [`nutrients.data.spec.ts`](../../src/app/data/nutrients.data.spec.ts) | Integridad de 70 nutrientes y `foods.json` | Conteo exacto (69 editables + `solidos_totales`), ausencia de `solidos_totales` en `foods.json`, unidades válidas y presets clínicos |
| [`foods-catalog.spec.ts`](../../src/app/services/foods-catalog.spec.ts) | Servicio `FoodsCatalog` y `foods.data.ts` | Carga asíncrona de catálogo, normalización de búsqueda NFD, validaciones bioquímicas de `construirAlimentoPersonalizado` y persistencia |
| [`openwiki-modal.spec.ts`](../../src/app/components/openwiki-modal/openwiki-modal.spec.ts) | Visualizador `OpenwikiModal` y parser AST | Apertura desde `#btn-abrir-openwiki`, carga de `openwiki-graph.json`, radio mayor para el nodo núcleo, arrastre de nodos sin paneo de lienzo, etiquetas contextuales sin solapamiento, pinch-to-zoom táctil, tablas Markdown, Mermaid y bloqueo XSS |

## Contratos DOM críticos protegidos por `app.spec.ts`

Cualquier refactorización visual o de ciclo de vida debe respetar estos contratos verificados por aserciones síncronas:

1. **Botones de guardado síncronos en `#panel` y `#panel2`:** Tras crear `App` y llamar a `fixture.detectChanges()`, `app.spec.ts` consulta directamente `#panel .btn-guardar-icono` y `#panel2 .btn-guardar-icono`; por ello `VdrPanel` y `DistributionPanel` permanecen montados en [`app.html`](../../src/app/app.html).
2. **Índices del menú derecho (`#rightSidebar .menu-item`):** Las pruebas acceden por posición a los elementos de resumen del panel derecho para inspeccionar calorías, macros y `% VDR` y abrir `#panel` / `#panel2`.
3. **Drawer táctil GPU sin cambio de `width`:** Las pruebas simulan eventos `touchstart`/`touchmove`/`touchend` sobre `#rightSidebar` en viewport móvil validando desplazamiento continuo con `translateX()` entre los estados `0`, `1` (290 px) y `2` (pantalla completa).
4. **Tabla de nutrientes no esenciales y `Lím. 0`:** Se comprueba explícitamente que la cuarta `.seccion-card` corresponda a `Nutrientes no esenciales`, muestre `Límite%` o `VDR%` según `esLimite`, y marque `Excedido` en `--red` cuando un límite `0` es superado.

## Enlaces relacionados

- Consulta por qué `#panel` y `#panel2` no usan `@if` en [Visión general de la arquitectura](../architecture/overview.md).
- Revisa los presets y fórmulas probadas en [Modelo de 70 nutrientes](../concepts/nutrients-and-composition-model.md).
