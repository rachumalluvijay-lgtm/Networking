const crypto = require('crypto');

class HmacService {
  /**
   * Verifies a SHA-256 hex HMAC signature in constant time with strict input guards.
   */
  verify(payloadString, secret, signature) {
    if (
      typeof payloadString !== 'string' ||
      typeof secret !== 'string' ||
      secret.length === 0 ||
      typeof signature !== 'string'
    ) {
      return false;
    }

    const normalizedSig = signature.trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(normalizedSig)) {
      return false;
    }

    const computed = crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
    try {
      return crypto.timingSafeEqual(Buffer.from(computed, 'hex'), Buffer.from(normalizedSig, 'hex'));
    } catch {
      return false;
    }
  }
}

module.exports = new HmacService();
