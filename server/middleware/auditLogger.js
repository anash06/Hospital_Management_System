const AuditLog = require('../models/AuditLog');

/**
 * Middleware factory — logs a user action after route handler succeeds.
 * Usage: router.post('/doctors', protect, auditLogger('CREATE_DOCTOR'), addDoctor)
 */
const auditLogger = (action, resource) => async (req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = async (data) => {
    if (res.statusCode < 400 && req.user) {
      try {
        await AuditLog.create({
          userId: req.user._id,
          action,
          resource: resource || req.baseUrl,
          details: { method: req.method, path: req.path, body: req.body },
          ipAddress: req.ip || req.headers['x-forwarded-for'],
          userAgent: req.headers['user-agent'],
        });
      } catch (_) { /* silent */ }
    }
    return originalJson(data);
  };
  next();
};

module.exports = auditLogger;
