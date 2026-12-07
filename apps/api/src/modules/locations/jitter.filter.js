const { haversineDistanceMeters } = require('../../../../../packages/utils/src/geo');

class JitterFilter {
  isAnomaly(lastPoint, currentPoint, maxSpeedKph = 300) {
    if (!currentPoint || !Number.isFinite(currentPoint.latitude) || !Number.isFinite(currentPoint.longitude)) {
      return true;
    }
    if (!lastPoint) return false;
    const prevMs = new Date(lastPoint.timestamp).getTime();
    const currMs = new Date(currentPoint.timestamp).getTime();
    const timeDeltaSec = (currMs - prevMs) / 1000;
    if (!Number.isFinite(timeDeltaSec) || timeDeltaSec <= 0) {
      return true;
    }
    const distMeters = haversineDistanceMeters(
      lastPoint.latitude,
      lastPoint.longitude,
      currentPoint.latitude,
      currentPoint.longitude
    );
    const speedKph = (distMeters / timeDeltaSec) * 3.6;
    return !Number.isFinite(speedKph) || speedKph > maxSpeedKph;
  }
}

module.exports = new JitterFilter();
