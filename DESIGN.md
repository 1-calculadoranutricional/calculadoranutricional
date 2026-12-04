---
name: Calculadora Nutricional
description: >-
  Clinical-grade yet approachable dual-scheme nutrition tracking and 70-nutrient
  biochemical analysis design system, anchored by a four-spectrum meal accent
  palette, flat tonal hierarchy, tabular telemetry typography, and GPU-composited
  mobile drawers.
schema: google-stitch-design-md/v1
colors:
  light:
    primary: "#4285f4"
    secondary: "#34a853"
    accentBlue: "#4285f4"
    accentRed: "#ea4335"
    accentYellow: "#fbbc04"
    accentGreen: "#34a853"
    background: "#ffffff"
    surface: "#f5f6f8"
    surfaceAlt: "#eceff3"
    card: "#ffffff"
    menuBackground: "#ffffff"
    menuBorder: "#d9dde2"
    border: "#dadfe6"
    hover: "#f1f3f4"
    title: "#545961"
    appTitle: "#000000"
    text: "#5f6368"
    textSecondary: "#70757d"
    tableHeader: "#e5e9ef"
    tableCategory: "#eef1f5"
    tableSubcategory: "#f6f8fa"
    themeColor: "#ffffff"
    owArchitecture: "#1a73e8"
    owOperations: "#e37400"
    owTesting: "#9334e6"
  dark:
    primary: "#8ab4f8"
    secondary: "#81c995"
    accentBlue: "#8ab4f8"
    accentRed: "#f28b82"
    accentYellow: "#fdd663"
    accentGreen: "#81c995"
    background: "#1f1f1f"
    surface: "#2c2c2c"
    surfaceAlt: "#363636"
    card: "#2c2c2c"
    menuBackground: "#1f1f1f"
    menuBorder: "#383838"
    border: "#474747"
    hover: "#383838"
    title: "#ffffff"
    appTitle: "#ffffff"
    text: "#e0e0e0"
    textSecondary: "#a8a8a8"
    tableHeader: "#3a3a3a"
    tableCategory: "#303030"
    tableSubcategory: "#262626"
    themeColor: "#181a1f"
    owArchitecture: "#669df6"
    owOperations: "#f6a35e"
    owTesting: "#c58af9"
typography:
  fontFamily: '"Google Sans Flex", sans-serif'
  emojiFontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif'
  monoFontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace'
  iconFontFamily: '"Material Symbols Outlined"'
  weights: [400, 500, 600, 700]
  numericStyle: tabular-nums
spacing:
  unit: 4px
  headerHeight: 52px
  containerMaxWidth: 1200px
  detailMaxWidth: 760px
  mainGap: 14px
  compactGap: 10px
  cardPadding: 12px 14px
  pageBottomBuffer: 88px
rounded:
  sm: 6px
  md: 8px
  control: 10px
  card: 12px
  section: 14px
  avatarPreview: 18px
  darkIconButton: 30%
  pill: 999px
elevation:
  staticCardShadow: none
  dockLight: "0 4px 16px rgba(0, 0, 0, 0.1)"
  dockDark: "0 6px 20px rgba(0, 0, 0, 0.36)"
  modalDialog: "0 12px 28px rgba(0, 0, 0, 0.18)"
  toastPopover: "0 8px 24px rgba(0, 0, 0, 0.16)"
  tonePicker: "0 8px 24px rgba(0, 0, 0, 0.2)"
breakpoints:
  xs: 420px
  presets: 520px
  formTwoCol: 560px
  cardsTwoCol: 640px
  desktopRails: 768px
  owSummaryHide: 900px
  compactRailsMax: 999px
  owThreePane: 1100px
zIndex:
  stickyHeader: 100
  suggestionsDropdown: 30
  mainContent: 1200
  emojiRain: 1300
  drawerBackdrop: 1350
  drawerEdgeShadow: 1390
  sidebars: 1400
  fullPageOverlay: 1550
  manualFloatingDock: 1580
  fullscreenPanel: 1600
  customFoodFloatingDock: 1620
  profileTrashBin: 1650
  emojiTonePicker: 1700
  alertDialog: 2000
  toastPopover: 2050
---

# Design System — Calculadora Nutricional

## Overview

**Calculadora Nutricional** is a responsive, dual-scheme web application designed for everyday meal logging and clinical-precision analysis across **70 biochemical nutrients** (69 editable composition values plus auto-computed `Sólidos totales`). Its aesthetic blends crisp, flat tonal cards with high-contrast data tables, chromatic meal coding, and low-friction mobile ergonomics.

