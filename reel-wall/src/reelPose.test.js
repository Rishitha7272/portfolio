import test from 'node:test';
import assert from 'node:assert/strict';
import { reelPose, sceneAt, dealProgress, norm360, COLLAPSED, EXPANDED } from './reelPose.js';

const close = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} is not close to ${b}`);
const S = { ...COLLAPSED, order: 0 };
const ANGLES = [-180, -120, -90, -45, 0, 30, 90, 150, 180, 270, 540];

test('ring geometry once fully dealt', () => {
  let p = reelPose(0, 1, S);
  close(p.x, 0); close(p.z, -460); close(p.yaw % 360, 0);
  p = reelPose(90, 1, S);
  close(p.x, -460); close(p.z, 0);
  p = reelPose(-90, 1, S);
  close(p.x, 460); close(p.z, 0);
  p = reelPose(180, 1, S);
  close(p.x, 0); close(p.z, 460); close(p.yaw, 180);
});

test('formation 0: every card sits in the one stack at the front, invisible', () => {
  for (const a of ANGLES) {
    const p = reelPose(a, 0, COLLAPSED);
    close(p.x, 0); close(p.z, 460); assert.equal(p.appear, 0);
  }
});

test('formation 1: every card is dealt, visible, and has no vertical offset', () => {
  for (const a of ANGLES) {
    const p = reelPose(a, 1, COLLAPSED);
    assert.equal(p.appear, 1); close(p.y, 0);
  }
});

test('the deal travels around the ring in angle order', () => {
  const early = dealProgress(0, 0.5), mid = dealProgress(0.5, 0.5), late = dealProgress(1, 0.5);
  assert.ok(early > mid && mid > late);
  const order = [0, 0.25, 0.5, 0.75].map((o) => reelPose(0, 0.4, { ...COLLAPSED, order: o }).appear);
  for (let i = 1; i < order.length; i++) assert.ok(order[i] <= order[i - 1]);
});

test('each swing is ease-out cubic: past halfway at half time, and never going backwards', () => {
  assert.ok(dealProgress(0, 0.2) > 0.5 && dealProgress(0, 0.2) < 1); // order 0: raw = .5
  close(dealProgress(0, 0.2), 0.875);
  let prev = 0;
  for (let f = 0; f <= 1; f += 0.05) { const v = dealProgress(0.4, f); assert.ok(v >= prev); prev = v; }
});

test('behindCamera: false everywhere when collapsed, true near the camera when expanded', () => {
  for (let a = -180; a <= 180; a += 15) assert.equal(reelPose(a, 1, { ...EXPANDED, ...COLLAPSED, order: 0 }).behindCamera, false);
  const E = { ...EXPANDED, order: 0 };
  assert.equal(reelPose(180, 1, E).behindCamera, true);
  assert.equal(reelPose(-150, 1, E).behindCamera, true);
  assert.equal(reelPose(120, 1, E).behindCamera, true);
  for (const a of [0, 30, -60, 90, -90]) assert.equal(reelPose(a, 1, E).behindCamera, false);
});

test('sceneAt interpolates every value and clamps', () => {
  assert.deepEqual(sceneAt(0), COLLAPSED);
  assert.deepEqual(sceneAt(1), EXPANDED);
  assert.deepEqual(sceneAt(-3), COLLAPSED);
  assert.deepEqual(sceneAt(9), EXPANDED);
  const m = sceneAt(0.5);
  close(m.radius, 1130); close(m.tilt, -11); close(m.roll, -10); close(m.perspective, 725); close(m.scale, 1.41);
});

test('angles wrap and scale passes through', () => {
  const a = reelPose(540, 1, S), b = reelPose(180, 1, S), c = reelPose(-180, 1, S);
  close(a.x, b.x); close(a.z, b.z); close(c.z, b.z);
  assert.equal(reelPose(10, 1, { ...S, scale: 2.3 }).scale, 2.3);
  assert.equal(norm360(-90), 270);
});

test('pure: same input, same output, scene untouched', () => {
  const scene = Object.freeze({ ...COLLAPSED, order: 0.3 });
  assert.deepEqual(reelPose(75, 0.6, scene), reelPose(75, 0.6, scene));
});
