const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { GeofenceService } = require('../../apps/api/src/modules/locations/geofence.service');

describe('GeofenceService polygon, circle, and coordinate guards', () => {
  it('evaluates POLYGON and CIRCLE geofences without missing pointInPolygon error', () => {
    const svc = new GeofenceService();
    svc.addGeofence({
      id: 'poly-1',
      name: 'Restricted Yard',
      type: 'POLYGON',
      coordinates: [[0, 0], [0, 10], [10, 10], [10, 0]],
      actionOnEnter: 'ALERT',
    });
    svc.addGeofence({
      id: 'circle-1',
      name: 'Depot',
      type: 'CIRCLE',
      coordinates: [[12.9716, 77.5946]],
      radiusMeters: 500,
      actionOnExit: 'ALERT',
    });

    const breaches = svc.checkBreaches('dev-1', 5, 5);
    assert.equal(breaches.length, 2);
    assert.deepEqual(breaches.map((b) => b.event), ['ENTER', 'EXIT']);
  });

  it('rejects empty coordinates and ignores invalid lat/lng inputs', () => {
    const svc = new GeofenceService();
    assert.throws(() => svc.addGeofence({ id: 'bad', coordinates: [] }), /non-empty coordinates/);
    assert.deepEqual(svc.checkBreaches('dev-1', NaN, 77), []);
    assert.deepEqual(svc.checkBreaches('dev-1', 95, 77), []);
  });
});