### Design Philosophy
- **Flat Tonal Hierarchy over Heavy Shadows:** Cards, inputs, and nutrition tables rely on subtle `1px–2px` borders and surface stepping (`--bg` → `--surface` → `--surface-alt`) rather than drop-shadow clutter. Shadows appear exclusively on transient floating layers (floating action docks, alert dialogs, popovers, tone pickers, and mobile drawer edges).
- **Four-Spectrum Semantic Color System:** Four core chromatic tokens drive every meal card, macronutrient indicator, donut chart segment, VDR% status evaluation, and multi-gradient summary accent without decorative noise.
- **Data Precision First:** All nutritional readouts, progress indicators, percentage badges, and spreadsheet-style cells enforce `font-variant-numeric: tabular-nums` so numbers align cleanly across columns and rapid real-time recalculations.
- **Mobile-First Ergonomics, Desktop Rail Clarity:** On viewports `< 768px`, the workspace collapses into edge-swipeable GPU-composited drawers (`290px` partial / `100dvw` expanded) and coarse-pointer `44px` minimum tap targets; at `>= 768px`, both sidebars lock into symmetrical side rails flanking a centered 2-column dashboard (`max-width: 1200px`).

---

## Colors

The system adapts automatically to OS preference via `<meta name="color-scheme" content="light dark">`, CSS `light-dark(...)`, and a `@media (prefers-color-scheme: dark)` fallback.

### 1. Core Brand & Meal Spectrum

| Token | Descriptive Name | Light Mode | Dark Mode | Semantic Role |
| :--- | :--- | :--- | :--- | :--- |
| `--blue` | **Clinical Cobalt** | `#4285f4` | `#8ab4f8` | **Desayuno** card (`bakery_dining`), Energía kcal key & donut slice, active profile ring, OpenWiki focus highlights, checkbox active fill |
| `--red` | **Coral Crimson** | `#ea4335` | `#f28b82` | **Almuerzo** card (`restaurant`), Proteínas key & donut slice, destructive actions, >10% VDR deviation or >100% limit exceeded |
| `--yellow` | **Solar Amber** | `#fbbc04` | `#fdd663` | **Merienda** card (`coffee`), Carbohidratos key & donut slice, moderate 5–10% VDR deviation or 90–100% limit warning |
| `--green` | **Vitality Emerald** | `#34a853` | `#81c995` | **Cena** card (`dark_mode`), Grasas totales key & donut slice, optimal ±5% VDR target / ≤90% limit / 100% macro distribution, success toast icon |

### 2. Neutral Surfaces & Typography Ink

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--bg` | `#ffffff` | `#1f1f1f` | Root viewport canvas, sticky headers, full-page overlays |
| `--menu-bg` | `#ffffff` | `#1f1f1f` | Left & right sidebars / mobile drawers |
| `--menu-border` | `#d9dde2` | `#383838` | Sidebar divider borders (`border-right` / `border-left`) |
| `--card-bg` | `#ffffff` | `#2c2c2c` | Meal cards, `.seccion-card` containers, dialogs, toasts, docks |
| `--surface` | `#f5f6f8` | `#2c2c2c` | Inputs, nested presets boxes, OpenWiki sidebar & toolbars, code blocks |
| `--surface-alt` | `#eceff3` | `#363636` | Elevated subtle chips, OpenWiki code language bars |
| `--hover-bg` | `#f1f3f4` | `#383838` | Hover states across buttons, table rows, sidebar items, suggestions |
| `--app-title-color` | `#000000` | `#ffffff` | Primary `<h1>` title in top sticky bar |
| `--title-color` | `#545961` | `#ffffff` | Card `<h2>`, section titles, active control text, table `<th>` & values |
| `--text` | `#5f6368` | `#e0e0e0` | Body copy, Markdown prose, nutrient cell values |
| `--text-secondary` | `#70757d` | `#a8a8a8` | Placeholders, uppercase micro-labels, `/ target` units, icons, sub-captions |
| `--border` | `#dadfe6` | `#474747` | Hairline `1px` and `1.5px` dividers, table cells, inputs, buttons |

### 3. Table Tonal Banding

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--th-bg` | `#e5e9ef` | `#3a3a3a` | Table column header cells (`<thead> th`) |
| `--cat-bg` | `#eef1f5` | `#303030` | Collapsible nutrient sub-table category rows (`.tabla-categoria`) |
| `--subcat-bg` | `#f6f8fa` | `#262626` | Nested biochemical subgroup headers (`.tabla-subcategoria`) |
| `--cell-bg` | `var(--bg)` | `var(--bg)` | Standard table body cell background |

### 4. Gradients & Tinted Accents

- **Spectrum Horizontal Gradient (`--app-gradient`):** `linear-gradient(90deg, var(--blue), var(--red), var(--yellow), var(--green))` — used on the `Resumen Total` card border (`6px` top accent / `2px` frame) and its `.seccion-card.meal-accent-multi` detail cards (`4px` top accent transitioning to `--border`).
- **Diagonal Icon Gradient (`--app-icon-gradient`):** `linear-gradient(135deg, var(--blue) 15%, var(--red) 40%, var(--yellow) 65%, var(--green) 88%)` — applied via `background-clip: text` on `.google-gradient` (`Resumen Total` `fact_check` icon, total table header icons) and active sidebar nav icons (`.menu-item.active .material-symbols-outlined`).
- **Card Icon Tints (10% Alpha):**
  - Blue: `rgba(66, 133, 244, 0.1)`
  - Red: `rgba(234, 67, 53, 0.1)`
  - Yellow: `rgba(251, 188, 4, 0.1)`
  - Green: `rgba(52, 168, 83, 0.1)`
  - Multi / Badge Neutral: `rgba(128, 128, 128, 0.1)` (progress track uses `0.2`)

