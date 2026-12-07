# Wiki de Nutrición (NutriWiki): Diseño Curricular, Referencia Clínica y Trazabilidad Oficial

Este plan define la incorporación de una **Wiki de Nutrición (`NutriWiki`)** independiente de la wiki técnica del código fuente, concebida como currículum progresivo para estudiantes y guía de referencia rápida para profesionales y clínica, conectada bidireccionalmente con la calculadora nutricional y validada contra un registro estricto de fuentes oficiales verificables.

---

### Decisiones Confirmadas y Criterios Críticos

> [!IMPORTANT]
> Todas las decisiones de alcance y criterio clínico para la Fase 1 quedan integradas según tus confirmaciones:

- **1. Separación total de bases de conocimiento**: La **Wiki de Nutrición** vivirá como una base editorial, curricular y de validación completamente separada del mapa técnico del código fuente, reutilizando el motor visual de grafo interactivo y lector seguro para ofrecer una experiencia unificada sin mezclar arquitectura de software con ciencia nutricional.
- **2. Acceso directo en el menú lateral izquierdo**: Se agregará el botón **Wiki de Nutrición** justo debajo de **Mapa OpenWiki** dentro de la sección **Documentación** de la barra lateral izquierda, y enlaces contextuales desde los nutrientes de la calculadora hacia su ficha correspondiente.
- **3. Niveles explícitos en cada ficha y doble modo de lectura**: Todas las fichas mostrarán explícitamente su nivel (`Estudiante`, `Básico`, `Intermedio`, `Profesional`, `Clínico`), objetivos de aprendizaje, navegación secuencial (`Anterior / Siguiente` del currículum) y un bloque inicial de **Resumen clínico rápido** orientado a consulta profesional.
- **4. Colesterol excluido del modelo numérico actual**: El **Colesterol dietético** continúa fuera de los 51 nutrientes editables de la calculadora en esta etapa; su evolución histórica (abandono del tope fijo de `300 mg/día` en favor de priorizar la reducción de grasas saturadas y trans según NASEM, Guías Alimentarias DGA y AHA) se documenta en profundidad en su propia ficha de metodología.
- **5. VDR automático en población sana + guía clínica de ajuste**: La carga automática de valores diarios en **Personalizar VDR%** se mantiene estrictamente en tablas oficiales para población sana por grupo etario, sexo biológico y nivel de actividad física; los ajustes terapéuticos, metas diferenciadas e interacciones fármaco-nutriente para **Prediabetes, Diabetes Tipo 1 y 2, Hipotiroidismo, Hipertiroidismo, VIH/SIDA, Hipertensión/Dislipidemias y Enfermedad Renal Crónica** se explican con fuentes oficiales en NutriWiki para guiar la personalización manual.

---

### 1. Visión General y Concepto Central

- **Qué resuelve**: Transforma la calculadora nutricional de una herramienta de registro cuantitativo en un entorno educativo y clínico completo, donde cada valor de referencia, nutriente, mecanismo fisiológico o escenario patológico cuenta con explicación estructurada por nivel de profundidad y respaldo institucional verificable.
- **Audiencias principales**:
  - **Estudiantes (`Estudiante · Básico · Intermedio`)**: Recorren una ruta curricular ordenada desde los fundamentos de las tablas DRI/OMS/EFSA y bioenergética hasta sistemas anatómicos y fisiopatología, con objetivos claros y progresión paso a paso.
  - **Profesionales y ámbito clínico (`Profesional · Clínico`)**: Filtran directamente por nivel clínico o saltan desde cualquier nutriente de la calculadora para consultar rangos tabulares, límites tolerables (UL), interacciones con fármacos y criterios de ajuste manual en segundos.
- **Valor diferencial**: Evita wikis estáticas o sin rigor bibliográfico mediante un **registro cerrado de dominios oficiales** (organismos mundiales, agencias regulatorias nacionales, universidades y sociedades clínicas) auditado automáticamente antes de generar el grafo navegable.

---

### 2. Experiencia de Usuario y Diseño Visual

#### Flujos Principales de Uso

