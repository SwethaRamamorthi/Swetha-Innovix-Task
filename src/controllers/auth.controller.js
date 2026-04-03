const jwt = require('jsonwebtoken');
const { findUserByEmail, createUser } = require('../services/user.service');
const { USER_STATUS, ROLES } = require('../utils/constants');
const asyncHandler = require('../utils/asyncHandler');

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) return res.error('Email and password are required', 400);

    const user = await findUserByEmail(email);
    if (!user) return res.error('Invalid credentials', 401);

    if (user.status !== USER_STATUS.ACTIVE) {
        return res.error(`Your account is ${user.status.toLowerCase()}. Please contact an admin.`, 403);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.error('Invalid credentials', 401);

    const payload = { id: user.id, role: user.role, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'swetha_ramamoorthi_finance_secret_key_777', {
        expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });

    res.success({
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
    }, 'Login successful');
});

const register = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password) return res.error('Missing required fields', 400);

    const existingUser = await findUserByEmail(email);
    if (existingUser) return res.error('User already exists', 400);

    const user = await createUser({ name, email, password, role: role || ROLES.VIEWER });

    res.success({
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
    }, 'User registered successfully', 201);
});

module.exports = { login, register };
