const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.error('Unauthorized: No token provided', 401);
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'swetha_ramamoorthi_finance_secret_key_777');
        
        req.user = decoded;
        next();
    } catch (error) {
        return res.error('Unauthorized: Invalid or expired token', 401);
    }
};

const authorize = (allowedRoles = []) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.error('Forbidden: Role not found', 403);
        }

        const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

        if (!roles.includes(req.user.role)) {
            return res.error(`Forbidden: ${req.user.role} role does not have access`, 403);
        }

        next();
    };
};

module.exports = { authMiddleware, authorize };
