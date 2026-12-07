const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const hmacService = require('../../apps/api/src/modules/locations/hmac.service');

describe('HmacService verification guards', () => {
  it('verifies valid lowercase and uppercase hex signatures', () => {
    const payload = '{"deviceId":"d1","lat":12.9,"lng":77.6}';
    const secret = 'device-secret-key';
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');

    assert.equal(hmacService.verify(payload, secret, sig), true);
    assert.equal(hmacService.verify(payload, secret, sig.toUpperCase()), true);
  });

  it('returns false safely on missing secret, non-string payload, or malformed signature', () => {
    assert.equal(hmacService.verify('abc', undefined, 'deadbeef'), false);
    assert.equal(hmacService.verify({ a: 1 }, 'secret', 'deadbeef'), false);
    assert.equal(hmacService.verify('abc', 'secret', 'not-hex'), false);
  });
});
