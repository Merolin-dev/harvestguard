const express = require('express');
const router = express.Router();
const farmerController = require('../controllers/farmerController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All farmer routes require authentication
router.use(auth);
router.use(roleCheck('farmer'));

// GET /api/farmers/profile - Get farmer profile
router.get('/profile', farmerController.getProfile);

// PUT /api/farmers/profile - Update farmer profile
router.put('/profile', farmerController.updateProfile);

// PUT /api/farmers/fcm-token - Update FCM token
router.put('/fcm-token', farmerController.updateFcmToken);

module.exports = router;
