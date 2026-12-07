const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { buildSecurityHeaders } = require('../../apps/api/src/utils/securityHeaders');

describe('GeoNet HTTP security headers and CORS allowlist', () => {
  it('echoes allowed origins and omits Access-Control-Allow-Origin for unknown origins', () => {
    const allowed = buildSecurityHeaders('https://noc.example.com', 'https://noc.example.com');
    assert.equal(allowed['Access-Control-Allow-Origin'], 'https://noc.example.com');
    assert.equal(allowed['X-Content-Type-Options'], 'nosniff');

    const blocked = buildSecurityHeaders('https://evil.example.com', 'https://noc.example.com');
    assert.equal(blocked['Access-Control-Allow-Origin'], undefined);
  });
});
