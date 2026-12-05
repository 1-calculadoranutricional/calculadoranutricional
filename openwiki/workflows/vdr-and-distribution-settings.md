---
type: "Workflow"
title: "Configuración VDR, perfiles clínicos y distribución por comidas"
description: "Flujo de edición de metas y límites diarios por perfil en VdrPanel (#panel) y porcentajes por comida en DistributionPanel (#panel2)."
language: "es"
tags: ["vdr-panel", "distribution-panel", "clinical-presets", "editable-input"]
updated: "2026-12-03"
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
  at: "2026-12-05T04:18:55.095Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-05T04:18:55.095Z"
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

- **Borrador aislado con detección de cambios:** Al abrirse `#panel`, `VdrPanel` copia los valores vigentes de `store.vdr()` a un estado local editable mediante `EditableInput` ([`editable-input.ts`](../../src/app/directives/editable-input.ts)), que también gestiona el avance por `Enter`/`NumpadEnter`/`Shift+Enter` (y `beforeinput` `insertLineBreak` en móviles con `scrollIntoView`) dentro del contenedor más cercano de `.editor-manual-root, #custom-food, #sidebar-profile-creator, #editor-usuario, #panel1, #panel, #panel2, #meal-page`.
- **Presets clínicos escalados (`data-preset`):** Los botones `Adulto sano` (`adulto_sano`), `Control lipídico` (`control_lipidico`) y `Sin colesterol / Estricto` (`estricto_cero`) invocan `calcularLimitesPreset()` usando la meta actual de `Energía` para ajustar en bloque **12 nutrientes** (los 10 marcados con `esLimite: true` más `Grasas monoinsaturadas` y `Grasas poliinsaturadas totales`).
- **Tolerancia cero (`Lím. 0`):** Fijar `0` en nutrientes límite (`Colesterol`, `Grasas trans`, `Alcohol`) muestra el indicador explícito `Lím. 0` en lugar de tratarlo como meta vacía, manteniendo el control activo al evaluar comidas.
- **Restauración a valores por defecto en `SettingsModal`:** La acción **Restaurar metas VDR% por defecto** dentro de [`SettingsModal`](../../src/app/components/settings-modal/settings-modal.ts) (`#settings`) solicita confirmación mediante `UiOverlay.mostrarConfirmacion` antes de ejecutar `store.restaurarMetas()` y restablecer `VDR_BASE` (`{}`) y `DISTRIBUCION_VDR_BASE` en el perfil activo.

## Distribución por comidas (`DistributionPanel` / `#panel2`)

[`DistributionPanel`](../../src/app/components/distribution-panel/distribution-panel.ts) edita los pesos relativos de `Desayuno`, `Almuerzo`, `Merienda` y `Cena` (que parten en `DISTRIBUCION_VDR_BASE` con reparto equitativo de **25 %** cada uno):

- Valida en tiempo real que las cuatro comidas sumen **100 %** antes de guardar (`guardar()`).
- Si la suma difiere de 100 %, `guardar()` bloquea el guardado abriendo el aviso `Total incompleto` (`UiOverlay.mostrarAviso`); paralelamente, el botón en línea **Restablecer 25% en cada comida** (`restablecerEquitativo()`) vuelve a fijar `DISTRIBUCION_VDR_BASE`.
- Cada modificación aprobada actualiza de inmediato la fracción objetivo utilizada por `MealSection`, `MealPage` y `NutrientTable`.

## Enlaces relacionados

- Revisa las fórmulas de cada perfil en [Modelo de 70 nutrientes](../concepts/nutrients-and-composition-model.md).
- Consulta por qué `#panel` y `#panel2` permanecen siempre en el DOM en [Visión general de la arquitectura](../architecture/overview.md).
