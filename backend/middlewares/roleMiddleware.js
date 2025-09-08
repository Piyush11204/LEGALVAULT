const logger = require('../utils/logger');

// Middleware to restrict access based on roles
const roleMiddleware = (roles) => {
  return (req, res, next) => {
    try {
      const userRole = req.user.role;
      if (!roles.includes(userRole)) {
        logger.warn('Access denied due to insufficient role', {
          userId: req.user.userId,
          userRole,
          requiredRoles: roles,
          path: req.path
        });
        return res.status(403).json({ message: 'Access denied: Insufficient permissions' });
      }

      logger.info('Role check passed', { userId: req.user.userId, role: userRole, path: req.path });
      next();
    } catch (error) {
      logger.error('Role check failed', { error: error.message, path: req.path });
      return res.status(500).json({ message: 'Server error' });
    }
  };
};

module.exports = roleMiddleware;