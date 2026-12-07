const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const jwtService = require('../../apps/api/src/modules/auth/jwt.service');

describe('GeoNet JwtService', () => {
  const prevJwt = process.env.JWT_SECRET;
  const prevEnv = process.env.NODE_ENV;

  afterEach(() => {
    if (prevJwt === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwt;
    if (prevEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevEnv;
  });

  it('signs and verifies access tokens and rejects tampered or malformed tokens', () => {
    process.env.JWT_SECRET = 'geonet-unit-test-secret';
    const token = jwtService.sign({ id: 'u-1', role: 'NETWORK_OPERATOR' });
    const verified = jwtService.verify(token);
    assert.equal(verified.id, 'u-1');
    assert.equal(jwtService.verify(token + 'x'), null);
    assert.equal(jwtService.verify('not-a-jwt'), null);
    assert.equal(jwtService.verify(null), null);
  });

  it('throws in production if JWT_SECRET is unset', () => {
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'production';
    assert.throws(() => jwtService.getSecret(false), /JWT_SECRET/);
  });
});
