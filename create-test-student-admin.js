// Create Test Student for Admin Panel
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function createTestStudent() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Import models
    const User = require('./lib/models/User').default;
    const Student = require('./lib/models/Student').default;

    // Check if test student already exists
    const existingUser = await User.findOne({ email: 'test.student@example.com' });
    
    if (existingUser) {
      console.log('ℹ️  Test student already exists');
      const student = await Student.findOne({ user_id: existingUser._id });
      console.log('Student ID:', student._id);
      console.log('User ID:', existingUser._id);
      console.log('Name:', existingUser.name);
      console.log('Email:', existingUser.email);
      await mongoose.connection.close();
      return;
    }

    console.log('📝 Creating test student...');

    // Create user
    const user = await User.create({
      name: 'Test Student',
      email: 'test.student@example.com',
      password: 'password123',
      phone: '+1234567890',
      role: 'student',
      is_active: true
    });

    console.log('✅ User created:', user._id);

    // Create student
    const student = await Student.create({
      user_id: user._id,
      initials: 'TS',
      color: '#3b82f6',
      device: 'Android',
      status: 'active',
      courses_enrolled: 0,
      avg_progress: 0
    });

    console.log('✅ Student created:', student._id);
    console.log('\n📊 Test Student Details:');
    console.log('Name:', user.name);
    console.log('Email:', user.email);
    console.log('Password: password123');
    console.log('Student ID:', student._id);
    console.log('User ID:', user._id);
    console.log('\n✅ Test student created successfully!');

    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createTestStudent();
