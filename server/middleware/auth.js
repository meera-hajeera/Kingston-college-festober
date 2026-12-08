const jwt = require('jsonwebtoken');
const { queryOne } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'kingston-college-festober-2026-super-secret-key';

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role_name: user.role_name,
      full_name: user.full_name,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = queryOne(
      'SELECT id, full_name, email, mobile, college_name, department, year_of_study, role_name, is_active FROM users WHERE id = ?',
      [decoded.id]
    );
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'User account not found or deactivated.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session token. Please log in again.' });
  }
}

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = queryOne(
      'SELECT id, full_name, email, mobile, college_name, department, year_of_study, role_name, is_active FROM users WHERE id = ?',
      [decoded.id]
    );
    if (user && user.is_active) {
      req.user = user;
    }
  } catch (_) {
    // ignore invalid optional token
  }
  next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role_name)) {
      return res.status(403).json({
        error: `Access denied. This action requires ${allowedRoles.join(' or ')} privileges.`,
      });
    }
    next();
  };
}

module.exports = {
  JWT_SECRET,
  signToken,
  authenticate,
  optionalAuth,
  requireRole,
};