1. **Entrada curricular desde la barra lateral**: El usuario abre el menú lateral izquierdo, pulsa **Wiki de Nutrición** debajo de **Mapa OpenWiki** y accede al espacio completo de lectura y grafo posicionado en la **Guía Curricular Maestra**.
2. **Ruta guiada vs. exploración libre**:
   - En el panel izquierdo del visor, un **filtro interactivo de nivel** (`Todos`, `Estudiante / Básico`, `Intermedio`, `Profesional`, `Clínico`) convive con el carrusel horizontal de los **7 dominios temáticos** y el buscador por título, nutriente, patología o etiqueta.
   - Al pie de cada ficha, la barra de navegación **Anterior / Siguiente** permite avanzar en el orden del programa formativo sin perder el contexto en el grafo.
3. **Salto contextual desde la calculadora**:
   - Al desplegar la descripción de un nutriente en las tablas de comidas o resumen total (o desde su fila en **Personalizar VDR%**), un enlace discreto (**Abrir ficha en Wiki**) abre la Wiki de Nutrición directamente en la ficha científica de ese compuesto.
   - Dentro de las fichas clínicas (por ejemplo, Diabetes, Hipotiroidismo o Enfermedad Renal Crónica), una tabla de equivalencia señala qué metas conviene ajustar manualmente en **Personalizar VDR%**.

#### Identidad Visual y Sistema de Diseño

- **Dirección estética**: Editorial científica y clínica de alta precisión, completamente integrada con la jerarquía plana de bordes finos (`1px`) y superficies escalonadas de la calculadora, sin sombras ambientales en tarjetas estáticas ni ruido decorativo.
- **Presupuesto cromático (60–30–10) y adaptación Claro / Oscuro**:
  - **60% lienzo de lectura y escenario del grafo**: Fondo neutro limpio en modo claro y grafito profundo en modo oscuro (`--bg`), maximizando la legibilidad sostenida de textos médicos.
  - **30% paneles estructurales y tablas**: Superficies `--surface` y `--card-bg` con separadores finos `--border` y encabezados tabulares `--th-bg`.
  - **10% acentos semánticos por dominio del conocimiento**: Mapeo directo sobre el espectro cromático de la aplicación (cobalto `--blue` para Fundamentos y Tablas VDR; esmeralda `--green` para Micronutrientes y Ciclos de Vida; ámbar `--yellow` para Bioenergética y Macronutrientes; naranja operativo para Bioactivos y No Esenciales; violeta para Sistemas Anatómicos; y carmesí `--red` para Patologías y Alertas Clínicas).
- **Tipografía y jerarquía de datos**:
  - **Interfaz y lectura**: Familia geométrica legible del sistema (`"Google Sans Flex"`) con escalado diferenciado para encabezados (`H1`, `H2`, `H3`) y prosa cómoda (`user-select: text` en el lector).
  - **Notación científica y cifras**: Todos los valores DRI, EAR, RDA, AI, UL, CDRR, dosis e intervalos usan cifras tabulares (`tabular-nums`) y fuente monoespaciada en fórmulas y códigos de referencia para evitar saltos visuales en tablas comparativas.
- **Componentes, metadata sin cápsulas y estados explícitos**:
  - **Metadatos limpios sin píldoras estáticas**: El nivel curricular, la audiencia, el dominio, el tiempo estimado y la cantidad de referencias oficiales de cada ficha se presentan en tipografía inline sobria separada por puntos medios (`·`), reservando bordes tipo botón únicamente para filtros interactivos reales.
  - **Resumen clínico rápido**: Bloque superior compacto con borde perimetral fino de `1px` (sin barras laterales gruesas), que agrupa en cuatro líneas clave los rangos poblacionales sanos, límites máximos de seguridad, señales de alerta e interacciones críticas.
  - **Tablas responsivas y alertas duales**: Las tablas comparativas de VDR y guías clínicas adoptan tarjetas apiladas automáticas en pantallas estrechas; toda advertencia clínica combina ícono explícito de Material Symbols más etiqueta textual (nunca solo color).
- **Interacción y accesibilidad**:
  - Transiciones suaves de grafo y pestañas móviles (`Grafo | Documento | Páginas`) que respetan estrictamente `prefers-reduced-motion` y áreas táctiles mínimas de `44×44 px` en pantallas táctiles.

---

