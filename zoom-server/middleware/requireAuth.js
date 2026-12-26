const jwt = require('jsonwebtoken');
const { roleData } = require('../utils/constant');

const PUBLIC_ROUTES = [
    'POST /auth/login',
    'POST /admin/login',
];

const unauthorized = (res, message) => res.status(401).json({
    errorCode: "0",
    errorDetail: message,
    responseData: {},
    status: "ERROR",
    details: "UNAUTHORIZED",
    getMessageInfo: message
});

const forbidden = (res) => res.status(403).json({
    errorCode: "0",
    errorDetail: "You do not have access to this action",
    responseData: {},
    status: "ERROR",
    details: "FORBIDDEN",
    getMessageInfo: "You do not have access to this action"
});

const signToken = (payload) => jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
});

// Controllers bind these with both sql.Int and sql.VarChar; tedious rejects numbers for VarChar but accepts numeric strings for Int.
const asParam = (value) => (value == null ? value : String(value));

// Identity and scope always come from the token, never from what the browser sends.
const applyTokenScope = (req) => {
    if (!req.body || typeof req.body !== 'object') return;
    const user = req.user;

    if (user.type === 'user') {
        req.body.userId = asParam(user.id);
        req.body.roleId = asParam(user.role);
        return;
    }

    req.body.roleId = asParam(user.role);
    if (user.role == roleData.sRole) return;

    req.body.clientId = asParam(user.clientId);
    req.body.clientCode = asParam(user.clientId);
    if (user.role == roleData.dRole) {
        req.body.departmentId = asParam(user.departmentId);
    }
};

const requireAuth = (req, res, next) => {
    if (req.method === 'OPTIONS' || PUBLIC_ROUTES.includes(`${req.method} ${req.path}`)) {
        return next();
    }

    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
        return unauthorized(res, 'Please login to continue');
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return unauthorized(res, 'Session expired, please login again');
    }

    applyTokenScope(req);
    next();
};

const requireAdmin = (...roles) => (req, res, next) => {
    if (!req.user || req.user.type !== 'admin') return forbidden(res);
    if (roles.length && !roles.some((role) => role == req.user.role)) return forbidden(res);
    next();
};

module.exports = { requireAuth, requireAdmin, signToken };
