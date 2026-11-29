import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

// Exercise the exact standalone script pasted into a LessWrong widget.
const html = readFileSync(new URL('../dist/post.html', import.meta.url), 'utf8');
const [, math] = html.match(/<script id="model-math">([\s\S]*?)<\/script>/);
const { workAt, rateBounds, impactMultiplier } = vm.runInNewContext(math + '\n;({ workAt, rateBounds, impactMultiplier })');
const defaults = { rate: 0.25, extraPerTen: 2, keptPerTen: 8, multiplier: 2, halfwayGain: 0.5 };
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, actual + ' ≠ ' + expected);

test('logarithmic control covers two decades and uses the displayed multiplier', () => {
  assert.equal(impactMultiplier(0), 1);
  assert.equal(impactMultiplier(0.301), 2);
  assert.equal(impactMultiplier(1), 10);
  assert.equal(impactMultiplier(2), 100);
  for (const position of [0.2, 0.5, 0.73]) {
    close(impactMultiplier(position + 1), 10 * impactMultiplier(position));
  }
});

test('two extra and eight kept are measured against the impact of the original plans', () => {
  for (const d of [0, 0.07, 0.25, 0.5, 0.78, 1]) {
    const point = workAt(defaults, d);
    close(point.extraProjects, d * 5);
    close(point.lostProjects, d * 15);
    close(point.baselineImpact, 125);
    close(point.changeInImpact, -5 * d);
    close(point.netPercent, -4 * d);
    if (d > 0) {
      close(point.breakEvenRate, 1 / 3);
      close(point.breakEvenMultiplier, 3);
    }
  }
  assert.equal(workAt(defaults, 0).breakEvenRate, null);
  assert.equal(workAt(defaults, 0).breakEvenMultiplier, null);
});

test('the same project weight applies to both talks and can reverse the conclusion', () => {
  for (const [multiplier, netPercent] of [[1, -10], [3, 0], [10, 100 * 35 / 325], [100, 100 * 485 / 2575]]) {
    const s = { ...defaults, multiplier };
    const point = workAt(s, 1);
    close(point.netPercent, netPercent);
    close(workAt(s, 1, 1).netPercent, 20);
    close(workAt(s, 1, 0).netPercent, -20);
    close(workAt(s, 1, point.breakEvenRate).netPercent, 0);
    close(workAt({ ...s, multiplier: point.breakEvenMultiplier }, 1).netPercent, 0);
  }
});

test('an earlier response can favor moderate pressure, with both endpoints intact', () => {
  const s = { ...defaults, multiplier: 3, halfwayGain: 0.75 };
  for (const [pressure, change] of [[0, 0], [0.25, 1.25], [0.5, 2.5], [0.75, 1.25], [1, 0]]) {
    close(workAt(s, pressure).netPercent, change);
  }
});

test('band edges include all outcomes between the allowed rates, including clipped and zero-width bands', () => {
  const [low, high] = rateBounds(defaults.rate, 0.1);
  close(workAt(defaults, 1, low).netPercent, -100 * 11 / 115);
  close(workAt(defaults, 1, high).netPercent, 100 / 135);
  for (const rate of [0, 0.25, 0.9, 1]) {
    for (const width of [0, 0.1, 1]) {
      const [left, right] = rateBounds(rate, width);
      assert.ok(0 <= left && left <= rate && rate <= right && right <= 1);
      if (!width) assert.equal(left, right);
      for (const multiplier of [1, 2, 100]) {
        const settings = { ...defaults, multiplier, halfwayGain: 0.75 };
        for (const d of [0, 0.5, 0.7, 1]) {
          assert.ok(workAt(settings, d, left).netPercent <= workAt(settings, d, rate).netPercent + 1e-9);
          assert.ok(workAt(settings, d, rate).netPercent <= workAt(settings, d, right).netPercent + 1e-9);
        }
      }
    }
  }
});

test('no extras, all plans kept, and unchanged plans give defined results at every multiplier', () => {
  const lossOnly = workAt({ ...defaults, extraPerTen: 0 }, 1);
  assert.equal(lossOnly.breakEvenRate, 1);
  assert.equal(lossOnly.breakEvenMultiplier, null);
  assert.ok(lossOnly.netPercent < 0);
  const gainOnly = workAt({ ...defaults, keptPerTen: 10 }, 1);
  assert.equal(gainOnly.breakEvenRate, 0);
  assert.equal(gainOnly.breakEvenMultiplier, 0);
  const tie = workAt({ ...defaults, extraPerTen: 0, keptPerTen: 10, multiplier: 100 }, 1);
  assert.equal(tie.netPercent, 0);
  assert.equal(tie.breakEvenRate, null);
  assert.equal(tie.breakEvenMultiplier, null);
  close(workAt({ ...defaults, keptPerTen: 0 }, 1, 0).netPercent, -100);
  close(workAt({ ...defaults, extraPerTen: 20 }, 1, 1).netPercent, 200);
});
