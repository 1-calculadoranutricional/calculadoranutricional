---
type: "Operations"
title: "Persistencia en localStorage y migración v1 a v2"
description: "Esquema de claves calculadora_nutricional_state_v2, calculadora_nutricional_custom_foods_v1, hidratación defensiva y migración automática desde v1."
language: "es"
tags: ["localstorage", "persistence", "state-migration", "hydration", "custom-foods"]
updated: "2026-12-02"
related: ["../architecture/state-and-reactivity.md", "../integrations/security-and-sanitization.md", "build-lint-and-environment.md"]
sources:
  - id: "openwiki-source-8c13e5d5681431e5b1384498"
    resource: "repo://src/app/services/foods-catalog.ts"
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T01:44:05.206Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T01:44:05.206Z"
---

# Persistencia en `localStorage` y migración v1 a v2

La aplicación funciona completamente sin servidor de base de datos, persistiendo el estado del usuario, sus metas VDR, preferencias de tema y catálogo personalizado en `localStorage` bajo un esquema de usuario único (`v2`) con migración automática y transparente desde la versión multiusuario heredada (`v1`).

## Claves de almacenamiento persistente

| Clave `localStorage` | Propietario | Contenido persistido |
| --- | --- | --- |
| `calculadora_nutricional_state_v2` | `NutritionStore` | Comidas (`alimentosComidas`), `vdr`, `distribucion` y `unidades` activas |
| `calculadora_nutricional_state_v1` | `NutritionStore` (solo lectura migratoria) | Esquema heredado con `usuariosMap` y `usuarioActivo` |
| `calculadora_nutricional_custom_foods_v1` | `FoodsCatalog` | Arreglo JSON de alimentos creados por el usuario |
| Preferencia de tema | `UiOverlay` | Modo `'auto' \| 'light' \| 'dark'` restaurado al arrancar |

## Flujo de hidratación y migración `v1 → v2`

```mermaid
flowchart TB
  Start["Inicio de NutritionStore"] --> CheckV2{"Existe clave v2?"}
  CheckV2 -- Si --> ParseV2["Hidratar desde v2 con guardas"]
  CheckV2 -- No --> CheckV1{"Existe clave v1?"}
  CheckV1 -- Si --> PickActive["Extraer usuarioActivo de usuariosMap"]
  PickActive --> Migrate["Normalizar registros a esquema v2"]
  Migrate --> SaveV2["Guardar en v2 y eliminar v1"]
  CheckV1 -- No --> Defaults["Cargar VDR_BASE y DISTRIBUCION_VDR_BASE"]
```

Durante la carga inicial en navegador (`isPlatformBrowser`), [`NutritionStore`](../../src/app/services/nutrition-store.ts) aplica hidratación estricta:

1. Si existe `calculadora_nutricional_state_v2`, valida la estructura JSON con `Object.hasOwn`, rechazando objetos planos manipulados y valores no numéricos/infinitos o negativos.
2. Si `v2` no existe pero sí `calculadora_nutricional_state_v1`, localiza `usuarioActivo` (o la primera entrada válida disponible) dentro de `usuariosMap`, migra sus comidas, metas, distribución y unidades al formato `v2`, guarda el resultado y limpia la clave legada `v1`.
3. Ante JSON corrupto o fallo de cuota en `localStorage`, captura la excepción sin interrumpir el arranque y conserva el estado funcional en memoria.

## Límites de saneamiento en persistencia

- Los pesos por alimento se acotan hasta `1_000_000` g (1 tonelada) y los valores nutricionales diarios/por ítem están acotados para evitar desbordamientos numéricos al sumar o formatear.
- Las claves de nutrientes desconocidas o de prototipo (`__proto__`, `constructor`, `prototype`) son descartadas durante la hidratación tanto en `NutritionStore` como en `FoodsCatalog`.

## Enlaces relacionados

- Revisa las reglas de seguridad de deserialización en [Seguridad y sanitización](../integrations/security-and-sanitization.md).
- Consulta cómo se disparan efectos de guardado en [Estado y reactividad](../architecture/state-and-reactivity.md).
