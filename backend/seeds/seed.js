require('dotenv').config();
const mongoose = require('mongoose');
const config = require('../config/environment');
const District = require('../models/District');
const Warehouse = require('../models/Warehouse');
const WarehouseManager = require('../models/WarehouseManager');
const Farmer = require('../models/Farmer');
const districtsData = require('./districts');
const warehousesData = require('./warehouses');

const seedDatabase = async () => {
  try {
    console.log('🌱 Connecting to MongoDB...');
    await mongoose.connect(config.mongoUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await District.deleteMany({});
    await Warehouse.deleteMany({});
    await WarehouseManager.deleteMany({});
    await Farmer.deleteMany({});

    // Seed districts
    console.log('📍 Seeding 38 Tamil Nadu districts...');
    await District.insertMany(districtsData);
    console.log(`✅ ${districtsData.length} districts seeded`);

    // Create a default warehouse manager
    console.log('👤 Creating default warehouse manager...');
    const manager = await WarehouseManager.create({
      name: 'Admin Manager',
      email: 'manager@harvestguard.com',
      mobile: '9876543000',
      password: 'manager123',
    });
    console.log('✅ Default manager created (email: manager@harvestguard.com, password: manager123)');

    // Seed warehouses with manager reference
    console.log('🏢 Seeding warehouses...');
    const warehousesWithManager = warehousesData.map((w) => ({
      ...w,
      managerId: manager._id,
      isActive: true,
    }));
    const createdWarehouses = await Warehouse.insertMany(warehousesWithManager);
    console.log(`✅ ${createdWarehouses.length} warehouses seeded`);

    // Link first warehouse to the manager
    manager.warehouseId = createdWarehouses[0]._id;
    await manager.save();

    // Create a default farmer
    console.log('🌾 Creating default test farmer...');
    await Farmer.create({
      name: 'Test Farmer',
      email: 'farmer@harvestguard.com',
      mobile: '9876543210',
      password: 'farmer123',
      address: '12, Anna Nagar, Chennai',
      district: 'Chennai',
    });
    console.log('✅ Default farmer created (email: farmer@harvestguard.com, password: farmer123)');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('   Farmer  Email: farmer@harvestguard.com  | Password: farmer123');
    console.log('   Manager Email: manager@harvestguard.com | Password: manager123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
