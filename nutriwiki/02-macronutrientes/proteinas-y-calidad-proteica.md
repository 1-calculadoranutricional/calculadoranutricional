---
id: macronutrientes/proteinas-y-calidad-proteica
title: "Proteínas y Calidad Proteica (PDCAAS / DIAAS)"
domain: macronutrientes
nodeType: Nutriente
description: "Requerimientos proteicos por peso corporal, digestibilidad real en íleon (DIAAS), anabolismo muscular y ajustes por edad o patología."
levels:
  - Estudiante
  - Básico
  - Intermedio
  - Profesional
  - Clínico
audience: "Estudiantes, entrenadores clínicos, dietistas y médicos"
order: 8
readingMinutes: 6
prerequisites:
  - macronutrientes/bioenergetica-y-atwater
objectives:
  - "Calcular la RDA proteica basal (0.8 g/kg en adultos) frente a metas de adulto mayor y clínica."
  - "Diferenciar el puntaje clásico PDCAAS del método FAO DIAAS."
  - "Aplicar complementación de aminoácidos limitantes en dietas basadas en plantas."
clinicalSummary:
  poblacionSana: "RDA adultos: 0.80 g/kg/día (≈56 g hombres 70 kg, 46 g mujeres 57 kg); pediatría 0.85–1.52 g/kg según etapa."
  limiteSuperior: "Sin UL numérico único en riñón sano (AMDR hasta 35% E); >2.0 g/kg sostenido requiere función renal intacta."
  senalesAlerta: "En adulto mayor o VIH/hipertiroidismo la RDA 0.8 g/kg es insuficiente; en ERC estadios 3–5 sin diálisis suele moderarse."
  ajusteCalculadora: "Para sarcopenia o adulto mayor, ajusta Proteínas manualmente en Personalizar VDR% hacia 1.0–1.2 g/kg/día."
sourceIds:
  - fao-protein-2013
  - nasem-2005-macros
  - espen-clinical-nutrition
  - kdigo-ckd-2024
tags:
  - proteinas
  - diaas
  - pdcaas
  - balance-nitrogenado
related:
  - macronutrientes/aminoacidos-esenciales-y-pares-dri
  - ciclos-vida/adulto-mayor-51-y-70-mas
  - patologias/enfermedad-renal-cronica
nutrientAnchors:
  - Proteínas
updated: "2026-12-05"
---

# Proteínas y Calidad Proteica (PDCAAS / DIAAS)

Las **proteínas** son polímeros de aminoácidos que aportan nitrógeno indispensable para sintetizar masa muscular esquelética, enzimas metabólicas, albúmina, anticuerpos, receptores de membrana y matriz ósea de colágeno (`4 kcal/g`).

## Calidad proteica: de PDCAAS a DIAAS (FAO 2013)

- **PDCAAS**: mide digestibilidad fecal total y trunca cualquier puntaje superior a `1.0`, pudiendo sobreestimar proteínas vegetales por fermentación bacteriana en colon.
- **DIAAS (*Digestible Indispensable Amino Acid Score*)**: mide la digestibilidad **ileal verdadera** de cada aminoácido esencial por separado y **no trunca** por encima de 100%, reflejando mejor la capacidad real de mezclas alimentarias para cubrir el aminoácido limitante.

| Fuente alimentaria | Aminoácido típicamente limitante | Estrategia de complementación |
| --- | --- | --- |
| Cereales (arroz, trigo, maíz, avena) | Lisina (y en parte treonina) | Combinar en el día con legumbres (lentejas, garbanzos, soya) |
| Legumbres tradicionales (lenteja, frijol) | Metionina + Cisteína | Combinar con cereales o semillas (sésamo, girasol) |
| Soya, huevo, lácteos, carne, pescado | Perfil completo (DIAAS ≥ 100%) | Alta densidad de leucina (~2.5–3 g por ración de 25–30 g proteína) |

## Necesidades por etapa y contexto clínico

- **Adulto sano sedentario**: `0.80 g/kg/día` (RDA NASEM para mantener balance nitrogenado neutro).
- **Adulto mayor (≥65 años, ESPEN)**: `1.0–1.2 g/kg/día` para vencer la resistencia anabólica muscular.
- **ERC estadios 3–5 sin diálisis (KDIGO 2024)**: mantener alrededor de `0.8 g/kg/día` evitando dietas hiperproteicas (`>1.3 g/kg`); en **hemodiálisis o diálisis peritoneal** sube a `1.0–1.2 g/kg/día` para reponer pérdidas del dializado. Ver [Enfermedad Renal Crónica](../patologias/enfermedad-renal-cronica.md) y [Aminoácidos esenciales](aminoacidos-esenciales-y-pares-dri.md).
