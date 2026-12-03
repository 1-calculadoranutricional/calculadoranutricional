---
name: openwiki-sync
description: >-
  Mantiene sincronizada y verificada criptográficamente la base de conocimiento
  OpenWiki (`openwiki/`), sus evidencias `.claims/`, los manifiestos OKF v0.2
  y el grafo compilado `public/assets/data/openwiki-graph.json` para Calculadora
  Nutricional dentro de Google AI Studio sin depender de la CLI externa de OpenWiki.
---

# OpenWiki Sync — Calculadora Nutricional (Google AI Studio)

Usa esta skill después de cambios significativos en la arquitectura, servicios, cálculos nutricionales, catálogo de alimentos, componentes UI, seguridad, persistencia o pruebas unitarias, o cuando el usuario solicite actualizar `openwiki/` y su grafo visualizador.

> **Alcance de entorno:** En Google AI Studio **no** se ejecuta la CLI externa `openwiki`. Toda la verificación de enlaces, diagramas Mermaid, índices deterministas, hashes `repo-lines-v1`, proyección de frontmatter OKF v0.2 y exportación de `public/assets/data/openwiki-graph.json` se ejecuta de forma autónoma y reproducible con el script local `scripts/sync-and-verify-openwiki.mjs`.

## Convenciones del Wiki en Calculadora Nutricional

- **Idioma y etiquetas:** Redacta toda la prosa, títulos y `description` en **español técnico claro** (`language: "es"`). Usa etiquetas (`tags`) estables en **inglés minúscula kebab-case** (por ejemplo: `angular-signals`, `nutrition-engine`, `vdr-presets`, `unit-tests`).
- **Taxonomía fija de 6 dominios** (además de `openwiki/INSTRUCTIONS.md` y `openwiki/quickstart.md`):
  1. `openwiki/architecture/` — Visión general, árbol de componentes, estado reactivo con Signals y flujo de datos.
  2. `openwiki/concepts/` — Modelo de 70 nutrientes (`solidos_totales` derivado), catálogo + validación bioquímica de alimentos, conversiones/pH/VDR y tematización + Chart.js.
  3. `openwiki/workflows/` — Registro de comidas + editor manual, resumen total + compartido, panel VDR/distribución y drawers móviles/overlays.
  4. `openwiki/operations/` — Build/lint/entorno y persistencia `localStorage` + migración `v1 -> v2`.
  5. `openwiki/integrations/` — Seguridad cliente (OWASP DOM, anti-prototipos), visualizador OpenWiki y ecosistema de skills/agentes.
  6. `openwiki/testing/` — Pruebas unitarias Vitest (`app.spec.ts`, `nutrients.data.spec.ts`, `foods-catalog.spec.ts`) y contratos DOM críticos.
- **Formato OKF v0.2:**
  - Solo `openwiki/index.md` lleva `okf_version: "0.2"`. Los índices de subdirectorio **no** la llevan.
  - Los `index.md` son 100% deterministas (secciones `## Archivos` y `## Directorios`); nunca los edites manualmente fuera del script.
  - Cada página conceptual declara `type`, `title`, `description`, `language: "es"`, `tags`, `updated` y `related`.
  - **Nunca** escribas a mano `sources:`, `generated:` ni `verified:` como fuente de verdad: el script los proyecta desde `openwiki/.claims/<dominio>/<pagina>.json` y desde los hashes de cuerpo reales.
- **Enlaces y diagramas seguros:**
  - Usa exclusivamente enlaces Markdown relativos verificables (`../concepts/archivo.md#ancla`). Prohibido usar rutas absolutas desde raíz (`/openwiki/...`).
  - En diagramas `mermaid` (`flowchart`/`graph`), **nunca** uses `end` como ID de nodo ni `;`, `<`, `>` sin escapar dentro de etiquetas `[...]` / `(...)` / `{...}`.

---

## Flujo de Ejecución Paso a Paso

### Fase 1: Diagnóstico incremental (`--diff`)

Antes de leer o editar todo el repositorio, ejecuta el analizador de deriva:

```bash
node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --diff
```

Este comando reporta:
1. Si cambió el `sourceFingerprint` global respecto a `openwiki/.page-manifest.json`.
2. Qué páginas presentan `bodyHash` modificado o no coinciden con su `.claims/*.json`.
3. Qué citas `repo://<archivo>#L<inicio>-L<fin>` quedaron desplazadas (relocalizables automáticamente) o rotas (requieren revisión semántica).
4. Qué archivos fuente fuera de `.openwikiignore` no están cubiertos o sufrieron cambios.

