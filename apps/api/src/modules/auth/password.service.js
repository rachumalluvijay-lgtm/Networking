const crypto = require('crypto');

class PasswordService {
  /**
   * Derives a 64-byte scrypt hex digest for the given password string.
   */
  hash(password, salt = 'geonet-enterprise-salt-2026') {
    if (typeof password !== 'string' || password.length === 0) {
      throw new TypeError('Password must be a non-empty string');
    }
    return crypto.scryptSync(password, salt, 64).toString('hex');
  }

  /**
   * Compares a plaintext password against a scrypt or legacy SHA-256 digest in constant time.
   */
  compare(plain, hashed, salt = 'geonet-enterprise-salt-2026') {
    if (typeof plain !== 'string' || typeof hashed !== 'string' || !plain || !hashed) {
      return false;
    }

    const normalizedHash = hashed.trim().toLowerCase();
    if (!/^[0-9a-f]+$/.test(normalizedHash) || normalizedHash.length % 2 !== 0) {
      return false;
    }

    const sha = crypto.createHash('sha256').update(plain + 'geonet-salt').digest('hex');
    if (normalizedHash.length === sha.length) {
      const bufSha = Buffer.from(sha, 'hex');
      const bufLegacy = Buffer.from(normalizedHash, 'hex');
      if (bufSha.length === bufLegacy.length && crypto.timingSafeEqual(bufSha, bufLegacy)) {
        return true;
      }
    }

    const fresh = this.hash(plain, salt);
    const bufFresh = Buffer.from(fresh, 'hex');
    const bufHashed = Buffer.from(normalizedHash, 'hex');
    if (bufFresh.length !== bufHashed.length) return false;
    return crypto.timingSafeEqual(bufFresh, bufHashed);
  }
}

module.exports = new PasswordService();
