const crypto = require('crypto');

class JwtService {
  constructor() {
    this.secret = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? null : 'geonet-super-secret-key-2026');
    this.refreshSecret = process.env.JWT_REFRESH_SECRET || (process.env.NODE_ENV === 'production' ? null : 'geonet-refresh-secret-2026');
  }

  _getSecret(isRefresh) {
    const secret = isRefresh ? this.refreshSecret : this.secret;
    if (!secret) {
      throw new Error(isRefresh ? 'JWT_REFRESH_SECRET is required in production' : 'JWT_SECRET is required in production');
    }
    return secret;
  }

  sign(payload, isRefresh = false) {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const exp = isRefresh ? Date.now() + 7 * 86400000 : Date.now() + 3600000;
    const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
    const secret = this._getSecret(isRefresh);
    const signature = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
    return `${header}.${body}.${signature}`;
  }

  verify(token, isRefresh = false) {
    try {
      if (typeof token !== 'string' || !token) return null;
      const parts = token.split('.');
      if (parts.length !== 3 || parts.some((p) => !p)) return null;

      const [h, b, s] = parts;
      const header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
      if (!header || header.alg !== 'HS256') return null;

      const secret = this._getSecret(isRefresh);
      const expected = crypto.createHmac('sha256', secret).update(`${h}.${b}`).digest('base64url');
      const sigBuf = Buffer.from(s, 'utf8');
      const expBuf = Buffer.from(expected, 'utf8');
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return null;
      }

      const payload = JSON.parse(Buffer.from(b, 'base64url').toString('utf8'));
      if (!payload || typeof payload !== 'object') return null;
      if (payload.exp && Date.now() > payload.exp) return null;
      return payload;
    } catch {
      return null;
    }
  }
}

module.exports = new JwtService();
module.exports.JwtService = JwtService;
