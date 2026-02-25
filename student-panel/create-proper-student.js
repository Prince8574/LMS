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

async function createProperStudent() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Delete existing test student
    await User.deleteMany({ email: 'kkkk1@gmail.com' });
    await Student.deleteMany({ email: 'kkkk1@gmail.com' });
    console.log('✅ Cleaned up existing test data');

    // Hash password
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create user
    const user = await User.create({
      name: 'kkkk',
      email: 'kkkk1@gmail.com',
      password: hashedPassword,
      role: 'student',
    });

    console.log('✅ User created:', user.email);

    // Create student profile with proper data
    const student = await Student.create({
      userId: user._id,
      studentId: 'STU1814916032',
      name: 'kkkk',
      email: 'kkkk1@gmail.com',
      phone: '+918574151850',
      dateOfBirth: new Date('2000-01-15'), // Proper past date
      address: '123 Main Street, Mumbai, Maharashtra, India',
      enrollmentDate: new Date('2024-01-15'), // Past enrollment date
      status: 'active',
    });

    console.log('✅ Student profile created:', student.studentId);
    console.log('\n🎉 Student created successfully with proper data!');
    console.log('📧 Email: kkkk1@gmail.com');
    console.log('🔒 Password: password123');
    console.log('🆔 Student ID:', student.studentId);
    console.log('📅 Date of Birth: 15/01/2000');
    console.log('📍 Address: 123 Main Street, Mumbai, Maharashtra, India');
    console.log('📅 Enrollment Date: 15/01/2024');
    console.log('\nYou can now login at http://localhost:3006/login');

    await mongoose.disconnect();
    console.log('\n✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error:', error.message);
    await mongoose.disconnect();
  }
}

createProperStudent();
