---
type: "Workflow"
title: "Configuración VDR, perfiles clínicos y distribución por comidas"
description: "Flujo de edición de metas y límites diarios por perfil en VdrPanel (#panel) y porcentajes por comida en DistributionPanel (#panel2)."
language: "es"
tags: ["vdr-panel", "distribution-panel", "clinical-presets", "editable-input"]
updated: "2026-12-05"
related: ["../concepts/nutrients-and-composition-model.md", "../concepts/conversions-and-vdr-evaluation.md", "mobile-drawers-and-overlays.md"]
sources:
  - id: "openwiki-source-28ba1387d966c8c95e9d54ec"
    resource: "repo://src/app/components/distribution-panel/distribution-panel.ts"
  - id: "openwiki-source-1354179b1de7fe21cb29b042"
    resource: "repo://src/app/components/settings-modal/settings-modal.ts"
  - id: "openwiki-source-b07f1988732212185bc9ad4b"
    resource: "repo://src/app/components/vdr-panel/vdr-panel.ts"
  - id: "openwiki-source-dba99afcb1a2b85e58f3d19b"
    resource: "repo://src/app/directives/editable-input.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-06T03:21:16.679Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-06T03:21:16.679Z"
---

# Configuración VDR, perfiles clínicos y distribución por comidas

Las metas diarias individuales (`vdr`) y el reparto porcentual entre las cuatro comidas (`distribucionVDR`) pertenecen a cada perfil activo y se configuran desde dos paneles persistentes en el DOM ([`VdrPanel`](../../src/app/components/vdr-panel/vdr-panel.ts) y [`DistributionPanel`](../../src/app/components/distribution-panel/distribution-panel.ts)) accesibles desde `LeftSidebar`, `RightSidebar` y la barra superior de `ProfilesPanel`.

## Panel VDR y límites (`VdrPanel` / `#panel`)

```mermaid
sequenceDiagram
  actor Usuario
  participant Panel as VdrPanel
  participant Alert as AlertModal
  participant Store as NutritionStore
  Usuario->>Panel: Elige preset o edita metas VDR
  Panel->>Panel: Recalcula VDR% o Límite% en borrador local
  Usuario->>Panel: Pulsa Guardar (.btn-guardar-icono)
  Panel->>Alert: Solicita confirmación de guardado
  Alert-->>Store: Confirma -> actualizarVDR(borrador)
  Store-->>Panel: Persiste perfil activo en localStorage y dispara Toast
```

- **Borrador aislado, montaje condicional y precisión por categoría:** Al abrirse `#panel`, `VdrPanel` monta sus tablas dentro de `#tabla-vdr` mediante `@if (ui.activePanel() === 'panel')` (manteniendo `.barra` siempre montada) y copia `store.vdr()` a `vdrDraft` mediante `EditableInput` ([`editable-input.ts`](../../src/app/directives/editable-input.ts)), que también gestiona el avance por `Enter`/`NumpadEnter`/`Shift+Enter` (y `beforeinput` `insertLineBreak` en móviles con `scrollIntoView`) dentro del contenedor más cercano de `.editor-manual-root, #custom-food, #custom-meal, #sidebar-profile-creator, #editor-usuario, #panel1, #panel, #panel2, #meal-page`. Las categorías `Micronutrientes` y `Nutrientes no esenciales` admiten hasta 4 enteros y 2 decimales (`<= 9999.99`), mientras `Peso Total` y `Macronutrientes` acotan a enteros de hasta 4 dígitos.
- **Presets clínicos escalados (`data-preset`):** Los botones `Adulto sano` (`adulto_sano`), `Control lipídico` (`control_lipidico`) y `Sin colesterol / Estricto` (`estricto_cero`) invocan `calcularLimitesPreset()` usando `energiaReferenciaPreset()` (meta de `Energía` en `vdrDraft` o `2000` kcal como respaldo) para ajustar en bloque **12 nutrientes** (los 10 marcados con `esLimite: true` más `Grasas monoinsaturadas` y `Grasas poliinsaturadas totales`).
- **Tolerancia cero (`Lím. 0`):** Fijar `0` en nutrientes límite (`Colesterol`, `Grasas trans`, `Alcohol`) muestra el indicador explícito `Lím. 0` en lugar de tratarlo como meta vacía, manteniendo el control activo al evaluar comidas.
- **Restauración a valores por defecto en `SettingsModal`:** La acción **Restaurar metas VDR% por defecto** dentro de [`SettingsModal`](../../src/app/components/settings-modal/settings-modal.ts) (`#settings`) solicita confirmación mediante `UiOverlay.mostrarConfirmacion` antes de ejecutar `store.restaurarMetas()` y restablecer `VDR_BASE` (`{}`) y `DISTRIBUCION_VDR_BASE` en el perfil activo.

## Distribución por comidas (`DistributionPanel` / `#panel2`)

[`DistributionPanel`](../../src/app/components/distribution-panel/distribution-panel.ts) monta `#tabla-distribucion-vdr` con `@if (ui.activePanel() === 'panel2')` y edita los pesos relativos de `Desayuno`, `Almuerzo`, `Merienda` y `Cena` (que parten en `DISTRIBUCION_VDR_BASE` con reparto equitativo de **25 %** cada uno):

- Propaga cambios en vivo al resumen lateral mediante `store.setDistribucionTemp(comida, num)` al escribir o pulsar **Restablecer 25% en cada comida** (`restablecerEquitativo()`), y descarta cualquier cambio sin guardar al cerrar (`cerrar()` → `store.descartarDistribucionTemp()`).
- Valida en tiempo real que las cuatro comidas sumen **100 %** antes de guardar (`guardar()`).
- Si la suma difiere de 100 %, `guardar()` bloquea el guardado abriendo el aviso `Total incompleto` (`UiOverlay.mostrarAviso`).
- Cada modificación aprobada confirma mediante `AlertModal`, limpia `distribucionTemp` y actualiza la fracción objetivo utilizada por `MealSection`, `MealPage` y `NutrientTable`.

## Enlaces relacionados

- Revisa las fórmulas de cada perfil en [Modelo de 70 nutrientes](../concepts/nutrients-and-composition-model.md).
- Consulta por qué `#panel` y `#panel2` permanecen siempre en el DOM en [Visión general de la arquitectura](../architecture/overview.md).