### 3. Decisiones Clave y Compromisos de Diseño

- **Motor compartido de grafo y lector vs. duplicación de interfaz**:
  - *Enfoque elegido*: Generalizar el visor interactivo existente para recibir una configuración de base de conocimiento (`Mapa de Código` o `Wiki de Nutrición`) con sus propios dominios, colores, leyenda, nodo inicial y fuente de grafo compilada.
  - *Por qué*: Aprovecha toda la física de nodos, búsqueda, zoom, pantalla completa, diagramas Mermaid y sanitización estricta de Markdown/enlaces ya probada en navegador, reduciendo superficie de error y manteniendo coherencia visual absoluta.
  - *Alternativa descartada*: Construir un segundo modal duplicado con código casi idéntico, lo que duplicaría mantenimiento y pruebas.

- **Compilación y auditoría aislada de NutriWiki vs. mezclar con el verificador de código**:
  - *Enfoque elegido*: Mantener el verificador estricto de arquitectura de código enfocado en la lógica de la aplicación y crear un compilador/auditor independiente específico para la Wiki de Nutrición (excluir la nueva base documental del chequeo de cobertura de código).
  - *Por qué*: El auditor de código exige que cada documento responda por archivos de código fuente; las fichas nutricionales responden por **evidencia científica y fuentes oficiales**, no por componentes de software.

- **Lista blanca cerrada de fuentes oficiales para enlaces externos**:
  - *Enfoque elegido*: Permitir en los enlaces externos verificables únicamente URLs HTTPS pertenecientes a un catálogo curado de instituciones acreditadas:
    - **Organismos mundiales e internacionales**: OMS (WHO), FAO, Codex Alimentarius, WCRF/AICR.
    - **Agencias nacionales y regulatorias**: NASEM, NIH Office of Dietary Supplements (ODS), USDA FoodData Central, EFSA, NHS/SACN (Reino Unido), AESAN (España).
    - **Universidades y centros académicos**: Harvard T.H. Chan School of Public Health (*The Nutrition Source*), Linus Pauling Institute (Oregon State University).
    - **Sociedades médicas y clínicas**: American Diabetes Association (ADA), American Heart Association (AHA), ESPEN, KDIGO y American Thyroid Association (ATA).
  - *Por qué*: Garantiza consistencia científica, evita blogs comerciales o citas no verificables y permite validar automáticamente cada enlace en cada cambio.

- **Alcance progresivo de contenidos (Fase 1 sólida y extensible)**:
  - *Enfoque elegido*: Entregar en la Fase 1 la infraestructura completa más un núcleo editorial de alta calidad (~36 a 42 fichas maestras) que cubra las tablas oficiales, la arquitectura del currículum, los grupos de nutrientes clave, sistemas anatómicos esenciales, ciclos de vida, la ficha aclaratoria sobre el colesterol y todas las patologías solicitadas.
  - *Por qué*: Prioriza profundidad, exactitud de cifras contra fuentes primarias y enlaces sin nodos huérfanos por encima de generar decenas de resúmenes superficiales; el esquema deja todo listo para ampliar nutrientes individuales o nuevas patologías en fases posteriores.

---

### 4. Arquitectura Técnica y Estrategia de Datos

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                  Entrada desde la Calculadora Nutricional                    │
│  · Barra lateral izquierda: Botón "Wiki de Nutrición" bajo "Mapa OpenWiki"   │
│  · Tablas de nutrientes y Personalizar VDR%: Salto directo a ficha puntual   │
└───────────────────────────────────────┬──────────────────────────────────────┘
                                        ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│            Controlador de Capas y Estado de Wiki Activa (UiOverlay)          │
│  · Modo activo independiente: [Wiki de Código] vs [Wiki de Nutrición]        │
│  · Nodo destino pendiente (ej. salto directo a Sodio, B12, DM2, Colesterol)  │
└───────────────────────────────────────┬──────────────────────────────────────┘
                                        ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│               Visor Interactivo Unificado (Grafo + Lector Seguro)            │
│  · Filtros duales: Carrusel de 7 dominios + Selector de nivel curricular     │
│  · Grafo SVG con sectores temáticos y navegación Anterior / Siguiente        │
│  · Lector Markdown AST: Cabecera por nivel, Resumen clínico rápido y tablas  │
└───────────────────────────────────────┬──────────────────────────────────────┘
                                        ▲
