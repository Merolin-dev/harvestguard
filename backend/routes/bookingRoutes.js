const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const validate = require('../middleware/validate');
const { createBookingSchema, updateStatusSchema } = require('../validators/bookingValidator');

// All booking routes require authentication
router.use(auth);

// POST /api/bookings - Create booking (Farmer only)
router.post('/', roleCheck('farmer'), validate(createBookingSchema), bookingController.createBooking);

// GET /api/bookings/farmer - Get farmer's bookings
router.get('/farmer', roleCheck('farmer'), bookingController.getFarmerBookings);

// GET /api/bookings/warehouse/:warehouseId - Get warehouse bookings (Manager only)
router.get('/warehouse/:warehouseId', roleCheck('manager'), bookingController.getWarehouseBookings);

// GET /api/bookings/:id - Get booking details
router.get('/:id', bookingController.getBookingById);

// PUT /api/bookings/:id/status - Accept/Reject (Manager only)
router.put('/:id/status', roleCheck('manager'), validate(updateStatusSchema), bookingController.updateBookingStatus);

// PUT /api/bookings/:id/checkin - Check-in (Manager only)
router.put('/:id/checkin', roleCheck('manager'), bookingController.checkinBooking);

// PUT /api/bookings/:id/checkout - Check-out (Manager only)
router.put('/:id/checkout', roleCheck('manager'), bookingController.checkoutBooking);

// PUT /api/bookings/:id/cancel - Cancel booking (Farmer only)
router.put('/:id/cancel', roleCheck('farmer'), bookingController.cancelBooking);

module.exports = router;
