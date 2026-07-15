const express = require('express');
const router = express.Router();
const warehouseController = require('../controllers/warehouseController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const validate = require('../middleware/validate');
const { updateWarehouseSchema, updateCapacitySchema } = require('../validators/warehouseValidator');

// All warehouse routes require authentication
router.use(auth);

// GET /api/warehouses - List warehouses (any authenticated user)
router.get('/', warehouseController.getWarehouses);

// GET /api/warehouses/nearby - Get nearby warehouses
router.get('/nearby', warehouseController.getNearbyWarehouses);

// GET /api/warehouses/:id - Get warehouse details
router.get('/:id', warehouseController.getWarehouseById);

// PUT /api/warehouses/:id - Update warehouse (Manager only)
router.put('/:id', roleCheck('manager'), validate(updateWarehouseSchema), warehouseController.updateWarehouse);

// PUT /api/warehouses/:id/capacity - Update capacity (Manager only)
router.put('/:id/capacity', roleCheck('manager'), validate(updateCapacitySchema), warehouseController.updateCapacity);

// GET /api/warehouses/:id/reports - Get reports (Manager only)
router.get('/:id/reports', roleCheck('manager'), warehouseController.getWarehouseReports);

module.exports = router;
