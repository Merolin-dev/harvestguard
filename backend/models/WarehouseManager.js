const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const warehouseManagerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
    },
    fcmToken: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      default: 'manager',
      immutable: true,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
warehouseManagerSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
warehouseManagerSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
warehouseManagerSchema.methods.toJSON = function () {
  const manager = this.toObject();
  delete manager.password;
  return manager;
};

module.exports = mongoose.model('WarehouseManager', warehouseManagerSchema);
