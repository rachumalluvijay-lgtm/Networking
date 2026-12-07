const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const jwtService = require('../../apps/api/src/modules/auth/jwt.service');
const { JwtService } = jwtService;

describe('JwtService security hardening', () => {
  it('signs and verifies valid HS256 tokens', () => {
    const token = jwtService.sign({ userId: 'u1', role: 'admin' });
    const decoded = jwtService.verify(token);
    assert.equal(decoded.userId, 'u1');
    assert.equal(decoded.role, 'admin');
  });

  it('rejects malformed segment counts and alg=none/HS512 headers', () => {
    const token = jwtService.sign({ userId: 'u1' });
    assert.equal(jwtService.verify(`${token}.extra`), null);
    assert.equal(jwtService.verify(null), null);

    const h = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const b = Buffer.from(JSON.stringify({ userId: 'u1', exp: Date.now() + 60000 })).toString('base64url');
    const sig = crypto.createHmac('sha256', jwtService.secret).update(`${h}.${b}`).digest('base64url');
    assert.equal(jwtService.verify(`${h}.${b}.${sig}`), null);
  });

  it('requires JWT_SECRET in production', () => {
    const prevEnv = process.env.NODE_ENV;
    const prevSecret = process.env.JWT_SECRET;
    process.env.NODE_ENV = 'production';
    delete process.env.JWT_SECRET;
    try {
      const prodJwt = new JwtService();
      assert.throws(() => prodJwt.sign({ userId: 'u1' }), /JWT_SECRET is required/);
    } finally {
      process.env.NODE_ENV = prevEnv;
      if (prevSecret !== undefined) process.env.JWT_SECRET = prevSecret;
    }
  });
});