┌───────────────────────────────────────┴──────────────────────────────────────┐
│            Base Editorial NutriWiki + Registro de Fuentes Oficiales          │
│                                                                              │
│  7 Dominios Curriculares:                                                    │
│  [1] Fundamentos VDR y Metodología (incl. ficha Colesterol dietético)        │
│  [2] Bioenergética y Macronutrientes   [3] Micronutrientes y Tablas Oficiales│
│  [4] Condicionalmente Esenciales, No Esenciales y Bioactivos                 │
│  [5] Sistemas Anatómicos y Metabolismo [6] Ciclos de Vida (Población Sana)   │
│  [7] Patologías y Ajustes Clínicos: Prediabetes · DM1 · DM2 · Hipotiroidismo │
│      · Hipertiroidismo · VIH/SIDA · HTA/Dislipidemias · ERC · Interacciones  │
└───────────────────────────────────────▲──────────────────────────────────────┘
                                        │
┌───────────────────────────────────────┴──────────────────────────────────────┐
│              Compilador y Auditor Estricto de NutriWiki (Offline)            │
│  1. Valida metadatos curriculares obligatorios (nivel, orden, objetivos)     │
│  2. Verifica enlaces internos sin nodos rotos ni huérfanos                   │
│  3. Audita 100% de citas externas contra lista blanca HTTPS institucional    │
│  4. Genera el artefacto JSON ligero de grafo consumido 100% offline          │
└──────────────────────────────────────────────────────────────────────────────┘
```

#### Modelo de Datos de Cada Ficha Nutricional

Cada ficha editorial combina narrativa estructurada en Markdown seguro con una cabecera tipada que alimenta tanto el grafo como el lector:

- **Identidad y taxonomía**: identificador único, título, dominio temático (uno de los 7 dominios) y tipo de nodo (`Currículum`, `Tabla Oficial`, `Nutriente`, `Bioactivo`, `Sistema`, `Ciclo de Vida`, `Patología`).
- **Metadatos curriculares explícitos**: lista de niveles aplicables (`Estudiante`, `Básico`, `Intermedio`, `Profesional`, `Clínico`), orden secuencial en la ruta de aprendizaje, prerequisitos recomendados y tiempo estimado de lectura.
- **Resumen clínico rápido**: síntesis estructurada opcional enfocada en profesionales (criterio poblacional sano vs. escenario de riesgo, rango o UL vigente, interacción fármaco-nutriente y parámetro sugerido para ajustar manualmente en la calculadora).
- **Evidencia institucional trazable**: identificadores normalizados del **Registro de Fuentes Oficiales** (organismo, documento o guía, año y URL verificada bajo HTTPS) junto con las anclas de nutrientes de la calculadora vinculadas a esa ficha.

#### Mapeo Interactivo y Flujos de Estado

- **Apertura y cambio de modo**: Al abrir **Mapa OpenWiki** o **Wiki de Nutrición**, el controlador selecciona la configuración del dataset correspondiente, restablece búsqueda y filtros si cambia de wiki y posiciona el lector y el grafo en el nodo raíz o en el nutriente solicitado desde la calculadora.
- **Filtrado combinado (Dominio × Nivel × Búsqueda)**: La lista lateral de páginas y el foco luminoso del grafo reaccionan de manera reactiva e instantánea cuando el usuario combina un dominio, uno o más niveles de formación y una búsqueda textual (por ejemplo, filtrar `Clínico` + `Patología` o buscar `levotiroxina`).
- **Seguridad e integridad de renderizado**: El parser Markdown basado en AST bloquea esquemas inseguros en enlaces externos, marca cualquier URL no permitida durante compilación y renderiza tablas científicas con atributos de columna para apilamiento accesible en móvil.
- **Compatibilidad total con pruebas y compilación**: El componente del visor conservará los contratos actuales cuando opera en modo wiki de código, mientras que el nuevo módulo editorial contará con su propia verificación estricta, pruebas unitarias puras para el compilador/registro de fuentes y pruebas de interfaz para navegación entre niveles y salto desde la calculadora.
