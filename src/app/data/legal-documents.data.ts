export type LegalTabId = 'terminos' | 'privacidad' | 'fuentes';

export interface LegalTabMeta {
  readonly id: LegalTabId;
  readonly label: string;
  readonly icon: string;
}

export interface LegalSectionItem {
  readonly id: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
}

export interface LegalStorageKeyInfo {
  readonly key: string;
  readonly scope: string;
  readonly content: string;
  readonly retention: string;
}

export interface LegalSourceAttribution {
  readonly id: string;
  readonly category: 'alimentos' | 'referencias' | 'software';
  readonly name: string;
  readonly role: string;
  readonly license: string;
  readonly url?: string;
}

export const LEGAL_METADATA = {
  appName: 'Calculadora Nutricional',
  titular: 'Agustín Alejandro Díaz',
  email: 'calculadoranutricional@gmail.com',
  ciudad: 'Córdoba',
  pais: 'Argentina',
  jurisdiccion: 'Córdoba, Provincia de Córdoba, República Argentina',
  version: '1.0.0',
  fechaActualizacion: '6 de diciembre de 2026',
  modalidadActual:
    'Gratuita, sin registro de cuentas y con almacenamiento local en el navegador (localStorage)',
} as const;

export const LEGAL_TABS: readonly LegalTabMeta[] = [
  { id: 'terminos', label: 'Términos y Condiciones', icon: 'description' },
  { id: 'privacidad', label: 'Política de Privacidad', icon: 'privacy_tip' },
  { id: 'fuentes', label: 'Fuentes y licencias', icon: 'menu_book' },
];

export const LEGAL_NON_AFFILIATION_NOTICE =
  'Calculadora Nutricional es una iniciativa independiente de Agustín Alejandro Díaz. Ninguno de los organismos científicos, agencias públicas ni proyectos de software citados (NASEM, NIH, USDA, FDA, OMS/WHO, FAO, EFSA, AHA, ADA, ESPEN, KDIGO, ATA u OpenFoodFacts, entre otros) patrocina, avala, audita ni mantiene afiliación comercial o institucional con esta aplicación.';

export const LEGAL_VDR_HEALTHY_POPULATION_NOTICE =
  'Herramienta orientativa exclusiva para población general sana (no contempla embarazo, lactancia, alto rendimiento ni patologías). Basada en literatura pública científica (NASEM, NIH, OMS y EFSA), sin afiliación ni respaldo oficial.';

export const LEGAL_LOCAL_STORAGE_KEYS: readonly LegalStorageKeyInfo[] = [
  {
    key: 'calculadora_nutricional_state_v2',
    scope: 'Perfiles y diario nutricional',
    content:
      'Alias o nombre opcional del perfil, emoji avatar, fecha de nacimiento o edad opcional, peso/talla opcionales, metas VDR%, reparto por comidas, registros diarios por fecha local y estado visual de celebración.',
    retention:
      'Permanece únicamente en tu navegador hasta que edites o elimines el perfil, vacíes comidas o limpies los datos del sitio.',
  },
  {
    key: 'calculadora_nutricional_state_v1',
    scope: 'Migración heredada',
    content:
      'Lectura local de versiones previas para migrar perfiles y registros antiguos hacia el esquema v2 sin pérdida de datos.',
    retention: 'Solo local en el dispositivo; puede limpiarse desde la configuración del navegador.',
  },
  {
    key: 'calculadora_nutricional_custom_foods_v1',
    scope: 'Alimentos personalizados',
    content:
      'Nombre, categoría, porción de referencia y composición nutricional ingresada por la persona usuaria en «Crear alimento».',
    retention:
      'Permanece localmente hasta que elimines cada alimento propio desde la sección correspondiente.',
  },
  {
    key: 'calculadora_nutricional_custom_meals_v1',
    scope: 'Comidas combinadas guardadas',
    content:
      'Nombre, momento del día e ingredientes o aportes manuales guardados mediante «Crear comida».',
    retention: 'Permanece localmente hasta que elimines cada comida guardada.',
  },
  {
    key: 'emojibase_es_18_0_0_local_v1',
    scope: 'Caché de interfaz (emojis ES)',
    content:
      'Catálogo de emojis en español empaquetado localmente con la aplicación para evitar solicitudes externas y acelerar la carga.',
    retention: 'No contiene datos personales; se reemplaza o limpia al borrar la caché del navegador.',
  },
];

