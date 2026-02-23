const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token from Authorization header.
 * On success, attaches decoded user info to req.user and
 * sets x-user-id, x-user-email, x-user-role headers for downstream services.
 */
const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.',
            });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Attach user info to request
        req.user = decoded;

        // Set headers for downstream services
        req.headers['x-user-id'] = decoded.id;
        req.headers['x-user-email'] = decoded.email;
        req.headers['x-user-role'] = decoded.role;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
        });
    }
};

/**
 * Middleware factory for role-based access control.
 * @param  {...string} roles - Allowed roles
 */
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required',
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role: ${roles.join(' or ')}`,
            });
        }

        next();
    };
};

module.exports = { verifyToken, requireRole };
