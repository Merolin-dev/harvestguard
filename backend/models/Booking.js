const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
    },
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      required: [true, 'Farmer ID is required'],
    },
    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
      required: [true, 'Warehouse ID is required'],
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0.1, 'Quantity must be at least 0.1 tonnes'],
    },
    harvestDate: {
      type: Date,
      required: [true, 'Harvest date is required'],
    },
    storageDate: {
      type: Date,
      required: [true, 'Preferred storage date is required'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'CheckedIn', 'CheckedOut', 'Cancelled'],
      default: 'Pending',
    },
    assignedSpace: {
      type: String,
      default: '',
    },
    remarks: {
      type: String,
      default: '',
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
    checkinDate: {
      type: Date,
    },
    checkoutDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate booking ID before saving
bookingSchema.pre('save', async function (next) {
  if (this.isNew && !this.bookingId) {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await mongoose.model('Booking').countDocuments();
    this.bookingId = `HG-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Indexes for common queries
bookingSchema.index({ farmerId: 1, status: 1 });
bookingSchema.index({ warehouseId: 1, status: 1 });
bookingSchema.index({ bookingDate: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
