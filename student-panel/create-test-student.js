const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB connection
const MONGODB_URI = 'mongodb://localhost:27017/learnsync';

// User Schema
const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  avatar: String,
}, { timestamps: true });

// Student Schema
const StudentSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  studentId: String,
  name: String,
  email: String,
  phone: String,
  dateOfBirth: Date,
  address: String,
  enrollmentDate: Date,
  status: String,
  avatar: String,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Student = mongoose.models.Student || mongoose.model('Student', StudentSchema);

async function createTestStudent() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if test student already exists
    const existingUser = await User.findOne({ email: 'student@example.com' });
    if (existingUser) {
      console.log('✅ Test student already exists!');
      console.log('Email: student@example.com');
      console.log('Password: password123');
      await mongoose.disconnect();
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create user
    const user = await User.create({
      name: 'Test Student',
      email: 'student@example.com',
      password: hashedPassword,
      role: 'student',
    });

    console.log('✅ User created:', user.email);

    // Create student profile
    const student = await Student.create({
      userId: user._id,
      studentId: 'STU' + Date.now(),
      name: 'Test Student',
      email: 'student@example.com',
      phone: '+1234567890',
      status: 'active',
      enrollmentDate: new Date(),
    });

    console.log('✅ Student profile created:', student.studentId);
    console.log('\n🎉 Test student created successfully!');
    console.log('📧 Email: student@example.com');
    console.log('🔒 Password: password123');
    console.log('\nYou can now login at http://localhost:3006/login');

    await mongoose.disconnect();
    console.log('\n✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error:', error.message);
    await mongoose.disconnect();
  }
}

createTestStudent();
