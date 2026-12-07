import test from 'node:test';
import assert from 'node:assert/strict';
import { NUTRIENTES_PLANOS } from '../src/app/data/nutrients.data';
import {
  calcularEerNasem2023,
  detectarExcesosUl,
  esUrlFuenteVdrSegura,
  FUENTES_OFICIALES_VDR,
  generarRecomendacionVdrOficial,
  GRUPOS_ETARIOS_OFICIALES,
  mapearEdadAGrupoEtario,
  NIVELES_PAL_OFICIALES,
  obtenerCdrrSodioPorGrupo,
  obtenerLimitesUlConservadores,
  SexoBiologico,
  usaPalParaCalculo,
} from '../src/app/utils/vdr-referencias.utils';

test('vdr-referencias covers all 10 NASEM life stages x 2 sexes and maps 1:1 to 50 editable nutrients', () => {
  assert.equal(GRUPOS_ETARIOS_OFICIALES.length, 10);
  assert.equal(NIVELES_PAL_OFICIALES.length, 4);
  assert.ok(FUENTES_OFICIALES_VDR.length >= 8);
  const fuentesById = new Map(FUENTES_OFICIALES_VDR.map((f) => [f.id, f]));
  for (const fuente of FUENTES_OFICIALES_VDR) {
    assert.equal(
      esUrlFuenteVdrSegura(fuente.url),
      true,
      `Fuente no permitida: ${fuente.id} -> ${fuente.url}`,
    );
    assert.equal(fuente.url.includes('Health_Information'), false);
  }
  assert.equal(esUrlFuenteVdrSegura('https://example.com/fake-dri'), false);
  assert.equal(esUrlFuenteVdrSegura('https://user@www.who.int/'), false);
  assert.match(fuentesById.get('efsa-drv-finder')?.url ?? '', /\/drvs\/index\.htm$/);
  assert.match(fuentesById.get('who-2023-carbs')?.url ?? '', /9789240073593$/);
  assert.match(fuentesById.get('who-2023-fats')?.url ?? '', /9789240073630$/);

  const editables = NUTRIENTES_PLANOS.filter((n) => n.nombre !== 'Sólidos totales');
  assert.equal(editables.length, 50);

  const sexos: SexoBiologico[] = ['masculino', 'femenino'];
  for (const grupo of GRUPOS_ETARIOS_OFICIALES) {
    for (const sexo of sexos) {
      const rec = generarRecomendacionVdrOficial({
        grupoId: grupo.id,
        sexo,
        pal: 'poco_activo',
      });

      assert.equal(Object.hasOwn(rec.valores, 'Sólidos totales'), false);
      assert.ok(rec.eerKcal >= 400);

      for (const n of editables) {
        // Menores de 2 años: OMS omite topes de grasas saturadas y trans para no penalizar leche materna
        if (rec.edadCalculo < 2 && (n.nombre === 'Grasas saturadas' || n.nombre === 'Grasas trans')) {
          assert.equal(Object.hasOwn(rec.valores, n.nombre), false);
          continue;
        }
        assert.equal(
          Object.hasOwn(rec.valores, n.nombre),
          true,
          `Falta ${n.nombre} en ${grupo.id}/${sexo}`,
        );
        const val = rec.valores[n.nombre];
        assert.ok(typeof val === 'number' && Number.isFinite(val) && val >= 0);
      }

      // Todos los UL conservadores deben ser >= RDA/AI oficial del mismo grupo/sexo
      for (const [nut, ul] of Object.entries(rec.ulConservadores)) {
        const metaOficial = rec.valores[nut];
        assert.ok(
          typeof metaOficial === 'number' && ul >= metaOficial,
          `UL de ${nut} (${ul}) < RDA/AI (${metaOficial}) en ${grupo.id}/${sexo}`,
        );
      }
    }
  }
});

