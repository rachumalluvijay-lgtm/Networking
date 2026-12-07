class HysteresisService {
  constructor() {
    this.flappingTracker = new Map();
  }

  shouldTrigger(targetId, isBreached, requiredConsecutive = 3) {
    if (!targetId) return false;
    const threshold = Math.max(1, Math.floor(Number(requiredConsecutive) || 3));
    const current = this.flappingTracker.get(targetId) || 0;
    if (isBreached) {
      const next = current + 1;
      this.flappingTracker.set(targetId, next);
      return next >= threshold;
    }
    const cooled = Math.max(0, current - 1);
    if (cooled === 0) {
      this.flappingTracker.delete(targetId);
    } else {
      this.flappingTracker.set(targetId, cooled);
    }
    return false;
  }

  getCount(targetId) {
    return this.flappingTracker.get(targetId) || 0;
  }

  reset(targetId) {
    if (targetId === undefined) {
      this.flappingTracker.clear();
    } else {
      this.flappingTracker.delete(targetId);
    }
  }
}

module.exports = new HysteresisService();
