const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const jitterFilter = require('../../apps/api/src/modules/locations/jitter.filter');

describe('GeoNet JitterFilter edge cases', () => {
  it('flags NaN or non-monotonic timestamps as anomalies', () => {
    const p1 = { latitude: 12.9716, longitude: 77.5946, timestamp: '2026-01-01T10:00:00Z' };
    assert.equal(jitterFilter.isAnomaly(p1, { latitude: 12.9717, longitude: 77.5947, timestamp: 'invalid-date' }), true);
    assert.equal(jitterFilter.isAnomaly(p1, { latitude: 12.9717, longitude: 77.5947, timestamp: '2026-01-01T09:59:59Z' }), true);
  });

  it('accepts realistic movement speeds and rejects teleportation', () => {
    const p1 = { latitude: 12.9716, longitude: 77.5946, timestamp: '2026-01-01T10:00:00Z' };
    const normal = { latitude: 12.9720, longitude: 77.5950, timestamp: '2026-01-01T10:01:00Z' };
    const teleport = { latitude: 19.0760, longitude: 72.8777, timestamp: '2026-01-01T10:00:05Z' };
    assert.equal(jitterFilter.isAnomaly(p1, normal), false);
    assert.equal(jitterFilter.isAnomaly(p1, teleport), true);
  });
});
