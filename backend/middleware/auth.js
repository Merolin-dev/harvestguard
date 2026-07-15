const jwt = require('jsonwebtoken');
const config = require('../config/environment');
const Farmer = require('../models/Farmer');
const WarehouseManager = require('../models/WarehouseManager');
const ApiResponse = require('../utils/apiResponse');

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ApiResponse.unauthorized(res, 'Access denied. No token provided.');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwtSecret);

    let user;
    if (decoded.role === 'farmer') {
      user = await Farmer.findById(decoded.id);
    } else if (decoded.role === 'manager') {
      user = await WarehouseManager.findById(decoded.id);
    }

    if (!user) {
      return ApiResponse.unauthorized(res, 'User not found. Token invalid.');
    }

    req.user = user;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return ApiResponse.unauthorized(res, 'Invalid token.');
    }
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.unauthorized(res, 'Token has expired.');
    }
    return ApiResponse.error(res, 'Authentication failed.');
  }
};

module.exports = auth;
