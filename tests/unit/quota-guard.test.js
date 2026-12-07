const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { QuotaGuard } = require('../../apps/api/src/modules/api-keys/quota.guard');

describe('QuotaGuard bounds and stale bucket eviction', () => {
  it('enforces per-minute limit and rejects invalid keyId or non-positive limits', () => {
    const guard = new QuotaGuard();
    assert.equal(guard.checkQuota('', 10), false);
    assert.equal(guard.checkQuota('key-1', 0), false);
    assert.equal(guard.checkQuota('key-1', 2), true);
    assert.equal(guard.checkQuota('key-1', 2), true);
    assert.equal(guard.checkQuota('key-1', 2), false);
  });

  it('evicts expired minute buckets when checking new requests', () => {
    const guard = new QuotaGuard();
    guard.counters.set('old:1', { bucket: 1, count: 5 });
    assert.equal(guard.checkQuota('fresh', 5), true);
    assert.equal(guard.counters.has('old:1'), false);
  });
});
