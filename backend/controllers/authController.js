const jwt = require('jsonwebtoken');
const config = require('../config/environment');
const Farmer = require('../models/Farmer');
const WarehouseManager = require('../models/WarehouseManager');
const ApiResponse = require('../utils/apiResponse');
const { POPUP_MESSAGES } = require('../utils/constants');

// Generate JWT token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, config.jwtSecret, { expiresIn: config.jwtExpire });
};

// Generate refresh token
const generateRefreshToken = (id, role) => {
  return jwt.sign({ id, role }, config.jwtRefreshSecret, { expiresIn: config.jwtRefreshExpire });
};

/**
 * POST /api/auth/register
 * Register a new farmer
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, mobile, password, address, district } = req.body;

    // Check if farmer already exists
    const existingFarmer = await Farmer.findOne({ $or: [{ email }, { mobile }] });
    if (existingFarmer) {
      return ApiResponse.badRequest(res, 'A farmer with this email or mobile number already exists.');
    }

    const farmer = await Farmer.create({
      name,
      email,
      mobile,
      password,
      address,
      district,
    });

    const token = generateToken(farmer._id, 'farmer');
    const refreshToken = generateRefreshToken(farmer._id, 'farmer');

    return ApiResponse.created(res, {
      user: farmer,
      token,
      refreshToken,
      role: 'farmer',
    }, POPUP_MESSAGES.REGISTER_SUCCESS);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Login for both farmers and managers
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    let user;
    if (role === 'farmer') {
      user = await Farmer.findOne({ email }).select('+password');
    } else if (role === 'manager') {
      user = await WarehouseManager.findOne({ email }).select('+password');
    }

    if (!user) {
      return ApiResponse.unauthorized(res, POPUP_MESSAGES.LOGIN_INVALID);
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return ApiResponse.unauthorized(res, POPUP_MESSAGES.LOGIN_INVALID);
    }

    const token = generateToken(user._id, role);
    const refreshToken = generateRefreshToken(user._id, role);

    // Remove password from response
    const userResponse = user.toJSON();

    return ApiResponse.success(res, {
      user: userResponse,
      token,
      refreshToken,
      role,
    }, POPUP_MESSAGES.LOGIN_SUCCESS);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/forgot-password
 * Reset password (simplified - no email verification for demo)
 */
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email, role, newPassword } = req.body;

    let user;
    if (role === 'farmer') {
      user = await Farmer.findOne({ email }).select('+password');
    } else if (role === 'manager') {
      user = await WarehouseManager.findOne({ email }).select('+password');
    }

    if (!user) {
      return ApiResponse.notFound(res, 'No account found with this email.');
    }

    user.password = newPassword;
    await user.save();

    return ApiResponse.success(res, null, 'Password reset successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/refresh-token
 * Refresh JWT token
 */
exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return ApiResponse.badRequest(res, 'Refresh token is required.');
    }

    const decoded = jwt.verify(refreshToken, config.jwtRefreshSecret);
    const token = generateToken(decoded.id, decoded.role);

    return ApiResponse.success(res, { token, role: decoded.role }, 'Token refreshed.');
  } catch (error) {
    return ApiResponse.unauthorized(res, 'Invalid or expired refresh token.');
  }
};
