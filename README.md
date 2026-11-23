# Calculadora Nutricional

Aplicación web modular (**MVP**) enfocada en el registro diario de comidas y el análisis detallado de **nutrientes esenciales y condicionalmente esenciales**, porcentajes de Valor Diario de Referencia (**VDR%**) y distribución energética por comida.

---

## Funcionalidades principales

- **Registro por comidas:** Organización en **Desayuno**, **Almuerzo**, **Merienda** y **Cena**, más una vista de **Resumen total** diario.
- **Buscador y categorías de alimentos:** Filtrado por categoría (*Frutas*, *Verduras*, *Cereales*, *Lácteos*, *Carnes* y *Huevos*) e ingreso de peso en gramos.
- **Editor manual de nutrientes:** Carga directa por nutriente con conversión de unidades en tiempo real.
- **Tabla nutricional interactiva:** Visualización por categorías y subcategorías, código de colores según cumplimiento de VDR% y descripción desplegable al tocar cada nutriente.
- **Gráficos nutricionales:** Gráfico de dona interactivo por comida y para el total del día.
- **Metas personalizables:** Configuración de valores **VDR%** por nutriente y **distribución porcentual** entre comidas, con persistencia local en el navegador (`localStorage`).
- **Compartir resultados:** Copiado formateado al portapapeles de los resultados por comida o totales.
- **Interfaz adaptable:** Soporte automático de tema claro/oscuro, navegación móvil con paneles laterales deslizables y diseño enfocado en usabilidad.

---

## Cobertura nutricional del MVP

La calculadora está curada para enfocarse en los nutrientes **esenciales** y **condicionalmente esenciales** según el consenso científico actual (EFSA, NASEM y OMS/FAO/UNU):

- **Hidratación y energía:** Agua y energía (`kcal`).
- **Macronutrientes y fibra:** Proteínas, carbohidratos, grasas totales, fibra insoluble y fibra soluble.
- **Aminoácidos (17):**
  - *9 esenciales:* histidina, isoleucina, leucina, lisina, metionina, fenilalanina, treonina, triptófano y valina.
  - *8 condicionalmente esenciales:* cisteína, tirosina, arginina, glutamina, prolina, glicina, taurina y serina.
- **Ácidos grasos (5):**
  - *Esenciales:* Omega-3 (ALA) y Omega-6 (LA).
  - *Condicionalmente esenciales:* ARA, EPA y DHA.
- **Vitaminas y afines (14):**
  - *Liposolubles:* vitaminas A, D, E y K.
  - *Hidrosolubles y afines:* vitamina C, complejo B (B1, B2, B3, B5, B6, B7, B9, B12) y colina.
- **Otros nutrientes condicionalmente esenciales (2):** L-carnitina y mioinositol.
- **Minerales esenciales (13):**
  - *6 macrominerales:* calcio, fósforo, magnesio, sodio, potasio y cloro.
  - *7 oligoelementos:* hierro, zinc, cobre, manganeso, selenio, yodo y molibdeno.

---

## Stack tecnológico

- **Framework:** Angular 21 (componentes *standalone* y *Signals*) + TypeScript
- **Estilos:** Tailwind CSS v4 + CSS variables (modo claro/oscuro)
- **Visualización:** Chart.js
- **Interacción y animaciones:** SortableJS y Motion

---

## Ejecución en local

Requisitos: **Node.js 22+** y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo (puerto 3000)
npm run dev
```

Otros comandos disponibles:

```bash
npm run build   # Compilar versión de producción
npm run lint    # Verificar reglas de ESLint / Angular
npm test        # Ejecutar pruebas unitarias
```

---

## Autoría

Proyecto ideado, desarrollado y mantenido por **Agustín** (`@calculadoranutricional`).