export const LEGAL_TERMS_SECTIONS: readonly LegalSectionItem[] = [
  {
    id: 'titular-y-aceptacion',
    heading: '1. Titularidad, alcance y aceptación',
    paragraphs: [
      `${LEGAL_METADATA.appName} es una aplicación web desarrollada y administrada por ${LEGAL_METADATA.titular}, con domicilio en ${LEGAL_METADATA.jurisdiccion} (correo de contacto: ${LEGAL_METADATA.email}).`,
      'Al acceder y utilizar la aplicación aceptás estos Términos y Condiciones y nuestra Política de Privacidad. Actualmente la aplicación funciona en modalidad 100 % gratuita, sin cuentas de usuario ni servidores propios. Si en futuras versiones se incorporan cuentas en la nube o funciones pagas, se habilitará un consentimiento expreso previo antes del alta o contratación.',
    ],
  },
  {
    id: 'naturaleza-no-medica',
    heading: '2. Naturaleza informativa y descargo médico (No-SaMD)',
    paragraphs: [
      `${LEGAL_METADATA.appName} es una herramienta de cálculo, organización y educación alimentaria sobre 51 nutrientes (50 configurables más sólidos totales calculados en tiempo real). NO es un dispositivo médico, software sanitario ni herramienta de diagnóstico clínico (no-SaMD).`,
      'Los resultados, porcentajes VDR%, alertas de límites superiores (UL), bandas de sodio, gráficos y contenidos de «Wiki de Nutrición» no constituyen consejo médico, diagnóstico, prescripción dietoterápica ni tratamiento nutricional, y nunca reemplazan la evaluación presencial de un médico o licenciado en nutrición.',
    ],
  },
  {
    id: 'alcance-vdr-poblacion-sana',
    heading: '3. Alcance estricto de «Personalizar VDR%» (solo población general sana)',
    paragraphs: [
      'El módulo «Personalizar VDR%» y sus cálculos poblacionales de energía estimada (EER NASEM 2023), macronutrientes, micronutrientes y límites orientativos (DRI, OMS, EFSA) están diseñados exclusivamente como referencia general para población sana.',
    ],
    bullets: [
      'No contemplan necesidades fisiológicas especiales durante el embarazo ni la lactancia.',
      'No reemplazan planes clínicos en diabetes, enfermedad renal, hepática, cardiovascular, tiroidea, errores congénitos del metabolismo, trastornos de la conducta alimentaria ni alergias.',
      'No sustituyen la planificación específica para deportistas de alto rendimiento ni requerimientos de internación o soporte nutricional.',
      'Los controles temporales de grupo etario, sexo biológico, peso, talla y nivel de actividad física son simuladores locales que no modifican tu perfil guardado hasta que decidas cargar y guardar tus metas.',
    ],
  },
  {
    id: 'elegibilidad-y-menores',
    heading: '4. Edad mínima y uso en tramos pediátricos (0–18 años)',
    paragraphs: [
      'El uso autónomo de la aplicación está dirigido a personas mayores de 18 años o adolescentes de entre 13 y 17 años bajo supervisión de su madre, padre o representante legal. Las personas menores de 13 años no deben utilizar de forma autónoma la aplicación ni cargar sus datos sin intervención adulta.',
      'La presencia de tramos etarios pediátricos (0–6 meses, 7–12 meses, 1–3, 4–8, 9–13 y 14–18 años) y de alimentos o fórmulas infantiles en la base de datos tiene finalidad exclusivamente referencial para que madres, padres, tutores adultos o profesionales habilitados realicen estimaciones acompañadas de control pediátrico.',
    ],
  },
  {
    id: 'datos-usuario-y-compartir',
    heading: '5. Contenidos propios, alimentos externos y función Compartir',
    paragraphs: [
      'La persona usuaria conserva la titularidad y responsabilidad exclusiva sobre la exactitud de los pesos ingresados, registros históricos diarios, aportes cargados en el «Editor Manual», «Alimentos personalizados» y «Comidas guardadas».',
      'La aplicación no incluye ni consulta actualmente la base de OpenFoodFacts ni APIs externas en línea: toda etiqueta comercial o dato de envase copiado manualmente desde paquetes o plataformas externas queda bajo verificación exclusiva de quien lo registra. Asimismo, al usar «Compartir» o «Compartir comida entre perfiles», sos responsable de revisar que los destinatarios elegidos y valores copiados sean adecuados.',
    ],
  },
  {
    id: 'uso-personal-y-profesional',
    heading: '6. Uso personal y uso auxiliar por profesionales (B2B)',
    paragraphs: [
      'Autorizamos el uso personal no comercial y también el uso auxiliar como calculadora de apoyo en consultorios, docencia o educación nutricional por parte de profesionales matriculados.',
      'En caso de uso profesional con terceros o pacientes, el profesional asume íntegramente el criterio clínico, la validación de tablas y metas aplicables al caso concreto, y el cumplimiento de la normativa sanitaria, secreto profesional y protección de datos personales correspondiente. Queda prohibida la copia, ingeniería inversa ilícita, raspado automatizado o comercialización no autorizada de la aplicación.',
    ],
  },
  {
    id: 'gratuidad-y-futuros-pagos',
    heading: '7. Modalidad gratuita actual y eventual evolución a planes pagos',
    paragraphs: [
      'En su estado actual, todas las funcionalidades disponibles en Calculadora Nutricional son gratuitas. No se procesan tarjetas, cobros ni suscripciones dentro de la aplicación.',
      'Si en etapas posteriores con backend se incorporasen suscripciones, planes prémium o servicios pagos, se publicarán previamente sus precios transparentes en pesos argentinos u otra moneda aplicable, condiciones de renovación, baja inmediata y el derecho de revocación de aceptación dentro de los 10 días corridos previsto por la Ley N° 24.240 de Defensa del Consumidor.',
    ],
  },
  {
    id: 'propiedad-intelectual-y-garantias',
    heading: '8. Propiedad intelectual, fuentes científicas y limitación de responsabilidad',
    paragraphs: [
      `La arquitectura de software, interfaz, adaptaciones de tablas, textos educativos y código original pertenecen a ${LEGAL_METADATA.titular}, mientras que los conjuntos de datos nutricionales públicos y bibliotecas libres mantienen sus respectivas licencias y atribución en la pestaña «Fuentes y licencias».`,
      `${LEGAL_NON_AFFILIATION_NOTICE}`,
      'La aplicación se ofrece «tal cual» («AS-IS») y «según disponibilidad». Dado que los datos residen en el almacenamiento local del navegador sin copias de respaldo remotas, no garantizamos la preservación frente a borrado de caché, falla del dispositivo o desinstalación. En la máxima medida admitida por la ley argentina, el titular no responde por daños indirectos, pérdida de datos locales ni decisiones alimentarias adoptadas sin supervisión profesional.',
    ],
  },
  {
    id: 'ley-aplicable-jurisdiccion',
    heading: '9. Modificaciones, ley aplicable y jurisdicción',
    paragraphs: [
      `Podemos actualizar estos Términos para reflejar mejoras técnicas o futuros cambios normativos o de servicio; la fecha de última actualización figura al inicio de esta vista. Para consultas o notificaciones escribí a ${LEGAL_METADATA.email}.`,
      'Estos Términos se rigen por las leyes de la República Argentina. Toda controversia derivada del uso de la aplicación se someterá a los tribunales ordinarios competentes de la Ciudad de Córdoba, Provincia de Córdoba, República Argentina, salvo los supuestos en que las normas de orden público de defensa del consumidor dispongan otro fuero aplicable.',
    ],
  },
];

