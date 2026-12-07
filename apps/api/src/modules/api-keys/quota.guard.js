class QuotaGuard {
  constructor() {
    this.counters = new Map();
    this.lastPrunedBucket = 0;
  }

  _pruneStaleBuckets(currentBucket) {
    if (currentBucket <= this.lastPrunedBucket && this.counters.size < 1000) return;
    for (const [key, entry] of this.counters.entries()) {
      if (entry.bucket < currentBucket) {
        this.counters.delete(key);
      }
    }
    this.lastPrunedBucket = currentBucket;
  }

  /**
   * Checks per-minute API key quota and evicts expired minute buckets to prevent memory growth.
   */
  checkQuota(keyId, limit = 120) {
    if (typeof keyId !== 'string' || !keyId.trim()) return false;
    if (!Number.isFinite(limit) || limit <= 0) return false;

    const currentBucket = Math.floor(Date.now() / 60000);
    this._pruneStaleBuckets(currentBucket);

    const id = `${keyId.trim()}:${currentBucket}`;
    const existing = this.counters.get(id);
    const count = (existing ? existing.count : 0) + 1;
    this.counters.set(id, { bucket: currentBucket, count });
    return count <= limit;
  }
}

module.exports = new QuotaGuard();
module.exports.QuotaGuard = QuotaGuard;