### 5. OpenWiki Knowledge Graph Domain Colors

| Domain | CSS Variable | Light | Dark |
| :--- | :--- | :--- | :--- |
| Overview (`overview`) | `--ow-overview` | `var(--blue)` (`#4285f4`) | `var(--blue)` (`#8ab4f8`) |
| Quickstart (`quickstart`) | `--ow-quickstart` | `var(--green)` (`#34a853`) | `var(--green)` (`#81c995`) |
| Architecture (`architecture`) | `--ow-architecture` | `#1a73e8` | `#669df6` |
| Concept (`concept`) | `--ow-concept` | `var(--green)` (`#34a853`) | `var(--green)` (`#81c995`) |
| Workflow (`workflow`) | `--ow-workflow` | `var(--yellow)` (`#fbbc04`) | `var(--yellow)` (`#fdd663`) |
| Operations (`operations`) | `--ow-operations` | `#e37400` | `#f6a35e` |
| Integration (`integration`) | `--ow-integration` | `var(--red)` (`#ea4335`) | `var(--red)` (`#f28b82`) |
| Testing (`testing`) | `--ow-testing` | `#9334e6` | `#c58af9` |

---

## Typography

### Font Stacks
- **Primary UI & Data:** `"Google Sans Flex", sans-serif` (weights `400`, `500`, `700` loaded via Google Fonts; `600` used for interactive labels, table inputs, and navigation states).
- **Emoji Avatar & Rain Stack:** `"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif` (used for `.header-profile-emoji`, `.menu-item-emoji`, `.perfil-avatar .emoji`, `#lista-emojis`, `.tone-picker`, `#lluvia-emojis`, `#trash-bin`).
- **Technical Monospace (OpenWiki):** `ui-monospace, SFMono-Regular, Menlo, monospace`.
- **Icons:** `"Material Symbols Outlined"` (`opsz 24, wght 400, FILL 0, GRAD 0`), always marked `aria-hidden="true"` when paired with labels or inside accessible buttons.

### Type Scale & Hierarchy

| Role | Element / Selector | Size | Weight | Line Height | Letter Spacing | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **App Bar Title** | `.header-content h1` | `17px` | `700` | `normal` | `normal` | Centered, single-line ellipsis, `--app-title-color` |
| **Card Title** | `.card h2` | `17px` | `700` | `normal` | `normal` | Left-aligned, `--title-color` |
| **Primary KPI** | `.kcal-number` | `18px` | `700` | `1` | `-0.5px` | `tabular-nums`, `--title-color` |
| **Modal Bar Title** | `.barra h2.barra-titulo`, `.barra h3` | `16px` | `700` | `normal` | `normal` | Centered (`max-width: calc(100% - 104px)`) |
| **Detail Section Heading** | `.full-page-body h3` / `h4, h5` | `15px` / `14px` | `700` | `normal` | `normal` | Centered over sub-sections |
| **OpenWiki Doc H1 / H2 / H3** | `.ow-md-h1` / `.ow-md-h2` / `.ow-md-h3` | `1.32rem` / `1.06rem` / `0.94rem` | `700` / `700` / `600` | `1.25` (H1) | `normal` | Markdown reader hierarchy |
| **Alert Dialog Title** | `.alerta-titulo` | `14.5px` | `700` | `1.3` | `normal` | `--title-color` |
| **Navigation & Input Body** | `.menu-item`, `.custom-food-input` | `14px` / `0.84rem` | `400–600` | `1.45` | `normal` | Active `.menu-item` uses `600` |
| **KPI Target & Macro Value** | `.kcal-target`, `.summary-item strong` | `13px` | `500` / `700` | `normal` | `normal` | `tabular-nums` (`11.5px` at `768–999px`) |
| **Table Body & Form Controls** | `table`, `.select-categorias`, `.input-buscador` | `0.78rem–0.8rem` | `400–700` | `1.35–1.5` | `normal` | Headers `700`, numeric inputs `600`, `tabular-nums` |
| **VDR Badge & Section Header** | `.percentage`, `.menu-section-title`, `.seccion-card-title` | `11px` | `500–700` | `normal` | `0.4–0.5px` | Section titles use `uppercase` |
| **Macro Legend Label** | `.summary-label` | `10px` | `400` | `normal` | `0.4px` | `uppercase` (`9px` at `768–999px`) |

### Numeric & Text Rules
- **Tabular Figures:** Apply `font-variant-numeric: tabular-nums` to all KPI readouts, targets, table cells, numeric inputs, distribution totals, VDR% badges, and OpenWiki zoom/page counts.
- **No Unintended Text Selection:** `body` sets `user-select: none` to support touch drag/swipe gestures without accidental highlights; `input`, `textarea`, `.editor-search-input`, `.custom-food-input`, and OpenWiki reader prose explicitly restore `user-select: text`.

---

## Layout

