const { haversineDistanceMeters } = require('../../../../../packages/utils/src/geo');

const isValidCoordinate = (point) =>
  Boolean(
    point &&
      Number.isFinite(point.latitude) &&
      point.latitude >= -90 &&
      point.latitude <= 90 &&
      Number.isFinite(point.longitude) &&
      point.longitude >= -180 &&
      point.longitude <= 180
  );

class JitterFilter {
  /**
   * Flags GPS anomalies when coordinates are invalid, timestamps go backwards/NaN, or speed exceeds maxSpeedKph.
   */
  isAnomaly(lastPoint, currentPoint, maxSpeedKph = 300) {
    if (!isValidCoordinate(currentPoint)) return true;
    if (!lastPoint) return false;
    if (!isValidCoordinate(lastPoint)) return true;

    const currentMs = new Date(currentPoint.timestamp).getTime();
    const lastMs = new Date(lastPoint.timestamp).getTime();
    const timeDeltaSec = (currentMs - lastMs) / 1000;
    if (!Number.isFinite(timeDeltaSec) || timeDeltaSec <= 0) return true;

    const speedLimit = Number.isFinite(maxSpeedKph) && maxSpeedKph > 0 ? maxSpeedKph : 300;
    const distMeters = haversineDistanceMeters(
      lastPoint.latitude,
      lastPoint.longitude,
      currentPoint.latitude,
      currentPoint.longitude
    );
    const speedKph = (distMeters / timeDeltaSec) * 3.6;
    return !Number.isFinite(speedKph) || speedKph > speedLimit;
  }
}

module.exports = new JitterFilter();