Si estás en un entorno con historial Git disponible, puedes complementar con `git status -s` o `git diff --name-only`.

### Fase 2: Inspección y edición quirúrgica de páginas y `.claims/`

Para cada página afectada por los cambios detectados en Fase 1:

1. **Lee los archivos fuente reales** con `view_file` para verificar comportamiento exacto, nombres de símbolos, fórmulas, claves de almacenamiento y rangos de líneas reales.
2. **Actualiza solo las páginas `.md` impactadas** (sin reescribir páginas intactas para no invalidar sus marcas `generated.at` innecesariamente):
   - Conserva el tono técnico riguroso basado en hechos verificables del código.
   - Si creas una página nueva, actualiza también `openwiki/INSTRUCTIONS.md` si afecta el mapa de dominios y añade enlaces bidireccionales `related:` / cuerpo donde corresponda.
3. **Actualiza el sidecar `openwiki/.claims/<dominio>/<pagina>.json`**:
   - Estructura esperada:
     ```json
     {
       "schemaVersion": 1,
       "pageVersion": "sha256:...",
       "claims": [
         {
           "id": "claim-slug-estable",
           "statement": "Proposición técnica atómica verificable en el código.",
           "evidence": [
             {
               "resource": "repo://src/ruta/archivo.ts#L10-L45",
               "version": "pending"
             }
           ]
         }
       ],
       "verification": {
         "by": "openwiki/ai-studio-sync",
         "at": "2026-12-02T00:00:00.000Z"
       }
     }
     ```
   - Cada afirmación factual clave de la página debe tener al menos una evidencia `repo://...` válida. Usa `#L<inicio>-L<fin>` para bloques concretos o archivo completo (`repo://src/...`) cuando aplique a un JSON/configuración entera.
   - Mantén los `id` de `claim` estables al confirmar o refinar afirmaciones existentes; retira solo los que ya no apliquen al código actual.

### Fase 3: Sincronización determinista y compilación del grafo (`--write`)

Ejecuta la escritura determinista:

```bash
node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --write
```

El script realizará en orden estricto:
1. Validación de diagramas Mermaid y enlaces relativos + anclas Unicode estilo GitHub.
2. Resolución y relocalización criptográfica (`repo-lines-v1:sha256:<digest>:<base64url>` con contexto exterior de 3 líneas, o `repo-file-v1:sha256:<digest>`) para todas las evidencias de `.claims/`.
3. Proyección de `sources:`, `verified:` y `generated:` (preservando `generated.at` en páginas sin cambios de cuerpo) en el frontmatter de cada página `.md`.
4. Cálculo del SHA-256 final (`pageVersion`) de cada archivo `.md` ya proyectado y guardado sincronizado en su sidecar `.claims/*.json`.
5. Regeneración determinista de todos los `index.md` (con encabezados `Archivos` y `Directorios`, y `okf_version: "0.2"` únicamente en `openwiki/index.md`).
6. Actualización de `openwiki/.page-manifest.json` y `openwiki/.last-update.json` (`status: "complete"`, omitiendo `gitHead` si el workspace no tiene `.git`).
7. Compilación limpia de `public/assets/data/openwiki-graph.json` para el visualizador integrado en el panel lateral izquierdo (`OpenwikiModal`).

### Fase 4: Compuerta de verificación obligatoria (`--check`)

Antes de dar por cerrada la tarea, verifica integridad total de solo lectura y salud de la app:

```bash
node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --check
```

Luego valida la aplicación Angular:
- Co-ejecuta `compile_applet` y `lint_applet` (o `npm run build && npm run lint`).
- Ejecuta `npm test -- --watch=false` para confirmar cero regresiones.

## Reglas de Integridad

- **Nunca** inventes hashes `pageVersion`, tokens `repo-lines-v1` ni un `gitHead` falso: deja que `sync-and-verify-openwiki.mjs --write` los calcule siempre sobre los archivos reales en disco.
- **Nunca** elimines un archivo `.md` sin eliminar su `.claims/*.json` huérfano ni corregir todos los enlaces entrantes.
- Si `--write` o `--check` falla por un claim roto, enlace inválido o diagrama Mermaid inseguro, corrige el defecto en la página o en `.claims/` y vuelve a ejecutar `--write` y `--check` hasta obtener código de salida `0`.