### Viewport & Shell Topology
- **Sticky Top Header (`.main-content > header` & `.barra`):** Fixed `52px` height, `padding: 0 12px`, `background: var(--bg)`. Centers a profile-trigger title (`#btn-header-perfiles`) flanked on mobile (`< 768px`) by `34×34px` left/right panel toggles. Modal/page `.barra` overlays use the identical `52px` bar with left `cerrar` (`close`) button, centered title, and optional right action (`btn-guardar-icono` or `delete`).
- **Desktop Dual-Rail Frame (`>= 768px`):**
  - Left `#sidebar` and right `#rightSidebar` lock persistently at `width: clamp(190px, 16vw, 220px)` (`180px` specifically in `768px–999px` to prevent main-column compression).
  - `.main-content` shifts via `margin-left` and `margin-right` matching the rail width; drawer toggle icons (`#openSidebar`, `#openRightSidebar`) and mobile overlays hide.
- **Dashboard Grid (`main`):**
  - `max-width: 1200px`, `margin: 14px auto 0 auto`, `padding: 0 14px 88px 14px`, `gap: 14px` (tightened to `10px` gap & padding at `768px–999px`).
  - Mobile (`< 640px`): single-column stack of the 4 meal cards (`Desayuno`, `Almuerzo`, `Merienda`, `Cena`), plus the 5th `Resumen Total` card when `>= 2` meals contain logged foods.
  - Tablet/Desktop (`>= 640px`): `grid-template-columns: repeat(2, 1fr)`; `app-total-section.full` spans `grid-column: 1 / -1` across the full width beneath the 2×2 meal grid.
- **Detail & Modal Reading Column (`.full-page-body`):**
  - Centered column `max-width: 760px`, `padding: 14px 16px 48px 16px` (`padding-bottom: 84px` when floating save docks are active).

### Responsive Breakpoints Summary

| Breakpoint | Rule / Context | Layout Behavior |
| :--- | :--- | :--- |
| `< 420px` | `.fila-campos` | Profile numeric fields switch from 2 columns to 1 column |
| `< 520px` | `.vdr-presets-bar` | VDR clinical preset selector switches from 3 columns to 1 column |
| `>= 560px` | `.custom-food-form-grid` | Food name & category/portion inputs expand to `1.45fr 1fr` 2-column grid |
| `>= 640px` | `main` | Meal cards switch from 1 column to 2 columns; `#card-total` spans full row |
| `>= 768px` | App shell | Left & right drawers convert into fixed side rails (`190–220px`) |
| `768px–999px` | Compact desktop | Sidebars tighten to `180px`; card padding (`10px`) & macro text scale down |
| `<= 900px` | `.ow-header-summary` | Hides OpenWiki page/edge count badge in modal header |
| `<= 1100px` | `.ow-workspace` | OpenWiki switches from 3-pane desktop (`256px / 1.15fr / 0.95fr`) to single-pane mobile tabs (`Mapa | Documento | Páginas`) |
| `@container (width < 500px)` | `.ow-table-wrap` | OpenWiki Markdown tables transform into stacked vertical key-value cards with `data-label` prefixes |
| `(pointer: coarse)` | Touch devices | Minimum `44×44px` hit areas on buttons/options; `34px` icon buttons gain `-7px` `::after` hit expansion (`48×48px` effective target) |

---

## Elevation & Depth

Calculadora Nutricional uses a **flat, border-defined surface model** rather than stacked drop shadows. Depth is communicated strictly through surface value, border contrast, and explicit `z-index` layering.

### Surface & Shadow Rules
- **Static Surfaces (`box-shadow: none`):** Meal cards (`.card`), section cards (`.seccion-card`), tables, form inputs, and sidebars have **no ambient shadow**. Separation comes from `1px solid var(--border)` (`1.5px` on selects/profile cards; `2px` color border with `6px` top bar on meal cards).
- **Floating Interactive Layers:**
  - Floating Manual Editor / Custom Food Docks: `--dock-shadow` (`0 4px 16px rgba(0, 0, 0, 0.1)` light / `0 6px 20px rgba(0, 0, 0, 0.36)` dark).
  - Native `<dialog id="alerta-modal">`: `0 12px 28px rgba(0, 0, 0, 0.18)` over `rgba(0, 0, 0, 0.45)` `::backdrop`.
  - `#toast` Popover: `0 8px 24px rgba(0, 0, 0, 0.16)` + `1px solid var(--border)`.
  - Skin Tone Picker (`.tone-picker`): `0 8px 24px rgba(0, 0, 0, 0.2)`.
  - Mobile Drawer Edge Shadow: `18px`-wide linear gradient (`rgba(0, 0, 0, 0.24)` → `transparent`) rendered on a dedicated GPU layer (`#sidebarShadow`, `#rightSidebarShadow`).
  - Active Profile Card Ring: `inset 0 0 0 1px var(--blue)` + `border-color: var(--blue)`.

### Z-Index Stacking Hierarchy

