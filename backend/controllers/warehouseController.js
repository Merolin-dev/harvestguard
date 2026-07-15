const Warehouse = require('../models/Warehouse');
const ApiResponse = require('../utils/apiResponse');
const { calculateDistance } = require('../services/locationService');

/**
 * GET /api/warehouses
 * List warehouses with optional district filter and search
 */
exports.getWarehouses = async (req, res, next) => {
  try {
    const { district, search, available, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };

    if (district) {
      filter.district = { $regex: new RegExp(district, 'i') };
    }

    if (search) {
      filter.$or = [
        { name: { $regex: new RegExp(search, 'i') } },
        { district: { $regex: new RegExp(search, 'i') } },
        { address: { $regex: new RegExp(search, 'i') } },
      ];
    }

    if (available === 'true') {
      filter.availableCapacity = { $gt: 0 };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const warehouses = await Warehouse.find(filter)
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Warehouse.countDocuments(filter);

    return ApiResponse.success(res, {
      warehouses,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/warehouses/nearby
 * Get nearby warehouses based on GPS coordinates
 */
exports.getNearbyWarehouses = async (req, res, next) => {
  try {
    const { latitude, longitude, maxDistance = 100 } = req.query;

    if (!latitude || !longitude) {
      return ApiResponse.badRequest(res, 'Latitude and longitude are required.');
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    const maxDist = parseFloat(maxDistance) * 1000; // Convert km to meters

    // Use MongoDB geospatial query
    const warehouses = await Warehouse.find({
      isActive: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lng, lat],
          },
          $maxDistance: maxDist,
        },
      },
    }).limit(50);

    // Calculate distance for each warehouse
    const warehousesWithDistance = warehouses.map((warehouse) => {
      const distance = calculateDistance(
        lat,
        lng,
        warehouse.location.coordinates[1],
        warehouse.location.coordinates[0]
      );
      return {
        ...warehouse.toObject(),
        distance,
      };
    });

    return ApiResponse.success(res, { warehouses: warehousesWithDistance });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/warehouses/:id
 * Get warehouse details
 */
exports.getWarehouseById = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id);
    if (!warehouse) {
      return ApiResponse.notFound(res, 'Warehouse not found.');
    }
    return ApiResponse.success(res, warehouse);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/warehouses/:id
 * Update warehouse details (Manager only)
 */
exports.updateWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!warehouse) {
      return ApiResponse.notFound(res, 'Warehouse not found.');
    }

    return ApiResponse.success(res, warehouse, 'Warehouse updated successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/warehouses/:id/capacity
 * Update warehouse capacity (Manager only)
 */
exports.updateCapacity = async (req, res, next) => {
  try {
    const { availableCapacity } = req.body;
    const warehouse = await Warehouse.findById(req.params.id);

    if (!warehouse) {
      return ApiResponse.notFound(res, 'Warehouse not found.');
    }

    if (availableCapacity > warehouse.totalCapacity) {
      return ApiResponse.badRequest(res, 'Available capacity cannot exceed total capacity.');
    }

    warehouse.availableCapacity = availableCapacity;
    await warehouse.save();

    return ApiResponse.success(res, warehouse, 'Capacity updated successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/warehouses/:id/reports
 * Get warehouse reports (Manager only)
 */
exports.getWarehouseReports = async (req, res, next) => {
  try {
    const Booking = require('../models/Booking');
    const warehouseId = req.params.id;

    const totalBookings = await Booking.countDocuments({ warehouseId });
    const pendingBookings = await Booking.countDocuments({ warehouseId, status: 'Pending' });
    const acceptedBookings = await Booking.countDocuments({ warehouseId, status: 'Accepted' });
    const rejectedBookings = await Booking.countDocuments({ warehouseId, status: 'Rejected' });
    const checkedInBookings = await Booking.countDocuments({ warehouseId, status: 'CheckedIn' });
    const checkedOutBookings = await Booking.countDocuments({ warehouseId, status: 'CheckedOut' });

    // Get crop distribution
    const cropDistribution = await Booking.aggregate([
      { $match: { warehouseId: require('mongoose').Types.ObjectId.createFromHexString(warehouseId) } },
      { $group: { _id: '$cropName', totalQuantity: { $sum: '$quantity' }, count: { $sum: 1 } } },
      { $sort: { totalQuantity: -1 } },
    ]);

    // Get monthly bookings for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyBookings = await Booking.aggregate([
      {
        $match: {
          warehouseId: require('mongoose').Types.ObjectId.createFromHexString(warehouseId),
          bookingDate: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$bookingDate' } },
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const warehouse = await require('../models/Warehouse').findById(warehouseId);

    return ApiResponse.success(res, {
      warehouse: {
        name: warehouse?.name,
        totalCapacity: warehouse?.totalCapacity,
        availableCapacity: warehouse?.availableCapacity,
        usedCapacity: warehouse ? warehouse.totalCapacity - warehouse.availableCapacity : 0,
      },
      bookingStats: {
        total: totalBookings,
        pending: pendingBookings,
        accepted: acceptedBookings,
        rejected: rejectedBookings,
        checkedIn: checkedInBookings,
        checkedOut: checkedOutBookings,
      },
      cropDistribution,
      monthlyBookings,
    });
  } catch (error) {
    next(error);
  }
};
