require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  try {
    await connectDB();

    const hubCount = await Hub.countDocuments();
    if (hubCount === 0) {
      await Hub.insertMany([
        {
          name: 'Vadodara Central Hub',
          city: 'Vadodara',
          pincode: '390001',
          isOperational: true,
        },
        {
          name: 'Ahmedabad West Hub',
          city: 'Ahmedabad',
          pincode: '380015',
          isOperational: true,
        },
        {
          name: 'Surat Ring Road Hub',
          city: 'Surat',
          pincode: '395002',
          isOperational: true,
        },
        {
          name: 'Rajkot Maintenance Hub',
          city: 'Rajkot',
          pincode: '360001',
          isOperational: false,
        },
      ]);
      console.log('Seeded 4 hubs (1 with isOperational: false).');
    } else {
      console.log(`Hubs already present (${hubCount}), skipping hub seed.`);
    }

    const existingCustomer = await Customer.findOne({ email: 'keyur@swiftparcel.in' });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash('Customer@123', 10);
      await Customer.create({
        name: 'Keyur Rana',
        email: 'keyur@swiftparcel.in',
        password: hashedPassword,
        phone: '9876543210',
        role: 'customer',
      });
      console.log('Seeded demo customer: keyur@swiftparcel.in / Customer@123');
    }

    const existingAgent = await Customer.findOne({ email: 'agent@swiftparcel.in' });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: 'agent@swiftparcel.in',
        password: hashedPassword,
        phone: '9988776655',
        role: 'agent',
      });
      console.log('Seeded demo agent: agent@swiftparcel.in / Agent@123');
    }

    await mongoose.disconnect();
    console.log('Seed complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
};

seedData();
