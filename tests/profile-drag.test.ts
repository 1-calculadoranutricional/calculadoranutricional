import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAnimatedScrollDelta,
  computeProfileDragStep,
  easeInOutQuad,
} from '../src/app/utils/profile-drag.utils';

const RECT_290 = { left: 10, right: 280, top: 48, bottom: 124 };

test('computeProfileDragStep triggers right scrollDirection even when pointer overshoots 290px drawer right edge', () => {
  const step = computeProfileDragStep({
    pointerX: 295,
    pointerY: 86,
    rect: RECT_290,
    scrollLeft: 0,
    maxScrollLeft: 134,
    isOverTrash: false,
  });

  assert.equal(step.inVerticalCorridor, true);
  assert.equal(step.nearEdge, true);
  assert.equal(step.scrollDirection, 1);
  assert.equal(step.edgeDirection, 1);
  assert.equal(computeAnimatedScrollDelta(step.scrollDirection, 0, 134, 64), 64);
});

test('computeProfileDragStep triggers left scrollDirection when pointer reaches or overshoots left edge', () => {
  const step = computeProfileDragStep({
    pointerX: 4,
    pointerY: 86,
    rect: RECT_290,
    scrollLeft: 100,
    maxScrollLeft: 134,
    isOverTrash: false,
  });

  assert.equal(step.inVerticalCorridor, true);
  assert.equal(step.nearEdge, true);
  assert.equal(step.scrollDirection, -1);
  assert.equal(step.edgeDirection, -1);
  assert.equal(computeAnimatedScrollDelta(step.scrollDirection, 100, 134, 64), -64);
  assert.equal(computeAnimatedScrollDelta(step.scrollDirection, 24, 134, 64), -24);
});

test('computeProfileDragStep keeps edgeDirection=1 at maxScrollLeft while stopping scrollDirection', () => {
  const step = computeProfileDragStep({
    pointerX: 285,
    pointerY: 90,
    rect: RECT_290,
    scrollLeft: 134,
    maxScrollLeft: 134,
    isOverTrash: false,
  });

  assert.equal(step.scrollDirection, 0);
  assert.equal(step.edgeDirection, 1);
  assert.equal(step.nearEdge, true);
  assert.equal(computeAnimatedScrollDelta(step.scrollDirection, 134, 134, 64), 0);
});

test('computeProfileDragStep suppresses scrolling and edge snapping when over trash or outside vertical corridor', () => {
  const overTrash = computeProfileDragStep({
    pointerX: 285,
    pointerY: 86,
    rect: RECT_290,
    scrollLeft: 20,
    maxScrollLeft: 134,
    isOverTrash: true,
  });
  assert.equal(overTrash.scrollDirection, 0);
  assert.equal(overTrash.edgeDirection, 0);
  assert.equal(overTrash.nearEdge, false);

  const tooLow = computeProfileDragStep({
    pointerX: 285,
    pointerY: 165,
    rect: RECT_290,
    scrollLeft: 20,
    maxScrollLeft: 134,
    isOverTrash: false,
  });
  assert.equal(tooLow.scrollDirection, 0);
  assert.equal(tooLow.edgeDirection, 0);
  assert.equal(tooLow.inVerticalCorridor, false);
});

test('computeProfileDragStep remains idle in the center and easeInOutQuad matches quadratic curve', () => {
  const center = computeProfileDragStep({
    pointerX: 145,
    pointerY: 86,
    rect: RECT_290,
    scrollLeft: 40,
    maxScrollLeft: 134,
    isOverTrash: false,
  });

  assert.equal(center.inVerticalCorridor, true);
  assert.equal(center.nearEdge, false);
  assert.equal(center.scrollDirection, 0);
  assert.equal(center.edgeDirection, 0);

  assert.equal(easeInOutQuad(0), 0);
  assert.equal(easeInOutQuad(0.5), 0.5);
  assert.equal(easeInOutQuad(1), 1);
  assert.ok(easeInOutQuad(0.25) < 0.25);
  assert.ok(easeInOutQuad(0.75) > 0.75);
});
