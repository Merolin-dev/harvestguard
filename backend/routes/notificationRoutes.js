const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const auth = require('../middleware/auth');

// All notification routes require authentication
router.use(auth);

// GET /api/notifications - Get user notifications
router.get('/', notificationController.getNotifications);

// PUT /api/notifications/read-all - Mark all as read
router.put('/read-all', notificationController.markAllAsRead);

// PUT /api/notifications/:id/read - Mark single as read
router.put('/:id/read', notificationController.markAsRead);

module.exports = router;