| Layer | Selector | `z-index` |
| :--- | :--- | :--- |
| Top Sticky Header | `.main-content > header` | `100` |
| Local Search Suggestions | `.sugerencias-lista` | `30` (within page stack) |
| Main Workspace Canvas (mobile) | `.main-content` | `1200` (`auto` at `>= 768px`) |
| Celebration Emoji Rain | `#lluvia-emojis` | `1300` |
| Drawer Backdrop Dimmer | `#overlay.drawer-overlay` | `1350` (`rgba(0,0,0,0.5)`) |
| Drawer Edge Gradient | `#sidebarShadow`, `#rightSidebarShadow` | `1390` |
| Left & Right Drawers | `#sidebar`, `#rightSidebar` | `1400` |
| Meal & Total Full-Page Overlays | `.full-page-overlay` (`app-meal-page`, `app-total-page`) | `1550` |
| Manual Editor Floating Dock | `.editor-floating-dock` | `1580` |
| Fullscreen Panels & Modals | `#panel`, `#panel1`, `#panel2`, `#settings`, `#custom-food`, `#openwiki` | `1600` (`.editor-foco-activo` inner `10`) |
| Custom Food Floating Dock | `.editor-floating-dock.custom-food-floating-dock` | `1620` |
| Profile Drag Trash Bin | `#trash-bin` | `1650` |
| Emoji Skin-Tone Popover | `.tone-picker` | `1700` |
| Native Alert Modal | `dialog#alerta-modal` (Top Layer) | `2000` |
| Global Notification Toast | `.toast-region` / `#toast` (Top Layer `popover="manual"`) | `2050` |

---

## Shapes

| Element / Component | Border Radius | Border / Stroke Pattern |
| :--- | :--- | :--- |
| **Section Cards & Dialogs** | `14px` | `.seccion-card` (`1px solid var(--border)` + optional `4px` colored top border), `#alerta-modal .alerta-contenido`, `.perfil-card` (`1.5px`), `.editor-search-empty` |
| **Meal Summary Cards** | `12px` | `.card`: `2px solid var(--blue/red/yellow/green)` with `border-top-width: 6px`; `.card.multi` uses dual-layer `padding-box` / `border-box` spectrum border |
| **Inputs, Selects, Tables, Docks, Toasts** | `12px` | `1px solid var(--border)` (inputs/tables/docks/toasts); `1.5px solid var(--border)` (`.select-categorias`, `.custom-food-input`, `.vista-toggle-bar button`, `.btn-compartir`, `.btn-secundario`) |
| **Icon Containers, Badges & Secondary Actions** | `10px` | `.card-icon` (`34×34px`), `.percentage` pill-like badge, `.vdr-preset-btn`, `.custom-food-icon-btn`, `.editor-dock-btn-apply/clear`, `.header-profile-trigger` |
| **Header & Toolbar Icon Buttons (`34×34px`)** | `12px` (light) / `30%` (dark) | `.icon-button`, `.cerrar`, `.btn-guardar-icono`: `1px solid var(--border)` + `12px` in light mode; borderless `--card-bg` squircle (`30%`) in dark mode |
| **Compact Nav & Filter Controls** | `8px` | `.menu-item`, `.ow-filter-btn`, `.ow-carousel-nav`, `.ow-icon-ctrl`, `.ow-zoom-readout`, `.toast-cerrar` |
| **Progress Tracks & Code Tags** | `6px` | `.main-progress` (`height: 8px`), `.ow-tag-code` |
| **Checkboxes & Legend Swatches** | `5px` / `2px` | `.compartir-opcion input[type='checkbox']` (`5px`), `.color-key` (`8×8px`, `2px`) |
| **OpenWiki Domain Dots & Graph Nodes** | `999px` / SVG `<circle>` | `.ow-type-dot` (`9×9px` circle); SVG nodes (`r` scaled by degree with `2.2px` `--bg` stroke & halo) |
| **Avatar Preview Tile** | `18px` | `.editor-avatar-preview` (`88×88px` in `--surface`) |

---

## Motion & Micro-interaction

### Motion Principles
Motion communicates spatial continuity (sliding drawers, keyboard-aware docks, collapsible tables, physical force graphs) and strictly respects `@media (prefers-reduced-motion: reduce)`, which sets `transition: none`, stops SVG edge particle animations, and disables smooth reveals.

### Key Animation & Interaction Specs
- **GPU-Composited 3-State Mobile Drawers (`DrawerController`):**
  - Animates `#sidebar`, `#rightSidebar`, `#envoltorio` (`main-content`), `#sidebarShadow`, `#rightSidebarShadow`, `#overlay`, and `.right-summary-row strong` strictly via `transform: translateX(...)` and `opacity` (never animating `width`, preventing layout thrashing).
  - Three resting states: `0` (closed), `1` (partial `290px` rail), `2` (full `100dvw` drawer).
  - Release spring: `0.25s cubic-bezier(0.22, 1, 0.36, 1)`; real-time pointer tracking follows touch velocity (`px/ms`) with `12px` gesture direction lock and `touch-action: pan-y`.
- **Keyboard-Aware Floating Docks:**
  - `.editor-floating-dock` translates upward using `window.visualViewport` delta when soft keyboards raise (`offset > 60px`), transitioning over `transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.15s ease`.
