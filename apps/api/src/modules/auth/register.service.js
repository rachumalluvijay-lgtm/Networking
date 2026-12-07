const db = require('../../database/database-adapter');
const passwordService = require('./password.service');

const SELF_REGISTER_ROLES = new Set(['STANDARD_USER', 'DEVICE_OWNER', 'VIEWER']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class RegisterService {
  validateInput(data) {
    if (!data || typeof data.email !== 'string' || !EMAIL_RE.test(data.email.trim())) {
      throw new Error('A valid email address is required');
    }
    if (typeof data.password !== 'string' || data.password.length < 8) {
      throw new Error('Password must be at least 8 characters');
    }
    if (typeof data.name !== 'string' || data.name.trim().length < 2) {
      throw new Error('Name must be at least 2 characters');
    }
    const requestedRole = data.role || 'STANDARD_USER';
    if (!SELF_REGISTER_ROLES.has(requestedRole)) {
      throw new Error('Self-registration is restricted to STANDARD_USER, DEVICE_OWNER, or VIEWER roles');
    }
    return requestedRole;
  }

  async register(data) {
    const role = this.validateInput(data);
    const normalizedEmail = data.email.trim().toLowerCase();
    const users = await db.query('users');
    if (users.some((u) => u.email === normalizedEmail)) {
      throw new Error('Email is already registered');
    }
    const newUser = {
      email: normalizedEmail,
      name: data.name.trim(),
      role,
      password_hash: passwordService.hash(data.password),
      isActive: true,
      isVerified: true,
      failedLoginAttempts: 0
    };
    return db.insert('users', newUser);
  }
}

module.exports = new RegisterService();
