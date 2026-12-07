const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { HysteresisService } = require('../../apps/api/src/modules/alerts/hysteresis.service');

describe('HysteresisService anti-flapping and cleanup', () => {
  it('triggers only after consecutive breaches and caps count to threshold', () => {
    const svc = new HysteresisService();
    assert.equal(svc.shouldTrigger('node-1', true, 3), false);
    assert.equal(svc.shouldTrigger('node-1', true, 3), false);
    assert.equal(svc.shouldTrigger('node-1', true, 3), true);
    assert.equal(svc.shouldTrigger('node-1', true, 3), true);
    assert.equal(svc.flappingTracker.get('node-1'), 3);
  });

  it('decays and deletes zeroed entries on recovery and handles invalid targetId', () => {
    const svc = new HysteresisService();
    assert.equal(svc.shouldTrigger('', true, 1), false);
    svc.shouldTrigger('node-2', true, 2);
    assert.equal(svc.shouldTrigger('node-2', false, 2), false);
    assert.equal(svc.flappingTracker.has('node-2'), false);
  });
});
