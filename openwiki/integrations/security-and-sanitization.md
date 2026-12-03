---
type: "Integration"
title: "Seguridad cliente, sanitización DOM y prevención de prototipos"
description: "Defensas XSS sin innerHTML, bloqueo de esquemas peligrosos, validación de claves Object.hasOwn y límites numéricos en Calculadora Nutricional."
language: "es"
tags: ["security", "xss-prevention", "prototype-pollution", "input-bounds", "sanitization"]
updated: "2026-12-02"
related: ["../operations/storage-persistence-and-migrations.md", "../concepts/food-catalog-and-custom-foods.md", "agent-skills-and-tooling.md"]
sources:
  - id: "openwiki-source-8037e2358a2c4f9b2c722a11"
    resource: "repo://AGENTS.md"
  - id: "openwiki-source-753a9033cc8a2230e703a4b8"
    resource: "repo://src/app/data/foods.data.ts"
  - id: "openwiki-source-92eebe4c3495870e38d3f242"
    resource: "repo://src/app/services/nutrition-store.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T01:44:05.206Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T01:44:05.206Z"
---

# Seguridad cliente, sanitización DOM y prevención de prototipos

Aunque la calculadora opera enteramente en el navegador sin exponer secretos de servidor ni base de datos remota, maneja entrada libre del usuario, persistencia en `localStorage`, JSON estático y renderizado Markdown en el visualizador OpenWiki, aplicando defensa en profundidad por capas.

## Eliminación de sinks DOM peligrosos (`innerHTML` prohibido)

- Ningún componente de la aplicación utiliza `innerHTML`, `outerHTML`, `[innerHTML]` ni `bypassSecurityTrust*`; todo marcado se proyecta mediante interpolación declarativa de Angular (`@if`, `@for`, enlaces de atributos y bindings seguros).
- Para cualquier formato visual complejo (incluyendo el futuro lector Markdown de OpenWiki y las tablas de nutrientes), se utilizan estructuras tipadas AST/arrays de componentes en lugar de cadenas HTML concatenadas.

## Prevención de contaminación de prototipos y JSON malicioso

Toda hidratación de estructuras clave-valor en [`NutritionStore`](../../src/app/services/nutrition-store.ts) y [`foods.data.ts`](../../src/app/data/foods.data.ts) implementa tres barreras consistentes:

1. **Lista explícita de bloqueo (`FORBIDDEN_KEYS`):** Rechaza sistemáticamente las claves `__proto__`, `constructor` y `prototype` antes de asignar propiedades en diccionarios nutricionales o composiciones de alimentos.
2. **Verificación de propiedad propia (`Object.hasOwn`):** Evita iterar o copiar propiedades heredadas de `Object.prototype` al normalizar nutrientes o migrar desde `calculadora_nutricional_state_v1`.
3. **Validación de tipo y rango numérico:** Descarta valores `NaN`, `Infinity`, negativos o cadenas inesperadas al restaurar `alimentosComidas`, `vdr`, `distribucion`, `unidades` y `alimentosPersonalizados`.

## Reglas de seguridad en entorno y pruebas

- **Límites anti-desbordamiento:** Topes de 1 tonelada (`1_000_000` g) por alimento, límites diarios en agregación y validación de porción positiva (`> 0`) en alimentos personalizados evitan valores astronómicos o divisiones entre cero.
- **Sin diálogos nativos bloqueantes:** Queda prohibido el uso de `window.alert`, `window.confirm` o `window.open` (reemplazados por `AlertModal` y `Toast` dentro del flujo accesible `UiOverlay`), garantizando compatibilidad en iFrames embebidos.

## Enlaces relacionados

- Consulta el flujo de migración de `localStorage` en [Persistencia y migraciones](../operations/storage-persistence-and-migrations.md).
- Revisa el catálogo de skills de auditoría en [Skills de agentes y herramientas](agent-skills-and-tooling.md).
