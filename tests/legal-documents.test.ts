import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSafeLegalUrl,
  LEGAL_LOCAL_STORAGE_KEYS,
  LEGAL_METADATA,
  LEGAL_NON_AFFILIATION_NOTICE,
  LEGAL_PRIVACY_SECTIONS,
  LEGAL_SOURCES_ATTRIBUTIONS,
  LEGAL_TABS,
  LEGAL_TERMS_SECTIONS,
  LEGAL_VDR_HEALTHY_POPULATION_NOTICE,
} from '../src/app/data/legal-documents.data';

test('LEGAL_METADATA reflects titular, contact email, Cordoba jurisdiction, and free local-first mode', () => {
  assert.equal(LEGAL_METADATA.appName, 'Calculadora Nutricional');
  assert.equal(LEGAL_METADATA.titular, 'Agustín Alejandro Díaz');
  assert.equal(LEGAL_METADATA.email, 'calculadoranutricional@gmail.com');
  assert.equal(LEGAL_METADATA.ciudad, 'Córdoba');
  assert.equal(LEGAL_METADATA.pais, 'Argentina');
  assert.equal(LEGAL_METADATA.jurisdiccion, 'Córdoba, Provincia de Córdoba, República Argentina');
  assert.match(LEGAL_METADATA.modalidadActual, /Gratuita/i);
  assert.match(LEGAL_METADATA.modalidadActual, /localStorage/);
});

test('LEGAL_TABS and LEGAL_LOCAL_STORAGE_KEYS match the 3 tabs and exact 5 storage keys', () => {
  assert.deepEqual(
    LEGAL_TABS.map((t) => t.id),
    ['terminos', 'privacidad', 'fuentes'],
  );

  assert.deepEqual(
    LEGAL_LOCAL_STORAGE_KEYS.map((item) => item.key),
    [
      'calculadora_nutricional_state_v2',
      'calculadora_nutricional_state_v1',
      'calculadora_nutricional_custom_foods_v1',
      'calculadora_nutricional_custom_meals_v1',
      'emojibase_es_18_0_0_local_v1',
    ],
  );
});

test('LEGAL_TERMS_SECTIONS cover non-SaMD, healthy-population VDR scope, pediatrics, B2B, Ley 24.240, and OpenFoodFacts clarification', () => {
  const fullTerms = LEGAL_TERMS_SECTIONS.map(
    (s) => `${s.heading}\n${s.paragraphs.join('\n')}\n${(s.bullets ?? []).join('\n')}`,
  ).join('\n');

  assert.equal(LEGAL_TERMS_SECTIONS.length, 9);
  assert.match(fullTerms, /no-SaMD/i);
  assert.match(fullTerms, /población sana/i);
  assert.match(fullTerms, /embarazo/i);
  assert.match(fullTerms, /lactancia/i);
  assert.match(fullTerms, /alto rendimiento/i);
  assert.match(fullTerms, /menores de 13 años/i);
  assert.match(fullTerms, /0–6 meses/);
  assert.match(fullTerms, /OpenFoodFacts/);
  assert.match(fullTerms, /profesionales matriculados/i);
  assert.match(fullTerms, /Ley N° 24\.240/);
  assert.match(fullTerms, /10 días corridos/);
  assert.match(fullTerms, /Ciudad de Córdoba, Provincia de Córdoba, República Argentina/);
});

test('LEGAL_PRIVACY_SECTIONS cover local-first storage, health data sensitivity, Ley 25.326 AAIP clause, and RGPD art. 9', () => {
  const fullPrivacy = LEGAL_PRIVACY_SECTIONS.map(
    (s) => `${s.heading}\n${s.paragraphs.join('\n')}\n${(s.bullets ?? []).join('\n')}`,
  ).join('\n');

  assert.equal(LEGAL_PRIVACY_SECTIONS.length, 8);
  assert.match(fullPrivacy, /localStorage/);
  assert.match(fullPrivacy, /Ley N° 25\.326/);
  assert.match(fullPrivacy, /RGPD \(art\. 9\)/);
  assert.match(fullPrivacy, /AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA \(AAIP\)/);
  assert.match(fullPrivacy, /artículo 14, inciso 3 de la Ley N° 25\.326/);
  assert.match(fullPrivacy, /consentimiento explícito/);
});

test('VDR healthy population notice, non-affiliation notice, and external HTTPS URLs are safe and accurate', () => {
  assert.match(LEGAL_VDR_HEALTHY_POPULATION_NOTICE, /población general sana/i);
  assert.match(LEGAL_VDR_HEALTHY_POPULATION_NOTICE, /sin afiliación ni respaldo oficial/i);
  assert.match(LEGAL_NON_AFFILIATION_NOTICE, /Agustín Alejandro Díaz/);
  assert.match(LEGAL_NON_AFFILIATION_NOTICE, /OpenFoodFacts/);

  const categories = new Set(LEGAL_SOURCES_ATTRIBUTIONS.map((s) => s.category));
  assert.deepEqual([...categories].sort(), ['alimentos', 'referencias', 'software']);

  for (const source of LEGAL_SOURCES_ATTRIBUTIONS) {
    if (source.url !== undefined) {
      assert.equal(
        isSafeLegalUrl(source.url),
        true,
        `Invalid URL in source ${source.id}: ${source.url}`,
      );
    }
  }

  assert.equal(isSafeLegalUrl('https://fdc.nal.usda.gov/'), true);
  assert.equal(isSafeLegalUrl('https://untrusted-domain.example/'), false);
  assert.equal(isSafeLegalUrl('https://user@fdc.nal.usda.gov/'), false);
  assert.equal(isSafeLegalUrl('http://fdc.nal.usda.gov/'), false);
  assert.equal(isSafeLegalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeLegalUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeLegalUrl(''), false);
  assert.equal(isSafeLegalUrl(undefined), false);
});
