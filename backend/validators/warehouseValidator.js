const Joi = require('joi');

const updateWarehouseSchema = Joi.object({
  name: Joi.string().max(200).optional(),
  address: Joi.string().optional(),
  totalCapacity: Joi.number().min(0).optional(),
  availableCapacity: Joi.number().min(0).optional(),
  contactNumber: Joi.string().optional(),
  facilities: Joi.array().items(Joi.string()).optional(),
  isActive: Joi.boolean().optional(),
});

const updateCapacitySchema = Joi.object({
  availableCapacity: Joi.number().min(0).required().messages({
    'number.min': 'Available capacity must be at least 0',
    'any.required': 'Available capacity is required',
  }),
});

module.exports = {
  updateWarehouseSchema,
  updateCapacitySchema,
};
