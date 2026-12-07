const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const passwordService = require('../../apps/api/src/modules/auth/password.service');

describe('PasswordService type and constant-time guards', () => {
  it('hashes and verifies scrypt passwords and legacy SHA-256 hashes', () => {
    const digest = passwordService.hash('SecretPass!23');
    assert.equal(passwordService.compare('SecretPass!23', digest), true);
    assert.equal(passwordService.compare('WrongPass!23', digest), false);

    const legacy = crypto.createHash('sha256').update('Legacy123geonet-salt').digest('hex');
    assert.equal(passwordService.compare('Legacy123', legacy), true);
  });

  it('rejects non-string inputs and malformed hex hashes safely', () => {
    assert.throws(() => passwordService.hash(null), /non-empty string/);
    assert.equal(passwordService.compare({ $ne: '' }, 'abcd'), false);
    assert.equal(passwordService.compare('SecretPass!23', 'not-valid-hex'), false);
  });
});
