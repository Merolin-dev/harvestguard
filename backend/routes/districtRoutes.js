const express = require('express');
const router = express.Router();
const districtController = require('../controllers/districtController');
const auth = require('../middleware/auth');

// All district routes require authentication
router.use(auth);

// GET /api/districts - Get all districts
router.get('/', districtController.getDistricts);

// GET /api/districts/:id - Get single district
router.get('/:id', districtController.getDistrictById);

module.exports = router;