export const LEGAL_PRIVACY_SECTIONS: readonly LegalSectionItem[] = [
  {
    id: 'responsable-y-principio',
    heading: '1. Responsable y enfoque de privacidad local-first',
    paragraphs: [
      `El responsable de la aplicación es ${LEGAL_METADATA.titular}, con domicilio en ${LEGAL_METADATA.jurisdiccion} y correo ${LEGAL_METADATA.email}.`,
      'En esta versión sin servidor, Calculadora Nutricional prioriza el principio de minimización de datos: todos los perfiles, fechas de nacimiento, medidas corporales, comidas diarias, metas VDR%, alimentos creados y comidas guardadas se procesan y almacenan exclusivamente en tu propio navegador (localStorage). No operamos base de datos en la nube ni recibimos copia de lo que cargás.',
    ],
  },
  {
    id: 'datos-procesados-localmente',
    heading: '2. Qué información cargás localmente (incluidos datos de salud)',
    paragraphs: [
      'Conforme la Ley N° 25.326 de la República Argentina y los estándares del RGPD (art. 9), la información sobre alimentación, peso, talla, edad y metas nutricionales puede considerarse dato sensible relativo a la salud cuando se asocia a una persona identificable.',
    ],
    bullets: [
      'Perfiles locales: nombre o alias visual (sin obligación de usar apellido ni DNI), emoji avatar y campos opcionales de fecha de nacimiento, edad calculada, altura en cm y peso en kg.',
      'Seguimiento nutricional: alimentos, porciones en gramos o mililitros, aportes manuales y fechas locales del calendario de comidas.',
      'Preferencias y catálogos propios: metas de 50 nutrientes editables, distribución porcentual entre las 4 comidas, alimentos creados y comidas combinadas.',
      'Simulación temporal en VDR%: los selectores rápidos de edad, sexo biológico, actividad física (PAL) y antropometría de referencia funcionan en memoria mientras usás la calculadora y no alteran tu perfil guardado a menos que guardes los cambios.',
    ],
  },
  {
    id: 'sin-cookies-ni-rastreo',
    heading: '3. Ausencia de cookies de rastreo, analítica o publicidad',
    paragraphs: [
      'Calculadora Nutricional no instala cookies publicitarias, píxeles de seguimiento, SDKs de terceros para perfilado comercial ni servicios de analítica comportamental.',
      'No vendemos, alquilamos ni cedemos datos a terceros. Los recursos de tipografía e íconos y la base de datos alimentaria de inicio se encuentran empaquetados dentro de la aplicación para funcionar sin enviar tus ingestas a APIs externas.',
    ],
  },
  {
    id: 'enlaces-externos-y-compartir',
    heading: '4. Enlaces externos verificados y portapapeles',
    paragraphs: [
      'Las secciones «Personalizar VDR%» y «Wiki de Nutrición» muestran enlaces HTTPS hacia organismos científicos públicos y sociedades académicas (por ejemplo NASEM, NIH, USDA, OMS o EFSA). Todos se abren en una pestaña independiente con atributos de seguridad (rel="noopener noreferrer") y sin envío de tus datos locales; al visitarlos aplican sus propias políticas de privacidad.',
      'Cuando pulsás «Compartir», el navegador copia un resumen en texto plano al portapapeles de tu dispositivo únicamente por tu acción directa.',
    ],
  },
  {
    id: 'control-conservacion-eliminacion',
    heading: '5. Control, conservación y borrado inmediato',
    paragraphs: [
      'Conservás el control absoluto de tus datos en el dispositivo. Podés modificar cualquier campo de tu perfil, vaciar las comidas desde «Ajustes → Vaciar todas las comidas», borrar alimentos o comidas propias, eliminar perfiles individuales o limpiar el almacenamiento del sitio desde la configuración de tu navegador con efecto inmediato e irreversible.',
    ],
  },
  {
    id: 'menores-privacidad',
    heading: '6. Privacidad de menores de edad',
    paragraphs: [
      'Al no contar con registro ni servidores propios, no recolectamos datos personales de menores de 13 años. Si una persona adulta crea localmente un perfil infantil para cálculo orientativo familiar o pediátrico, dicho perfil queda bajo su exclusiva administración y custodia en el dispositivo.',
    ],
  },
  {
    id: 'derechos-ley-25326-aaip',
    heading: '7. Derechos de las personas titulares de datos (Ley 25.326 / AAIP y RGPD)',
    paragraphs: [
      `Podés ejercer tus derechos de acceso, rectificación, actualización, supresión u oposición escribiendo a ${LEGAL_METADATA.email}. Dado que actualmente la aplicación no almacena tus registros nutricionales en servidores propios, la visualización, edición y supresión directa dentro de tu navegador satisfacen en tiempo real tales facultades.`,
      'En cumplimiento de la normativa argentina vigente: «El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326. La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA (AAIP), Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que se interpongan con relación al incumplimiento de las normas sobre protección de datos personales.»',
    ],
  },
  {
    id: 'evolucion-backend-privacidad',
    heading: '8. Cambios futuros ante integración de backend',
    paragraphs: [
      'En caso de habilitar sincronización en la nube, cuentas autenticadas o pagos en futuras versiones, actualizaremos esta Política especificando los servidores, subencargados tecnológicos, medidas de cifrado, plazos de conservación y solicitaremos tu consentimiento explícito antes de transferir cualquier dato fuera de tu dispositivo.',
    ],
  },
];

