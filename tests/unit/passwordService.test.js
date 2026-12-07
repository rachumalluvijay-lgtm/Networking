const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const passwordService = require('../../apps/api/src/modules/auth/password.service');

describe('GeoNet PasswordService per-user salting', () => {
  it('generates unique salted scrypt hashes for identical passwords and verifies them', () => {
    const h1 = passwordService.hash('Operator@123');
    const h2 = passwordService.hash('Operator@123');
    assert.notEqual(h1, h2);
    assert.ok(h1.startsWith('scrypt$'));
    assert.equal(passwordService.compare('Operator@123', h1), true);
    assert.equal(passwordService.compare('WrongPass', h1), false);
  });

  it('retains backward compatibility for legacy salted hashes', () => {
    const legacy = crypto.scryptSync('Legacy@123', 'geonet-enterprise-salt-2026', 64).toString('hex');
    assert.equal(passwordService.compare('Legacy@123', legacy), true);
  });
});
