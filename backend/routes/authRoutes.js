const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { registerSchema, loginSchema, forgotPasswordSchema } = require('../validators/authValidator');

// POST /api/auth/register - Register a farmer
router.post('/register', validate(registerSchema), authController.register);

// POST /api/auth/login - Login (farmer or manager)
router.post('/login', validate(loginSchema), authController.login);

// POST /api/auth/forgot-password - Reset password
router.post('/forgot-password', validate(forgotPasswordSchema), authController.forgotPassword);

// POST /api/auth/refresh-token - Refresh JWT token
router.post('/refresh-token', authController.refreshToken);

module.exports = router;