export const LEGAL_SOURCES_ATTRIBUTIONS: readonly LegalSourceAttribution[] = [
  {
    id: 'usda-fdc',
    category: 'alimentos',
    name: 'USDA FoodData Central (SR Legacy & Foundation Foods)',
    role: 'Base primaria de composición para alimentos empaquetados (energía, macros, aminoácidos, ácidos grasos, vitaminas y minerales).',
    license: 'Dominio público (CC0 1.0 / USDA ARS)',
    url: 'https://fdc.nal.usda.gov/',
  },
  {
    id: 'usda-fda-ods-iodine',
    category: 'alimentos',
    name: 'USDA, FDA & NIH-ODS Iodine Database (Release 4)',
    role: 'Determinaciones analíticas de contenido de yodo en alimentos cuando faltan en las fichas FDC estándar.',
    license: 'Dominio público (Gobierno de EE. UU.)',
    url: 'https://www.ars.usda.gov/northeast-area/beltsville-md-bhnrc/beltsville-human-nutrition-research-center/methods-and-application-of-food-composition-laboratory/mafcl-site-pages/iodine/',
  },
  {
    id: 'uk-cofid',
    category: 'alimentos',
    name: 'UK CoFID / McCance & Widdowson (SACN / PHE / GOV.UK)',
    role: 'Datos complementarios de cloruro y biotina en alimentos alineados por humedad y proteína (±5 %), además de literatura revisada por pares (Lenders 2009, Staggs 2004, Laidlaw 1990, Clements & Darnell 1980, Kaneko 2014).',
    license: 'Open Government Licence v3.0 (UK)',
    url: 'https://www.gov.uk/government/publications/sacn-carbohydrates-and-health-report',
  },
  {
    id: 'dri-tables-open',
    category: 'referencias',
    name: 'NASEM / Health Canada — Tablas DRI oficiales abiertas (RDA, AI, AMDR, UL)',
    role: 'Tablas públicas consolidadas por grupo etario y sexo para vitaminas, minerales, aminoácidos y macronutrientes en población general sana.',
    license: 'Consulta pública oficial (Open Government Canada / NASEM)',
    url: 'https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables.html',
  },
  {
    id: 'nasem-dri-eer',
    category: 'referencias',
    name: 'NASEM 2023 — Ecuaciones EER (Capítulo 5 en línea)',
    role: 'Ecuaciones EER 2023 por edad, sexo, peso, talla y actividad física (PAL) para los 10 tramos etarios.',
    license: 'Lectura gratuita en línea / cita académica oficial (sin afiliación)',
    url: 'https://www.nationalacademies.org/read/26818/chapter/7',
  },
  {
    id: 'nasem-sodium-potassium',
    category: 'referencias',
    name: 'NASEM 2019 — DRI de Sodio y Potasio (Resumen en línea AI y CDRR)',
    role: 'Referencia de evaluación en doble banda saludable para Sodio (Na) entre Ingesta Adecuada (AI) y reducción de riesgo crónico (CDRR).',
    license: 'Lectura gratuita en línea / cita académica oficial',
    url: 'https://www.nationalacademies.org/read/25353/chapter/2',
  },
  {
    id: 'efsa-drvs',
    category: 'referencias',
    name: 'EFSA — DRV Finder interactivo y Límites UL 2023–2024',
    role: 'Buscador europeo de valores de referencia (DRVs), EPA + DHA, cafeína y límites superiores conservadores (UL).',
    license: 'CC BY 4.0 (European Food Safety Authority)',
    url: 'https://multimedia.efsa.europa.eu/drvs/index.htm',
  },
  {
    id: 'who-2023',
    category: 'referencias',
    name: 'OMS (WHO) 2023 — Guías de carbohidratos, azúcares libres y fibra',
    role: 'Criterios poblacionales de fibra dietética por edad y límite orientativo de azúcares libres (<10 % E).',
    license: 'Uso informativo / atribución OMS',
    url: 'https://www.who.int/publications/i/item/9789240073593',
  },
  {
    id: 'who-2023-fats',
    category: 'referencias',
    name: 'OMS (WHO) 2023 — Guías de grasas saturadas y grasas trans',
    role: 'Límites poblacionales de grasas saturadas (<10 % E) y grasas trans (<1 % E) para prevención cardiovascular.',
    license: 'Uso informativo / atribución OMS',
    url: 'https://www.who.int/publications/i/item/9789240073630',
  },
  {
    id: 'nutriwiki-societies',
    category: 'referencias',
    name: 'Sociedades científicas citadas en Wiki de Nutrición',
    role: 'Material educativo de lectura y contraste en fichas nutricionales: AHA, ADA, ESPEN, KDIGO, ATA, Harvard T.H. Chan, Linus Pauling Institute, DGA y AESAN.',
    license: 'Solo consulta divulgativa con enlaces oficiales verificados',
    url: 'https://nutritionsource.hsph.harvard.edu/',
  },
  {
    id: 'angular-stack',
    category: 'software',
    name: 'Angular 21, Tailwind CSS y TypeScript',
    role: 'Marco principal de interfaz zoneless, compilación web y sistema visual adaptable.',
    license: 'Licencia MIT',
  },
  {
    id: 'chartjs-sortable-emojibase',
    category: 'software',
    name: 'Chart.js, SortableJS, Motion y Emojibase ES (v18)',
    role: 'Gráficos de macronutrientes, reordenamiento táctil de perfiles, transiciones y catálogo local de emojis en español.',
    license: 'Licencia MIT (Emojibase incluye datos Unicode bajo licencia Unicode)',
  },
  {
    id: 'google-fonts-icons',
    category: 'software',
    name: 'Google Sans Flex y Material Symbols Outlined',
    role: 'Tipografía de lectura con cifras tabulares e iconografía vectorial empaquetada localmente.',
    license: 'SIL Open Font License 1.1 / Apache License 2.0',
  },
];

export const LEGAL_ALLOWED_SOURCE_DOMAINS: readonly string[] = [
  'fdc.nal.usda.gov',
  'www.ars.usda.gov',
  'www.nal.usda.gov',
  'www.gov.uk',
  'www.canada.ca',
  'www.nationalacademies.org',
  'multimedia.efsa.europa.eu',
  'www.efsa.europa.eu',
  'www.who.int',
  'nutritionsource.hsph.harvard.edu',
];

export function isSafeLegalUrl(url: string | undefined): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    return LEGAL_ALLOWED_SOURCE_DOMAINS.some((allowed) => host === allowed);
  } catch {
    return false;
  }
}
