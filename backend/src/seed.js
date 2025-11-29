// Seed script for Harar Grand Hotel
require('dotenv').config();
const mongoose = require('mongoose');

const User = require('./models/User');
const Room = require('./models/Room');
const Customer = require('./models/Customer');
const Staff = require('./models/Staff');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel_management');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Room.deleteMany({});
    await Customer.deleteMany({});
    await Staff.deleteMany({});

    // Create admin user for Chari
    const admin = await User.create({
      name: 'Chari',
      email: 'chari@hotel.com',
      password: 'chari123',
      role: 'admin',
      phone: '+251 25 666 1234'
    });
    console.log('Admin created:', admin.email);

    // Create sample rooms for Harar Grand Hotel
    const rooms = await Room.insertMany([
      { roomNumber: '101', type: 'single', pricePerNight: 1500, capacity: 1, floor: 1, amenities: ['WiFi', 'TV', 'AC', 'Hot Water'], status: 'available', description: 'Cozy single room with city view' },
      { roomNumber: '102', type: 'single', pricePerNight: 1500, capacity: 1, floor: 1, amenities: ['WiFi', 'TV', 'AC', 'Hot Water'], status: 'available', description: 'Comfortable single room' },
      { roomNumber: '103', type: 'single', pricePerNight: 1500, capacity: 1, floor: 1, amenities: ['WiFi', 'TV', 'AC', 'Hot Water'], status: 'available', description: 'Single room with garden view' },
      { roomNumber: '201', type: 'double', pricePerNight: 2500, capacity: 2, floor: 2, amenities: ['WiFi', 'TV', 'AC', 'Hot Water', 'Mini Bar'], status: 'available', description: 'Spacious double room' },
      { roomNumber: '202', type: 'double', pricePerNight: 2500, capacity: 2, floor: 2, amenities: ['WiFi', 'TV', 'AC', 'Hot Water', 'Mini Bar'], status: 'available', description: 'Double room with balcony' },
      { roomNumber: '203', type: 'double', pricePerNight: 2500, capacity: 2, floor: 2, amenities: ['WiFi', 'TV', 'AC', 'Hot Water', 'Mini Bar'], status: 'occupied', description: 'Double room with Harar wall view' },
      { roomNumber: '301', type: 'deluxe', pricePerNight: 4000, capacity: 3, floor: 3, amenities: ['WiFi', 'TV', 'AC', 'Hot Water', 'Mini Bar', 'Balcony', 'Room Service'], status: 'available', description: 'Deluxe room with panoramic view' },
      { roomNumber: '302', type: 'deluxe', pricePerNight: 4000, capacity: 3, floor: 3, amenities: ['WiFi', 'TV', 'AC', 'Hot Water', 'Mini Bar', 'Balcony', 'Room Service'], status: 'available', description: 'Deluxe suite with living area' },
      { roomNumber: '401', type: 'vip', pricePerNight: 6500, capacity: 4, floor: 4, amenities: ['WiFi', 'TV', 'AC', 'Hot Water', 'Mini Bar', 'Balcony', 'Jacuzzi', 'Room Service', 'Butler Service'], status: 'available', description: 'VIP Presidential Suite' },
      { roomNumber: '402', type: 'vip', pricePerNight: 6500, capacity: 4, floor: 4, amenities: ['WiFi', 'TV', 'AC', 'Hot Water', 'Mini Bar', 'Balcony', 'Jacuzzi', 'Room Service', 'Butler Service'], status: 'available', description: 'VIP Royal Suite with Harar view' },
    ]);
    console.log(`${rooms.length} rooms created`);

    // Create sample customers
    const customers = await Customer.insertMany([
      { firstName: 'Abebe', lastName: 'Kebede', email: 'abebe@gmail.com', phone: '+251911234567', idType: 'national_id', idNumber: 'ET456789', vipStatus: true, totalStays: 5, totalSpent: 25000 },
      { firstName: 'Fatuma', lastName: 'Mohammed', email: 'fatuma@gmail.com', phone: '+251922345678', idType: 'national_id', idNumber: 'ET567890', totalStays: 2, totalSpent: 8000 },
      { firstName: 'John', lastName: 'Smith', email: 'john.smith@email.com', phone: '+1234567890', idType: 'passport', idNumber: 'US123456', totalStays: 1, totalSpent: 6500 },
      { firstName: 'Ahmed', lastName: 'Hassan', email: 'ahmed@gmail.com', phone: '+251933456789', idType: 'national_id', idNumber: 'ET678901', totalStays: 3, totalSpent: 12000 },
      { firstName: 'Sara', lastName: 'Tesfaye', email: 'sara@gmail.com', phone: '+251944567890', idType: 'driving_license', idNumber: 'DL789012', vipStatus: true, totalStays: 8, totalSpent: 45000 },
    ]);
    console.log(`${customers.length} customers created`);

    // Create sample staff
    const staffMembers = await Staff.insertMany([
      { firstName: 'Meron', lastName: 'Haile', email: 'meron@hararhotel.com', phone: '+251955678901', position: 'manager', salary: 25000, department: 'Management' },
      { firstName: 'Dawit', lastName: 'Girma', email: 'dawit@hararhotel.com', phone: '+251966789012', position: 'receptionist', salary: 12000, department: 'Front Office' },
      { firstName: 'Hana', lastName: 'Bekele', email: 'hana@hararhotel.com', phone: '+251977890123', position: 'receptionist', salary: 12000, department: 'Front Office' },
      { firstName: 'Yonas', lastName: 'Tadesse', email: 'yonas@hararhotel.com', phone: '+251988901234', position: 'housekeeping', salary: 8000, department: 'Housekeeping' },
      { firstName: 'Tigist', lastName: 'Alemu', email: 'tigist@hararhotel.com', phone: '+251999012345', position: 'housekeeping', salary: 8000, department: 'Housekeeping' },
      { firstName: 'Solomon', lastName: 'Desta', email: 'solomon@hararhotel.com', phone: '+251910123456', position: 'security', salary: 10000, department: 'Security' },
      { firstName: 'Kidist', lastName: 'Worku', email: 'kidist@hararhotel.com', phone: '+251921234567', position: 'maintenance', salary: 9000, department: 'Maintenance' },
    ]);
    console.log(`${staffMembers.length} staff members created`);

    console.log('\n✅ Seed completed successfully!');
    console.log('\n🏨 Harar Grand Hotel - Ready to serve!');
    console.log('\nLogin credentials for Chari:');
    console.log('Email: chari@hotel.com');
    console.log('Password: chari123');
    console.log('\n📍 Location: Harar, Ethiopia');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
