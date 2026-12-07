const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const jitterFilter = require('../../apps/api/src/modules/locations/jitter.filter');

describe('JitterFilter coordinate and timestamp guards', () => {
  it('flags NaN timestamps, out-of-range coordinates, and teleportation spikes as anomalies', () => {
    const p1 = { latitude: 12.9716, longitude: 77.5946, timestamp: '2026-12-07T10:00:00Z' };
    assert.equal(jitterFilter.isAnomaly(p1, { latitude: 12.972, longitude: 77.595, timestamp: 'invalid' }), true);
    assert.equal(jitterFilter.isAnomaly(p1, { latitude: 120, longitude: 77.595, timestamp: '2026-12-07T10:00:10Z' }), true);
    assert.equal(jitterFilter.isAnomaly(p1, { latitude: 28.6139, longitude: 77.209, timestamp: '2026-12-07T10:00:05Z' }), true);
  });

  it('accepts realistic movement within speed limits', () => {
    const p1 = { latitude: 12.9716, longitude: 77.5946, timestamp: '2026-12-07T10:00:00Z' };
    const p2 = { latitude: 12.972, longitude: 77.595, timestamp: '2026-12-07T10:00:30Z' };
    assert.equal(jitterFilter.isAnomaly(p1, p2), false);
    assert.equal(jitterFilter.isAnomaly(null, p1), false);
  });
});
