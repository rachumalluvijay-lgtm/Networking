class HysteresisService {
  constructor() {
    this.flappingTracker = new Map(); // targetId -> count
  }

  /**
   * Tracks consecutive breaches for a target, capping at requiredConsecutive and pruning zeroed keys.
   */
  shouldTrigger(targetId, isBreached, requiredConsecutive = 3) {
    if (!targetId) return false;
    const threshold =
      Number.isInteger(requiredConsecutive) && requiredConsecutive >= 1 ? requiredConsecutive : 3;

    const current = this.flappingTracker.get(targetId) || 0;
    if (isBreached) {
      const next = Math.min(threshold, current + 1);
      this.flappingTracker.set(targetId, next);
      return next >= threshold;
    }

    const decayed = Math.max(0, current - 1);
    if (decayed === 0) {
      this.flappingTracker.delete(targetId);
    } else {
      this.flappingTracker.set(targetId, decayed);
    }
    return false;
  }

  reset(targetId) {
    if (targetId) {
      this.flappingTracker.delete(targetId);
    }
  }
}

module.exports = new HysteresisService();
module.exports.HysteresisService = HysteresisService;
