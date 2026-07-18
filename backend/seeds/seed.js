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

    // Group warehouses by district
    const warehousesByDistrict = {};
    warehousesData.forEach((w) => {
      if (!warehousesByDistrict[w.district]) {
        warehousesByDistrict[w.district] = [];
      }
      warehousesByDistrict[w.district].push(w);
    });

    const districts = Object.keys(warehousesByDistrict);
    console.log(`👤 Creating ${districts.length} warehouse managers (one per city)...`);

    const managerCredentials = [];
    let mobileCounter = 9876543000;

    for (const district of districts) {
      const districtLower = district.toLowerCase().replace(/\s+/g, '');
      const email = `manager.${districtLower}@harvestguard.com`;
      const password = 'manager123';

      // Create manager for this district
      const manager = await WarehouseManager.create({
        name: `${district} Manager`,
        email,
        mobile: String(mobileCounter++),
        password,
      });

      // Create warehouses for this district with manager reference
      const warehouseDocs = warehousesByDistrict[district].map((w) => ({
        ...w,
        managerId: manager._id,
        isActive: true,
      }));
      const createdWarehouses = await Warehouse.insertMany(warehouseDocs);

      // Link first warehouse of this district to the manager
      manager.warehouseId = createdWarehouses[0]._id;
      await manager.save();

      managerCredentials.push({
        district,
        email,
        password,
        warehouses: createdWarehouses.length,
      });
    }

    console.log(`✅ ${districts.length} managers created with their warehouses`);

    // Also create the original default manager for backward compatibility
    const defaultManager = await WarehouseManager.create({
      name: 'Admin Manager',
      email: 'manager@harvestguard.com',
      mobile: '9876540000',
      password: 'manager123',
    });
    console.log('✅ Default admin manager also created');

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
    console.log('✅ Default farmer created');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('─'.repeat(70));
    console.log('   FARMER:');
    console.log('   Email: farmer@harvestguard.com  | Password: farmer123');
    console.log('─'.repeat(70));
    console.log('   DEFAULT MANAGER:');
    console.log('   Email: manager@harvestguard.com | Password: manager123');
    console.log('─'.repeat(70));
    console.log('   CITY-WISE MANAGERS (all passwords: manager123):');
    managerCredentials.forEach((m) => {
      console.log(`   ${m.district.padEnd(20)} → ${m.email} (${m.warehouses} warehouse${m.warehouses > 1 ? 's' : ''})`);
    });
    console.log('─'.repeat(70));

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();