- **Progress Bars & Donut Chart:**
  - Horizontal `.prog-bar` segments animate width changes via `width 0.25s ease`.
  - `Chart.js` doughnut chart (`DonutChart`) renders at `-90°` top start, `68%` cutout, `duration: 0` on initial mount and `400ms` smooth transitions on subsequent food updates or legend slice toggles.
- **Native Top-Layer Transitions (`@starting-style` + `allow-discrete`):**
  - `dialog#alerta-modal` and `#toast` (`popover="manual"`) enter/exit with `0.16s ease` opacity and `6px`/`10px` vertical translateY motion.
- **Sortable Profile Reordering & Trash Drop (`ProfilesPanel`):**
  - Powered by `SortableJS` (`animation: 300`, touch `delay: 100`, `delayOnTouchOnly: true`). Dragging activates a centered dynamic `#trash-bin` target (`z-index: 1650`, `4.2rem` scale/glow feedback) when hovering near the bottom drop zone.
- **Celebratory Emoji Rain (`EmojiRain`):**
  - Triggered when selecting/creating a profile emoji: spawns falling `48px` emojis on `#lluvia-emojis` (`z-index: 1300`) every `1200ms` capped strictly at **`MAX_EMOJIS_LLUVIA = 20`** items; clicking a falling emoji triggers a pop/burst exit (`140ms`).
- **OpenWiki Force-Directed Graph & Horizontal Carousel:**
  - SVG physics loop combines center gravity, node Coulomb repulsion, spring edges, velocity damping (`0.84`), and animated particle pulses traveling along cubic/quadratic Bézier paths (`<path class="ow-edge">`).
  - Domain filter carousel uses `scroll-snap-type: x proximity` with CSS `@property --ow-fade-start/--ow-fade-end` `animation-timeline: scroll(self inline)` edge masks when supported.
- **Find-in-Page Ready Collapsibles:**
  - Collapsible `.seccion-card` and Markdown accordion bodies use HTML `hidden="until-found"` with `(beforematch)` handlers so browser Ctrl+F searches automatically expand matching nutrient or documentation sections. *(Note: `<tr>` elements keep `.hidden` (`display: none`) rather than `hidden="until-found"` to preserve table layout integrity.)*

---

## Voice & Content Strategy

- **Language & Tone:** Friendly, direct **Spanish (`lang="es"`)** with Rioplatense/Argentine *voseo* in conversational prompts and clear clinical neutrality in tables and metrics.
  - Conversational prompts: *"Ingresá tu comida"*, *"¿Querés cargar este alimento?"*, *"Tocá guardar para aplicar los cambios"*, *"¿Seguro que querés eliminar a..."*.
  - Clinical labels: *"Valores Diarios de Referencia (VDR%)"*, *"Distribución por Comida"*, *"Nutrientes no esenciales"*, *"Macronutrientes"*, *"Micronutrientes"*.
- **Concise Formatting Rules:**
  - **Units & Symbols:** Always explicit (`kcal`, `g`, `mg`, `µg`, `%`). Macro card targets format cleanly as `120 / 2,000 kcal` and `24.5 / 50g`.
  - **Nutrient Descriptions:** Every nutrient name in `NutrientTable` is a clickable button that toggles an inline `.descripcion-nutriente` row explaining its physiological role in plain Spanish.
  - **Error & Validation Copy:**
    - Distribution mismatch toast/label: warns immediately when the 4 meal percentages do not equal `100%` (green check at `100%`, red warning otherwise).
    - Custom food biochemical guard: prevents saving when sum of macronutrients + water/alcohol/ash exceeds `100 g` per `100 g` reference weight.
    - Non-negative numeric clamp: inputs restrict values to finite non-negative numbers (up to 7 integer digits) without jarring modal error spam.
- **No Unsolicited AI/System Telemetry Copy:** Zero system logs, mock disclaimers, or extraneous status chatter inside user-facing screens.

---

## Components

### 1. Sticky App Header (`App`)
- Height `52px`, centered `#btn-header-perfiles` trigger showing active human profile emoji (if set) + `<h1>` (`store.tituloCalculadora()`, defaulting to `"Calculadora Nutricional"` without a standalone brand icon).
- Mobile (`< 768px`) renders `#openSidebar` (`left_panel_open` / `left_panel_close`) and `#openRightSidebar` (`right_panel_open` / `right_panel_close`).

### 2. Meal Summary Card (`MealSection`) & Total Summary Card (`TotalSection`)
- **Anatomy:** `role="button"` card with `2px` colored frame + `6px` top bar, top `.icon-row` (tinted `34×34px` `.card-icon` + `.percentage` VDR% badge colored via `colorPorcentajeVDR()`), `<h2>` meal title, `.kcal-row` (`key-blue` swatch + `.kcal-number` + `/ target kcal`), `.main-progress` stacked 4-color bar (`--blue` Energía, `--red` Proteínas, `--yellow` Carbos, `--green` Grasas), and 3-column `.summary-grid` with square `8×8px` `.color-key` legends.
- **Meal Variants:**
  - `Desayuno` → `.blue` (`bakery_dining`)
  - `Almuerzo` → `.red` (`restaurant`)
  - `Merienda` → `.yellow` (`coffee`)
  - `Cena` → `.green` (`dark_mode`)
  - `Resumen Total` (`#card-total`) → `.card.multi.full` (`fact_check` with `.google-gradient` and 4-color gradient border); rendered conditionally **only** when `>= 2` meals contain logged foods (`store.mostrarResumenTotal()`).

