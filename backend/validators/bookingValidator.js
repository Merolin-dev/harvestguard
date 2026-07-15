const Joi = require('joi');

const createBookingSchema = Joi.object({
  warehouseId: Joi.string().required().messages({
    'any.required': 'Warehouse ID is required',
  }),
  cropName: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Crop name must be at least 2 characters',
    'any.required': 'Crop name is required',
  }),
  quantity: Joi.number().min(0.1).required().messages({
    'number.min': 'Quantity must be at least 0.1 tonnes',
    'any.required': 'Quantity is required',
  }),
  harvestDate: Joi.date().required().messages({
    'any.required': 'Harvest date is required',
  }),
  storageDate: Joi.date().required().messages({
    'any.required': 'Preferred storage date is required',
  }),
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid('Accepted', 'Rejected').required().messages({
    'any.only': 'Status must be either Accepted or Rejected',
    'any.required': 'Status is required',
  }),
  remarks: Joi.string().allow('').optional(),
  assignedSpace: Joi.string().allow('').optional(),
});

module.exports = {
  createBookingSchema,
  updateStatusSchema,
};
