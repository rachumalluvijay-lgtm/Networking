const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const hysteresis = require('../../apps/api/src/modules/alerts/hysteresis.service');

describe('GeoNet HysteresisService', () => {
  beforeEach(() => hysteresis.reset());

  it('tracks consecutive breaches, cools down cleanly, and supports reset', () => {
    assert.equal(hysteresis.shouldTrigger('node-1', true, 3), false);
    assert.equal(hysteresis.shouldTrigger('node-1', true, 3), false);
    assert.equal(hysteresis.shouldTrigger('node-1', true, 3), true);
    assert.equal(hysteresis.getCount('node-1'), 3);

    hysteresis.shouldTrigger('node-1', false, 3);
    assert.equal(hysteresis.getCount('node-1'), 2);

    hysteresis.reset('node-1');
    assert.equal(hysteresis.getCount('node-1'), 0);
  });
});
