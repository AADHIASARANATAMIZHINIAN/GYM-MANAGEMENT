import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import connectDB from './config/db.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@gym.com' });
    
    if (adminExists) {
      console.log('❌ Admin user already exists');
      process.exit(0);
    }

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@gym.com',
      password: 'admin123',
      role: 'Admin',
      phone: '+1234567890',
      address: '123 Gym Street',
      isActive: true,
    });

    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@gym.com');
    console.log('🔑 Password: admin123');
    console.log('\n⚠️  Please change the password after first login!\n');

    // Create a sample member
    const member = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'member123',
      role: 'Member',
      phone: '+9876543210',
      address: '456 Member Avenue',
      membershipType: 'Monthly',
      membershipStartDate: new Date(),
      membershipEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
    });

    console.log('✅ Sample member created!');
    console.log('📧 Email: john@example.com');
    console.log('🔑 Password: member123\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedAdmin();
