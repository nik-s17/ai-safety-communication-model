import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

// Exercise the exact standalone script pasted into a LessWrong widget.
const html = readFileSync(new URL('../dist/post.html', import.meta.url), 'utf8');
const [, math] = html.match(/<script id="model-math">([\s\S]*?)<\/script>/);
const { workAt, rateBounds } = vm.runInNewContext(math + '\n;({ workAt, rateBounds })');
const defaults = { rate: 0.25, gain: 2, loss: 0.5, multiplier: 1, halfwayGain: 0.5 };
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, actual + ' ≠ ' + expected);

test('the default is a two-group weighted mean at every pressure', () => {
  for (const d of [0, 0.07, 0.25, 0.5, 0.78, 1]) {
    const point = workAt(defaults, d);
    close(point.gained, d * 50);
    close(point.forgone, d * 37.5);
    close(point.net, d * 12.5);
    if (d > 0) close(point.breakEvenRate, 0.2);
  }
  assert.equal(workAt(defaults, 0).breakEvenRate, null);
});

test('changing the halfway assumption can make moderate pressure best while preserving both endpoints', () => {
  const settings = { ...defaults, halfwayGain: 0.75 };
  close(workAt(settings, 0).net, 0);
  close(workAt(settings, 0.5).net, 18.75);
  close(workAt(settings, 1).net, 12.5);
  close(workAt(settings, 0.25).net, 9.375);
  close(workAt(settings, 0.75).net, 15.625);
  const threshold = workAt(settings, 0.5).breakEvenRate;
  close(workAt(settings, 0.5, threshold).net, 0);
});

test('band edges include all outcomes between the allowed rates, including clipped and zero-width bands', () => {
  const [low, high] = rateBounds(defaults.rate, 0.1);
  close(workAt(defaults, 1, low).net, -12.5);
  close(workAt(defaults, 1, high).net, 37.5);
  for (const rate of [0, 0.25, 0.9, 1]) {
    for (const width of [0, 0.1, 1]) {
      const [left, right] = rateBounds(rate, width);
      assert.ok(0 <= left && left <= rate && rate <= right && right <= 1);
      if (!width) assert.equal(left, right);
      for (const midpoint of [0, 0.5, 1]) {
        const settings = { ...defaults, halfwayGain: midpoint };
        for (const d of [0, 0.5, 0.7, 1]) {
          assert.ok(workAt(settings, d, left).net <= workAt(settings, d, rate).net + 1e-9);
          assert.ok(workAt(settings, d, rate).net <= workAt(settings, d, right).net + 1e-9);
        }
      }
    }
  }
});

test('each group can dominate and an ineffective appeal can leave everyone tied', () => {
  assert.equal(workAt(defaults, 1, 0).net, -50);
  assert.equal(workAt(defaults, 1, 1).net, 200);
  assert.equal(workAt({ ...defaults, multiplier: 0 }, 1).breakEvenRate, 1);
  assert.equal(workAt({ ...defaults, loss: 0 }, 1).breakEvenRate, 0);
  const tie = workAt({ ...defaults, gain: 0, loss: 0 }, 1);
  assert.equal(tie.net, 0);
  assert.equal(tie.breakEvenRate, null);
});