test('calcularEerNasem2023 computes exact NASEM 2023 EER values across infants, children, teens, and adults', () => {
  // Adulto masculino 25y, 70 kg, 177 cm, poco activo:
  // 581.47 - 10.83*25 + 8.3*177 + 14.94*70 = 581.47 - 270.75 + 1469.1 + 1045.8 = 2825.62 -> 2826 kcal
  const eerHombre = calcularEerNasem2023({
    grupoId: '19-30y',
    sexo: 'masculino',
    pal: 'poco_activo',
    pesoKg: 70,
    tallaCm: 177,
    edadAnios: 25,
  });
  assert.equal(eerHombre, 2826);

  const eerHombreMuyActivo = calcularEerNasem2023({
    grupoId: '19-30y',
    sexo: 'masculino',
    pal: 'muy_activo',
    pesoKg: 70,
    tallaCm: 177,
    edadAnios: 25,
  });
  assert.ok(eerHombreMuyActivo > eerHombre);

  // Mujer 35y, 57 kg, 163 cm, inactiva:
  // 584.9 - 7.01*35 + 5.72*163 + 11.71*57 = 584.9 - 245.35 + 932.36 + 667.47 = 1939.38 -> 1939 kcal
  const eerMujer = calcularEerNasem2023({
    grupoId: '31-50y',
    sexo: 'femenino',
    pal: 'inactivo',
    pesoKg: 57,
    tallaCm: 163,
    edadAnios: 35,
  });
  assert.equal(eerMujer, 1939);

  // Adolescente mujer 14-18y incluye +20 kcal/día de crecimiento (Tabla 5-15 NASEM 2023)
  const eerTeenF = calcularEerNasem2023({
    grupoId: '14-18y',
    sexo: 'femenino',
    pal: 'activo',
    pesoKg: 54,
    tallaCm: 162,
    edadAnios: 16,
  });
  assert.equal(
    eerTeenF,
    Math.round(-189.55 - 22.25 * 16 + 11.74 * 162 + 18.34 * 54 + 20),
  );

  // Lactante 0-6m usa ecuación <3y + 50 kcal crecimiento (ignora PAL)
  const eerBebe = calcularEerNasem2023({
    grupoId: '0-6m',
    sexo: 'masculino',
    pal: 'muy_activo',
    pesoKg: 6,
    tallaCm: 62,
    edadAnios: 0,
  });
  assert.equal(
    eerBebe,
    Math.round(-716.45 - 1.0 * 0.25 + 17.82 * 62 + 15.06 * 6 + 50),
  );
});

test('mapearEdadAGrupoEtario, usaPalParaCalculo, and obtenerCdrrSodioPorGrupo handle edge cases safely', () => {
  assert.equal(mapearEdadAGrupoEtario(null), '19-30y');
  assert.equal(mapearEdadAGrupoEtario(undefined), '19-30y');
  assert.equal(mapearEdadAGrupoEtario(0), '0-6m');
  assert.equal(mapearEdadAGrupoEtario(2), '1-3y');
  assert.equal(mapearEdadAGrupoEtario(6), '4-8y');
  assert.equal(mapearEdadAGrupoEtario(12), '9-13y');
  assert.equal(mapearEdadAGrupoEtario(16), '14-18y');
  assert.equal(mapearEdadAGrupoEtario(25), '19-30y');
  assert.equal(mapearEdadAGrupoEtario(42), '31-50y');
  assert.equal(mapearEdadAGrupoEtario(65), '51-70y');
  assert.equal(mapearEdadAGrupoEtario(80), '70+y');

  assert.equal(usaPalParaCalculo('0-6m', 0), false);
  assert.equal(usaPalParaCalculo('7-12m', 0), false);
  assert.equal(usaPalParaCalculo('1-3y', 2), false);
  assert.equal(usaPalParaCalculo('1-3y', 3), true);
  assert.equal(usaPalParaCalculo('19-30y', 25), true);

  assert.equal(obtenerCdrrSodioPorGrupo('0-6m'), null);
  assert.equal(obtenerCdrrSodioPorGrupo('1-3y'), 1200);
  assert.equal(obtenerCdrrSodioPorGrupo('4-8y'), 1500);
  assert.equal(obtenerCdrrSodioPorGrupo('9-13y'), 1800);
  assert.equal(obtenerCdrrSodioPorGrupo('19-30y'), 2300);
});

test('detectarExcesosUl flags nutrients exceeding conservative EFSA/NASEM ULs safely', () => {
  const uls = obtenerLimitesUlConservadores('19-30y', 'masculino');
  assert.equal(uls['Vitamina B6 (piridoxina)'], 12);
  assert.equal(uls['Selenio (Se)'], 255);

  const vdrConExceso = JSON.parse(
    '{"Vitamina B6 (piridoxina)":20,"Selenio (Se)":55,"__proto__":99999}',
  ) as Record<string, number>;
  const excesos = detectarExcesosUl(vdrConExceso, uls);
  assert.equal(Object.hasOwn(excesos, '__proto__'), false);
  assert.deepEqual(excesos['Vitamina B6 (piridoxina)'], { valor: 20, ul: 12 });
  assert.equal(Object.hasOwn(excesos, 'Selenio (Se)'), false);
});
