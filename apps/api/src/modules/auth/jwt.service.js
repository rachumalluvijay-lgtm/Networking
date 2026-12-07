const crypto = require('crypto');

let devAccessSecret = null;
let devRefreshSecret = null;

function resolveSecret(envKey, isRefresh) {
  const configured = process.env[envKey] && process.env[envKey].trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`${envKey} environment variable must be set in production.`);
  }
  if (isRefresh) {
    if (!devRefreshSecret) devRefreshSecret = crypto.randomBytes(32).toString('hex');
    return devRefreshSecret;
  }
  if (!devAccessSecret) devAccessSecret = crypto.randomBytes(32).toString('hex');
  return devAccessSecret;
}

class JwtService {
  getSecret(isRefresh = false) {
    return resolveSecret(isRefresh ? 'JWT_REFRESH_SECRET' : 'JWT_SECRET', isRefresh);
  }

  sign(payload, isRefresh = false) {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const exp = isRefresh ? Date.now() + 7 * 86400000 : Date.now() + 3600000;
    const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
    const secret = this.getSecret(isRefresh);
    const signature = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
    return `${header}.${body}.${signature}`;
  }

  verify(token, isRefresh = false) {
    try {
      if (typeof token !== 'string') return null;
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const [h, b, s] = parts;
      const secret = this.getSecret(isRefresh);
      const expected = crypto.createHmac('sha256', secret).update(`${h}.${b}`).digest('base64url');
      const sigBuf = Buffer.from(s, 'utf8');
      const expBuf = Buffer.from(expected, 'utf8');
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return null;
      }
      const payload = JSON.parse(Buffer.from(b, 'base64url').toString('utf8'));
      if (payload.exp && Date.now() > payload.exp) return null;
      return payload;
    } catch {
      return null;
    }
  }
}

module.exports = new JwtService();