### 3. Left & Right Navigation Sidebars (`LeftSidebar`, `RightSidebar`)
- **Left Sidebar (`#sidebar`):** Grouped under uppercase `11px` `.menu-section-title` headers (`Perfiles`, `Comidas`, conditional `Análisis`, `Configuración`, `Documentación`), listing full-width `8px`-radius `.menu-item` buttons with `20px` Material icons (`group`, meal icons, `fact_check`, `flag`, `settings`, `hub`).
- **Right Sidebar (`#rightSidebar`):** Shortcuts for `Distribución VDR%` (`pie_chart`), `Personalizar VDR%` (`tune`), `Crear alimento` (`add_circle`), followed by `.right-summary-box` (`Metas activas`) showing active profile, daily kcal goal, per-meal `%` breakdown, and `100%` total check.

### 4. Full-Page Meal Workspace (`MealPage`) & Total Summary Page (`TotalPage`)
- Fullscreen overlay (`z-index: 1550`) topped by `.barra` (`close` button + meal/total title).
- **Food Entry Card (`.seccion-card-carga`, meal accent top border):**
  - Category `<select class="select-categorias">` (21 categories + custom foods) with left `category` and right `expand_more` icons.
  - `.fila-comida` combining `.contenedor-buscador` (68% flex, `search` icon, live `.sugerencias-lista` dropdown capped at 5 visible `34px` rows) and `.contenedor-peso` (30% flex, `g` unit label).
  - Compact scrollable `.lista-comida-scroll` (`max-height: calc(32px * 6)`) showing logged foods, editable weights, and `.btn-eliminar-item` (`×`) actions.
  - `.vista-toggle-bar`: 3-column segmented view switcher (`Gráfico`, `Nutrientes`, `Manual` in `MealPage`; `Gráfico`, `Nutrientes`, `Comidas` in `TotalPage`).
- **View Modes:**
  - **Gráfico (`DonutChart`):** Card with 240px max-width doughnut canvas, centered macro percentage readout, and 4 interactive corner legend buttons (`Energía`, `Proteínas`, `Carbohidratos`, `Grasas totales`) with strikethrough dim state when toggled off.
  - **Nutrientes (`NutrientTable`):** Collapsible `.seccion-card` buckets (`Peso Total` `scale`, `Macronutrientes` `pie_chart`, `Micronutrientes` `science`, `Nutrientes no esenciales` `shield`), filter/expand-all `.tabla-actions-bar` (`Mostrar todos` / `Expandir todo`), 4-column fixed table (`40% / 21% / 20% / 19%`), collapsible `.tabla-categoria` subtables, expandable `.descripcion-nutriente` rows, and semantic VDR%/Límite% coloring (`green` within ±5% or ≤90%, `yellow` 5–10% / 90–100%, `red` >10% / >100%).
  - **Manual (`ManualEditor`):** Nutrient search input with clear button, editable nutrient tables with Atwater energy/carb/water/solids live calculations, and bottom `.editor-floating-dock` (`Limpiar` + `Guardar`) tracking keyboard height.
  - **Compartir (`.btn-compartir` & `.divisor-box`):** Full-width share trigger copying formatted nutrition totals; `TotalPage` includes a `3-column` `.divisor-box` (portion divisor count input + `Dividir` + `Reiniciar`) and multi-meal share checklist dialog.

### 5. Configuration & Creation Panels (`VdrPanel`, `DistributionPanel`, `CustomFoodModal`, `SettingsModal`)
- **`VdrPanel` (`#panel`, `z-index: 1600`):** Sticky `.barra` with save icon (`save`), `.vdr-presets-box` featuring 3 clinical population presets (`Estándar adulto`, `Pediátrico / Infancia`, `Adulto mayor`), search bar, and editable 69-nutrient VDR/Limit table (with automatic `kcal`/`kJ` and `g`/`mg`/`µg` conversion).
- **`DistributionPanel` (`#panel2`, `z-index: 1600`):** `.barra` with save icon, 4-row meal `%` distribution table using auto-sizing inline `.dist-input-sizer` + `%` suffix, live total row turning `--green` at `100%` and `--red` otherwise, plus `Igualar (25%)` reset action.
- **`CustomFoodModal` (`#custom-food`, `z-index: 1600`):** Responsive form grid (`Nombre`, `Categoría`, `Porción de referencia (g)`), live 3-stat macro summary strip (`Energía`, `Sólidos totales`, `Suma nutrientes / 100g`), `Autocalcular energía (Atwater)` helper, searchable 69-nutrient entry table, saved custom foods management list (edit/delete), and `.custom-food-floating-dock` (`z-index: 1620`).
- **`SettingsModal` (`#settings`, `z-index: 1600`):** Grouped `.seccion-card` panels for JSON state export/import (`download` / `upload`), individual meal/global clear actions, and `Restablecer configuración` (`.menu-item-danger` in `--red`).

