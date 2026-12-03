---
type: "Operations"
title: "Compilación, linting y restricciones de entorno"
description: "Configuración de Angular CLI (@angular/build), presupuestos CSS, puerto 3000, variables de entorno y exclusiones .openwikiignore."
language: "es"
tags: ["build", "angular-cli", "eslint", "budgets", "environment"]
updated: "2026-12-02"
related: ["../quickstart.md", "storage-persistence-and-migrations.md", "../integrations/agent-skills-and-tooling.md"]
sources:
  - id: "openwiki-source-e119253b3c3737247dc63f2a"
    resource: "repo://.openwikiignore"
  - id: "openwiki-source-73378d4ee3f791429188ddb5"
    resource: "repo://angular.json"
  - id: "openwiki-source-001a022da8cc098df7fd3649"
    resource: "repo://metadata.json"
  - id: "openwiki-source-5b54a58d1b51cd490b0e7162"
    resource: "repo://package.json"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T01:44:05.206Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T01:44:05.206Z"
---

# Compilación, linting y restricciones de entorno

La aplicación utiliza el toolchain oficial de **Angular CLI 21** (`@angular/build:application`), **Tailwind CSS v4** (vía `.postcssrc.json`) y **`angular-eslint`** sin servidor SSR personalizado requerido para la lógica nutricional del navegador.

## Configuración de build y presupuestos (`angular.json`)

[`angular.json`](../../angular.json) define los siguientes parámetros clave en el objetivo `build`:

- **Builder moderno:** `@angular/build:application` con `browser: "src/main.ts"`, `styles: ["src/styles.css"]` y publicación estática de `public/` (donde residen `assets/data/foods.json` y `assets/data/openwiki-graph.json`).
- **Presupuestos de tamaño en producción:**
  - Bundle `initial`: advertencia en `500 kB`, error en `1 MB`.
  - `anyComponentStyle`: advertencia en `4 kB`, error en `8 kB`. Por esta razón los estilos compartidos y extensos se centralizan en [`src/styles.css`](../../src/styles.css) en lugar de inflar hojas por componente.
- **Servidor de desarrollo:** [`package.json`](../../package.json) fija `npm run dev` sobre `--port=3000 --host=0.0.0.0 --allowed-hosts=true` con soporte condicional `DISABLE_HMR` para entornos iFrame sin HMR activo.

## Linting estático y tipos estrictos

- `npm run lint` invoca `ng lint` respaldado por `eslint` + `typescript-eslint` + `angular-eslint`.
- `npm test -- --watch=false` ejecuta Vitest con entorno `jsdom` sobre todos los archivos `*.spec.ts`.
- El documento [`metadata.json`](../../metadata.json) conserva el nombre oficial `"Calculadora Nutricional"` y la capacidad declarada `"MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"`, sincronizados con `<title>` y metaetiquetas OpenGraph en [`src/index.html`](../../src/index.html).

## Control de alcance en OpenWiki (`.openwikiignore`)

[`.openwikiignore`](../../.openwikiignore) excluye `node_modules/`, `dist/`, `.angular/`, `coverage/`, `openwiki/`, `public/assets/data/openwiki-graph.json`, adjuntos pesados de usuario en `public/assets/aistudio/` y las guías masivas externas en `.agents/skills/modern-web-guidance/guides/` para evitar auto-contaminación del `sourceFingerprint`.

## Enlaces relacionados

- Revisa las instrucciones de despliegue y pruebas en [Guía rápida](../quickstart.md).
- Consulta las suites automatizadas en [Pruebas unitarias y contratos DOM](../testing/unit-testing-and-contracts.md).
