const mongoose = require('mongoose');

const warehouseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Warehouse name is required'],
      trim: true,
      maxlength: 200,
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    totalCapacity: {
      type: Number,
      required: [true, 'Total capacity is required'],
      min: 0,
    },
    availableCapacity: {
      type: Number,
      required: [true, 'Available capacity is required'],
      min: 0,
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
    },
    managerName: {
      type: String,
      trim: true,
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WarehouseManager',
    },
    facilities: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create 2dsphere index for geospatial queries
warehouseSchema.index({ location: '2dsphere' });

// Index for district-based queries
warehouseSchema.index({ district: 1 });

module.exports = mongoose.model('Warehouse', warehouseSchema);
