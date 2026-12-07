const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const registerService = require('../../apps/api/src/modules/auth/register.service');

describe('GeoNet RegisterService validation & role guard', () => {
  it('blocks self-registration with SUPER_ADMIN or NETWORK_ADMIN roles', () => {
    assert.throws(
      () => registerService.validateInput({ email: 'a@b.com', name: 'Mallory', password: 'Password@123', role: 'SUPER_ADMIN' }),
      /restricted/
    );
    assert.equal(
      registerService.validateInput({ email: 'a@b.com', name: 'Alice', password: 'Password@123', role: 'DEVICE_OWNER' }),
      'DEVICE_OWNER'
    );
  });

  it('rejects weak passwords and invalid emails', () => {
    assert.throws(() => registerService.validateInput({ email: 'bad', name: 'Alice', password: 'Password@123' }));
    assert.throws(() => registerService.validateInput({ email: 'a@b.com', name: 'Alice', password: '123' }));
  });
});
