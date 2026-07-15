const District = require('../models/District');
const ApiResponse = require('../utils/apiResponse');

/**
 * GET /api/districts
 * Get all Tamil Nadu districts
 */
exports.getDistricts = async (req, res, next) => {
  try {
    const { search } = req.query;
    let filter = {};

    if (search) {
      filter = {
        $or: [
          { name: { $regex: new RegExp(search, 'i') } },
          { tamilName: { $regex: new RegExp(search, 'i') } },
        ],
      };
    }

    const districts = await District.find(filter).sort({ name: 1 });
    return ApiResponse.success(res, districts);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/districts/:id
 * Get a single district
 */
exports.getDistrictById = async (req, res, next) => {
  try {
    const district = await District.findById(req.params.id);
    if (!district) {
      return ApiResponse.notFound(res, 'District not found.');
    }
    return ApiResponse.success(res, district);
  } catch (error) {
    next(error);
  }
};
