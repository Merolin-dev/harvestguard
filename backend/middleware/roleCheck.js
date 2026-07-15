const ApiResponse = require('../utils/apiResponse');

const roleCheck = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.userRole || !allowedRoles.includes(req.userRole)) {
      return ApiResponse.forbidden(res, 'You do not have permission to access this resource.');
    }
    next();
  };
};

module.exports = roleCheck;
