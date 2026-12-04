import test from 'node:test';
import assert from 'node:assert/strict';
import { clampGraphZoom, computeGraphFitView } from '../src/app/components/openwiki-modal/openwiki-graph-fit';

test('clampGraphZoom allows portrait-mobile zoom-out down to 0.22 and caps at 3.5', () => {
  assert.equal(clampGraphZoom(0.1), 0.22);
  assert.equal(clampGraphZoom(0.315), 0.315);
  assert.equal(clampGraphZoom(5), 3.5);
  assert.equal(clampGraphZoom(Number.NaN), 1);
});

test('computeGraphFitView centers shifted graph bounding box around viewBox origin', () => {
  const nodes = [
    { x: 180, y: 80, radius: 22 },
    { x: 380, y: 80, radius: 12 },
    { x: 280, y: 240, radius: 12 },
  ];

  // Bounds: x in [158, 392] -> cx = 275, width = 234 (+28 = 262)
  //         y in [58, 252]  -> cy = 155, height = 194 (+28 = 222)
  const fit = computeGraphFitView(nodes, 900, 580);
  assert.equal(fit.zoom, 1);

  const cx = (158 + 392) / 2;
  const cy = (58 + 252) / 2;
  const screenX = fit.panX + cx * fit.zoom;
  const screenY = fit.panY + cy * fit.zoom;

  // Horizontal center must land on 0; vertical center sits slightly above 0 for bottom labels
  assert.ok(Math.abs(screenX) < 0.05);
  assert.ok(screenY <= 0 && screenY >= -15);
});

test('computeGraphFitView scales wide settled graphs to fit completely inside narrow mobile portrait stages', () => {
  const wideGraph = [
    { x: -420, y: -260, radius: 12 },
    { x: 430, y: 290, radius: 12 },
    { x: 40, y: 10, radius: 22 },
  ];

  const mobileW = 390;
  const mobileH = 540;
  const fit = computeGraphFitView(wideGraph, mobileW, mobileH);

  assert.ok(fit.zoom < 0.5, `Expected mobile fit zoom < 0.5, got ${fit.zoom}`);

  // Verify every node circle edge sits inside [0, mobileW] x [0, mobileH]
  for (const n of wideGraph) {
    const sxMin = mobileW / 2 + fit.panX + (n.x - n.radius) * fit.zoom;
    const sxMax = mobileW / 2 + fit.panX + (n.x + n.radius) * fit.zoom;
    const syMin = mobileH / 2 + fit.panY + (n.y - n.radius) * fit.zoom;
    const syMax = mobileH / 2 + fit.panY + (n.y + n.radius) * fit.zoom;
    assert.ok(sxMin >= 20 && sxMax <= mobileW - 20, `Horizontal overflow: [${sxMin}, ${sxMax}]`);
    assert.ok(syMin >= 15 && syMax <= mobileH - 20, `Vertical overflow: [${syMin}, ${syMax}]`);
  }

  // Fullscreen desktop stage can expand compact graphs up to maxAutoZoom (1.28)
  const compact = [
    { x: -180, y: -150, radius: 12 },
    { x: 180, y: 150, radius: 12 },
  ];
  const fsFit = computeGraphFitView(compact, 1440, 820, 1.28);
  assert.equal(fsFit.zoom, 1.28);
});
