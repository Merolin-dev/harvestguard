const notificationService = require('../services/notificationService');
const ApiResponse = require('../utils/apiResponse');

/**
 * GET /api/notifications
 * Get user notifications
 */
exports.getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const result = await notificationService.getUserNotifications(
      req.user._id,
      parseInt(page),
      parseInt(limit)
    );
    return ApiResponse.success(res, result);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/notifications/:id/read
 * Mark notification as read
 */
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead(req.params.id, req.user._id);
    if (!notification) {
      return ApiResponse.notFound(res, 'Notification not found.');
    }
    return ApiResponse.success(res, notification, 'Notification marked as read.');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/notifications/read-all
 * Mark all notifications as read
 */
exports.markAllAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllAsRead(req.user._id);
    return ApiResponse.success(res, null, 'All notifications marked as read.');
  } catch (error) {
    next(error);
  }
};