### 6. Profiles & Emoji Avatar System (`ProfilesPanel`, `ProfileEditor`, `EmojiPicker`)
- **`ProfilesPanel` (`#panel1`, `z-index: 1600`):** Horizontal scrollable row (`#lista-usuarios`) of `112×116px` `.perfil-card` tiles (`3.45rem` emoji + 2-line clamped name; active card highlighted with `--blue` border/inset ring; dashed `.add` card `+` at end). Supports long-press/drag reordering onto a dynamic bottom `#trash-bin` (`z-index: 1650`).
- **`ProfileEditor` & `EmojiPicker`:** Fixed edit view (`.editor-foco-activo`) with `88×88px` `.editor-avatar-preview`, centered name field, 2-column physiological fields (`Edad`, `Peso`, `Altura`, `Sexo`), and horizontally scrollable `64×56px` emoji rows grouped by category with skin-tone triangle indicator opening `.tone-picker` (`z-index: 1700`).

### 7. OpenWiki Knowledge Visualizer (`OpenwikiModal`)
- Fullscreen `.openwiki-shell` (`100dvh`) with `.ow-header-bar` (`hub` icon, title, summary counter) and 3-column `.ow-workspace` (`256px` sidebar | `1.15fr` interactive graph | `0.95fr` Markdown reader), collapsing into `.ow-mobile-tabs-wrap` (`Mapa` | `Documento` | `Páginas`) at `<= 1100px`.
- **Sidebar Pane:** Search input, horizontal snap-scrolling `.ow-domain-carousel` with left/right arrow controls and CSS scroll-driven edge masks, and `.ow-page-list` cards with `9px` `.ow-type-dot` indicators.
- **Graph Pane:** Dotted `22×22px` grid canvas, domain legend, zoom controls (`-`, `%` readout reset, `+`, fit-to-screen center button, fullscreen toggle), interactive SVG nodes & curved Bézier edges with animated particles, and bottom `.ow-graph-status-bar`.
- **Reader Pane:** Metadata header, tag chips, syntax blocks, blockquotes (`3px solid var(--blue)`), and container-query responsive `.ow-table-wrap` tables (`@container (width < 500px)` card transformation).

### 8. Native Top-Layer Feedback (`AlertModal`, `Toast`)
- **`AlertModal` (`dialog#alerta-modal`):** Native modal `<dialog>` (`max-width: 340px`, `14px` radius) with semantic icon (`delete`/`warning` in `--red` for destructive prompts), title, descriptive body, and right-aligned text action buttons (`Cancelar` + primary confirm).
- **`Toast` (`#toast`, `popover="manual"`):** Bottom-centered floating card (`max-width: 360px`, `12px` radius, `20px` bottom offset) supporting `exito` (`--green`), `error` (`--red`), `copiado` (`--title-color`), optional subtitle/bullet list (`.toast-lista`), and manual close button.

---

## Do's and Don'ts

### Do
- **DO** resolve all `light-dark(...)` CSS custom properties through a connected DOM element (cached per color scheme) before passing colors into Canvas2D / `Chart.js` (`DonutChart`), because Canvas2D APIs cannot parse raw `light-dark()` strings.
- **DO** apply `font-variant-numeric: tabular-nums` to all nutritional numbers, table columns, progress badges, and target summaries.
- **DO** preserve `hidden="until-found"` strictly on block `<div>` containers inside `.seccion-card` and Markdown sections, and pair it with `(beforematch)` so browser find-in-page auto-expands collapsed sections.
- **DO** animate mobile drawers and summary shifts purely with GPU `transform: translateX(...)` and `opacity`, never resizing `width` during drag or spring transitions.
- **DO** synchronize `[inert]` on `.app-container` whenever fullscreen overlays or modals open, and keep `dialog#alerta-modal` and `#toast` (`popover="manual"`) in the browser Top Layer.
- **DO** enforce `>= 44×44px` touch targets under `@media (pointer: coarse)` (directly or via `::after { inset: -7px }`).

### Don't
- **DON'T** add ambient `box-shadow` to static cards, table cells, or sidebars—preserve the crisp flat border-and-tonal-surface aesthetic.
- **DON'T** render `#card-total` (`Resumen Total`) or the `Análisis -> Resumen total` nav shortcut when fewer than 2 meals have logged foods.
- **DON'T** apply `hidden="until-found"` (`content-visibility: hidden`) directly onto `<tr>` table rows; use `.hidden` (`display: none !important`) on `<tr>` so collapsed nutrient subcategories do not break table layout.
- **DON'T** display a standalone decorative icon beside the main app `<h1>` title when no human profile avatar is active; keep the header title clean and centered.
- **DON'T** wrap `.ow-domain-filters` domain filter chips into multiple lines; maintain a single-row horizontal scroll carousel.
- **DON'T** persist `solidos_totales` in static food catalogs or bypass `tabular-nums` / non-negative bounds on numeric nutrient inputs.
