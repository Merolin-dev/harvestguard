const Farmer = require('../models/Farmer');
const ApiResponse = require('../utils/apiResponse');

/**
 * GET /api/farmers/profile
 * Get farmer profile
 */
exports.getProfile = async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.user._id);
    if (!farmer) {
      return ApiResponse.notFound(res, 'Farmer not found.');
    }
    return ApiResponse.success(res, farmer);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/farmers/profile
 * Update farmer profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'address', 'district', 'profileImage', 'mobile'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const farmer = await Farmer.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    if (!farmer) {
      return ApiResponse.notFound(res, 'Farmer not found.');
    }

    return ApiResponse.success(res, farmer, 'Profile updated successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/farmers/fcm-token
 * Update FCM token
 */
exports.updateFcmToken = async (req, res, next) => {
  try {
    const { fcmToken } = req.body;
    await Farmer.findByIdAndUpdate(req.user._id, { fcmToken });
    return ApiResponse.success(res, null, 'FCM token updated.');
  } catch (error) {
    next(error);
  }
};
