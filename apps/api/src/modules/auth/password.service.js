const crypto = require('crypto');

class PasswordService {
  hash(password, customSalt = null) {
    if (typeof password !== 'string' || !password) {
      throw new Error('Password must be a non-empty string');
    }
    const salt = customSalt || crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `scrypt$${salt}$${derived}`;
  }

  compare(plain, hashed, legacySalt = 'geonet-enterprise-salt-2026') {
    if (!plain || !hashed || typeof plain !== 'string' || typeof hashed !== 'string') {
      return false;
    }

    if (hashed.startsWith('scrypt$')) {
      const parts = hashed.split('$');
      if (parts.length !== 3) return false;
      const [, salt, storedHex] = parts;
      const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
      const a = Buffer.from(derived, 'hex');
      const b = Buffer.from(storedHex, 'hex');
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    }

    const sha = crypto.createHash('sha256').update(plain + 'geonet-salt').digest('hex');
    if (sha === hashed) return true;

    const legacy = crypto.scryptSync(plain, legacySalt, 64).toString('hex');
    const bufFresh = Buffer.from(legacy, 'hex');
    const bufHashed = Buffer.from(hashed, 'hex');
    if (bufFresh.length !== bufHashed.length) return false;
    return crypto.timingSafeEqual(bufFresh, bufHashed);
  }
}

module.exports = new PasswordService();
