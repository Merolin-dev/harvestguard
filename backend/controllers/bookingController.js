const Booking = require('../models/Booking');
const Warehouse = require('../models/Warehouse');
const Farmer = require('../models/Farmer');
const ApiResponse = require('../utils/apiResponse');
const { BOOKING_STATUS, POPUP_MESSAGES, NOTIFICATION_TYPES } = require('../utils/constants');
const notificationService = require('../services/notificationService');

/**
 * POST /api/bookings
 * Create a new booking (Farmer only)
 */
exports.createBooking = async (req, res, next) => {
  try {
    const { warehouseId, cropName, quantity, harvestDate, storageDate } = req.body;

    // Check warehouse exists and has capacity
    const warehouse = await Warehouse.findById(warehouseId);
    if (!warehouse) {
      return ApiResponse.notFound(res, 'Warehouse not found.');
    }

    if (!warehouse.isActive) {
      return ApiResponse.badRequest(res, 'This warehouse is currently inactive.');
    }

    if (warehouse.availableCapacity < quantity) {
      return ApiResponse.badRequest(res, POPUP_MESSAGES.NO_STORAGE);
    }

    const booking = await Booking.create({
      farmerId: req.user._id,
      warehouseId,
      cropName,
      quantity,
      harvestDate,
      storageDate,
      status: BOOKING_STATUS.PENDING,
      bookingDate: new Date(),
    });

    // Populate booking for response
    const populatedBooking = await Booking.findById(booking._id)
      .populate('warehouseId', 'name district address')
      .populate('farmerId', 'name mobile');

    // Create notification for the farmer
    await notificationService.createNotification({
      userId: req.user._id,
      userModel: 'Farmer',
      userType: 'farmer',
      title: 'Booking Submitted',
      message: `Your booking for ${quantity} tonnes of ${cropName} at ${warehouse.name} has been submitted.`,
      type: NOTIFICATION_TYPES.BOOKING_SUBMITTED,
      bookingId: booking._id,
    });

    // Create notification for the warehouse manager
    if (warehouse.managerId) {
      await notificationService.createNotification({
        userId: warehouse.managerId,
        userModel: 'WarehouseManager',
        userType: 'manager',
        title: 'New Booking Request',
        message: `New booking request for ${quantity} tonnes of ${cropName} from ${req.user.name}.`,
        type: NOTIFICATION_TYPES.BOOKING_SUBMITTED,
        bookingId: booking._id,
      });
    }

    return ApiResponse.created(res, populatedBooking, POPUP_MESSAGES.BOOKING_SUBMITTED);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/farmer
 * Get farmer's booking history
 */
exports.getFarmerBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = { farmerId: req.user._id };

    if (status) {
      filter.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bookings = await Booking.find(filter)
      .populate('warehouseId', 'name district address contactNumber')
      .sort({ bookingDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    return ApiResponse.success(res, {
      bookings,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/warehouse/:warehouseId
 * Get all bookings for a warehouse (Manager only)
 */
exports.getWarehouseBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = { warehouseId: req.params.warehouseId };

    if (status) {
      filter.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bookings = await Booking.find(filter)
      .populate('farmerId', 'name mobile email address district')
      .populate('warehouseId', 'name district')
      .sort({ bookingDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    // Get stats
    const stats = {
      total: await Booking.countDocuments({ warehouseId: req.params.warehouseId }),
      pending: await Booking.countDocuments({ warehouseId: req.params.warehouseId, status: 'Pending' }),
      accepted: await Booking.countDocuments({ warehouseId: req.params.warehouseId, status: 'Accepted' }),
      rejected: await Booking.countDocuments({ warehouseId: req.params.warehouseId, status: 'Rejected' }),
      checkedIn: await Booking.countDocuments({ warehouseId: req.params.warehouseId, status: 'CheckedIn' }),
    };

    return ApiResponse.success(res, {
      bookings,
      stats,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/:id
 * Get booking details
 */
exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('farmerId', 'name mobile email address district')
      .populate('warehouseId', 'name district address contactNumber managerName');

    if (!booking) {
      return ApiResponse.notFound(res, 'Booking not found.');
    }

    return ApiResponse.success(res, booking);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/bookings/:id/status
 * Accept or Reject booking (Manager only)
 */
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status, remarks, assignedSpace } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return ApiResponse.notFound(res, 'Booking not found.');
    }

    if (booking.status !== BOOKING_STATUS.PENDING) {
      return ApiResponse.badRequest(res, 'Only pending bookings can be accepted or rejected.');
    }

    // If accepting, check warehouse capacity
    if (status === BOOKING_STATUS.ACCEPTED) {
      const warehouse = await Warehouse.findById(booking.warehouseId);
      if (warehouse.availableCapacity < booking.quantity) {
        return ApiResponse.badRequest(res, POPUP_MESSAGES.NO_STORAGE);
      }
      // Reserve capacity
      warehouse.availableCapacity -= booking.quantity;
      await warehouse.save();
    }

    booking.status = status;
    if (remarks) booking.remarks = remarks;
    if (assignedSpace) booking.assignedSpace = assignedSpace;
    await booking.save();

    // Notify farmer
    const notifType =
      status === BOOKING_STATUS.ACCEPTED
        ? NOTIFICATION_TYPES.BOOKING_ACCEPTED
        : NOTIFICATION_TYPES.BOOKING_REJECTED;
    const notifMessage =
      status === BOOKING_STATUS.ACCEPTED
        ? POPUP_MESSAGES.BOOKING_ACCEPTED
        : POPUP_MESSAGES.BOOKING_REJECTED;

    await notificationService.createNotification({
      userId: booking.farmerId,
      userModel: 'Farmer',
      userType: 'farmer',
      title: notifMessage,
      message: `Your booking ${booking.bookingId} for ${booking.cropName} has been ${status.toLowerCase()}.${remarks ? ' Remarks: ' + remarks : ''}`,
      type: notifType,
      bookingId: booking._id,
    });

    const updatedBooking = await Booking.findById(booking._id)
      .populate('farmerId', 'name mobile email')
      .populate('warehouseId', 'name district');

    return ApiResponse.success(res, updatedBooking, notifMessage);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/bookings/:id/checkin
 * Check-in crops (Manager only)
 */
exports.checkinBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return ApiResponse.notFound(res, 'Booking not found.');
    }

    if (booking.status !== BOOKING_STATUS.ACCEPTED) {
      return ApiResponse.badRequest(res, 'Only accepted bookings can be checked in.');
    }

    booking.status = BOOKING_STATUS.CHECKED_IN;
    booking.checkinDate = new Date();
    await booking.save();

    await notificationService.createNotification({
      userId: booking.farmerId,
      userModel: 'Farmer',
      userType: 'farmer',
      title: 'Crops Checked In',
      message: `Your crops for booking ${booking.bookingId} have been checked in.`,
      type: NOTIFICATION_TYPES.GENERAL,
      bookingId: booking._id,
    });

    return ApiResponse.success(res, booking, 'Crops checked in successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/bookings/:id/checkout
 * Check-out crops (Manager only)
 */
exports.checkoutBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return ApiResponse.notFound(res, 'Booking not found.');
    }

    if (booking.status !== BOOKING_STATUS.CHECKED_IN) {
      return ApiResponse.badRequest(res, 'Only checked-in bookings can be checked out.');
    }

    booking.status = BOOKING_STATUS.CHECKED_OUT;
    booking.checkoutDate = new Date();
    await booking.save();

    // Release warehouse capacity
    const warehouse = await Warehouse.findById(booking.warehouseId);
    if (warehouse) {
      warehouse.availableCapacity = Math.min(
        warehouse.totalCapacity,
        warehouse.availableCapacity + booking.quantity
      );
      await warehouse.save();
    }

    await notificationService.createNotification({
      userId: booking.farmerId,
      userModel: 'Farmer',
      userType: 'farmer',
      title: 'Crops Checked Out',
      message: `Your crops for booking ${booking.bookingId} have been checked out.`,
      type: NOTIFICATION_TYPES.GENERAL,
      bookingId: booking._id,
    });

    return ApiResponse.success(res, booking, 'Crops checked out successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/bookings/:id/cancel
 * Cancel booking (Farmer only)
 */
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return ApiResponse.notFound(res, 'Booking not found.');
    }

    if (booking.farmerId.toString() !== req.user._id.toString()) {
      return ApiResponse.forbidden(res, 'You can only cancel your own bookings.');
    }

    if (![BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED].includes(booking.status)) {
      return ApiResponse.badRequest(res, 'This booking cannot be cancelled.');
    }

    // If it was accepted, release the warehouse capacity
    if (booking.status === BOOKING_STATUS.ACCEPTED) {
      const warehouse = await Warehouse.findById(booking.warehouseId);
      if (warehouse) {
        warehouse.availableCapacity = Math.min(
          warehouse.totalCapacity,
          warehouse.availableCapacity + booking.quantity
        );
        await warehouse.save();
      }
    }

    booking.status = BOOKING_STATUS.CANCELLED;
    await booking.save();

    return ApiResponse.success(res, booking, POPUP_MESSAGES.BOOKING_CANCELLED);
  } catch (error) {
    next(error);
  }
};
