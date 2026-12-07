const { pointInPolygon, pointInCircle } = require('../../../../../packages/utils/src/geo');

class GeofenceService {
  constructor() {
    this.geofences = [];
  }

  addGeofence(fence) {
    if (!fence || typeof fence !== 'object' || !Array.isArray(fence.coordinates) || fence.coordinates.length === 0) {
      throw new TypeError('Geofence must include a non-empty coordinates array');
    }
    this.geofences.push(fence);
  }

  checkBreaches(deviceId, lat, lng) {
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      return [];
    }

    const breaches = [];
    for (const g of this.geofences) {
      if (Array.isArray(g.assignedDeviceIds) && !g.assignedDeviceIds.includes(deviceId)) continue;
      if (!Array.isArray(g.coordinates) || g.coordinates.length === 0) continue;

      let inside = false;
      if (g.type === 'CIRCLE') {
        inside = pointInCircle([lat, lng], g.coordinates[0], g.radiusMeters || 1000);
      } else if (g.type === 'POLYGON') {
        inside = pointInPolygon([lat, lng], g.coordinates);
      }

      if (!inside && g.actionOnExit === 'ALERT') {
        breaches.push({ geofenceId: g.id, name: g.name, event: 'EXIT' });
      } else if (inside && g.actionOnEnter === 'ALERT') {
        breaches.push({ geofenceId: g.id, name: g.name, event: 'ENTER' });
      }
    }
    return breaches;
  }
}

module.exports = new GeofenceService();
module.exports.GeofenceService = GeofenceService;
