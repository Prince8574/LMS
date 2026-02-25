const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB connection
const MONGODB_URI = 'mongodb://localhost:27017/learnsync';

async function fixDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Drop students collection to remove corrupt indexes
    try {
      await mongoose.connection.db.collection('students').drop();
      console.log('✅ Dropped students collection');
    } catch (err) {
      console.log('ℹ️  Students collection does not exist or already dropped');
    }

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
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      studentId: { type: String, required: true, unique: true },
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      phone: String,
      dateOfBirth: Date,
      address: String,
      enrollmentDate: { type: Date, default: Date.now },
      status: { type: String, enum: ['active', 'suspended', 'blocked', 'graduated'], default: 'active' },
      avatar: String,
    }, { timestamps: true });

    const User = mongoose.model('User', UserSchema);
    const Student = mongoose.model('Student', StudentSchema);

    // Clean up existing test user
    await User.deleteMany({ email: 'student@example.com' });
    console.log('✅ Cleaned up existing test user');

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
    console.log('\n🎉 Database fixed and test student created!');
    console.log('📧 Email: student@example.com');
    console.log('🔒 Password: password123');
    console.log('🆔 Student ID:', student.studentId);
    console.log('\nYou can now login at http://localhost:3006/login');

    await mongoose.disconnect();
    console.log('\n✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    await mongoose.disconnect();
  }
}

fixDatabase();
