// Complete enrollment fix - clean everything and setup fresh
const mongoose = require('mongoose');

async function completeFixNow() {
  try {
    console.log('🔧 COMPLETE ENROLLMENT FIX - STARTING...\n');

    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnsync');
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;
    const enrollmentsCollection = db.collection('enrollments');

    // Step 1: DELETE ALL ENROLLMENTS (fresh start)
    console.log('🗑️  Step 1: Deleting ALL enrollments for fresh start...');
    const deleteResult = await enrollmentsCollection.deleteMany({});
    console.log(`✅ Deleted ${deleteResult.deletedCount} enrollments\n`);

    // Step 2: DROP ALL INDEXES
    console.log('🔧 Step 2: Dropping all indexes...');
    try {
      await enrollmentsCollection.dropIndexes();
      console.log('✅ All indexes dropped\n');
    } catch (err) {
      console.log('ℹ️  No indexes to drop\n');
    }

    // Step 3: CREATE UNIQUE INDEX
    console.log('🔨 Step 3: Creating unique index...');
    await enrollmentsCollection.createIndex(
      { student_id: 1, course_id: 1 },
      { 
        unique: true,
        name: 'unique_student_course',
        background: true
      }
    );
    console.log('✅ Unique index created on student_id and course_id\n');

    // Step 4: VERIFY SETUP
    console.log('📊 Step 4: Verifying setup...');
    const indexes = await enrollmentsCollection.indexes();
    console.log('Current indexes:');
    indexes.forEach(index => {
      console.log(`  - ${index.name}:`, JSON.stringify(index.key), index.unique ? '(UNIQUE)' : '');
    });
    console.log('');

    const enrollmentCount = await enrollmentsCollection.countDocuments();
    console.log(`Total enrollments: ${enrollmentCount}`);
    console.log('');

    // Step 5: CHECK STUDENTS AND COURSES
    const studentsCount = await db.collection('students').countDocuments();
    const coursesCount = await db.collection('courses').countDocuments();
    
    console.log('📋 Step 5: Data availability:');
    console.log(`Students: ${studentsCount}`);
    console.log(`Courses: ${coursesCount}`);
    console.log('');

    if (studentsCount === 0) {
      console.log('⚠️  WARNING: No students found!');
      console.log('Create a student first or register at http://localhost:3006/register\n');
    }

    if (coursesCount === 0) {
      console.log('⚠️  WARNING: No courses found!');
      console.log('Create courses from admin panel first\n');
    }

    // Final message
    console.log('========================================');
    console.log('✅ COMPLETE FIX APPLIED!');
    console.log('========================================');
    console.log('');
    console.log('NEXT STEPS:');
    console.log('1. cd student-panel');
    console.log('2. Press Ctrl+C to stop server');
    console.log('3. rmdir /s /q .next');
    console.log('4. npm run dev');
    console.log('5. Clear browser localStorage (F12 → Application → Local Storage → Clear All)');
    console.log('6. Login fresh at http://localhost:3006/login');
    console.log('7. Try enrolling in a course');
    console.log('');
    console.log('Database is now CLEAN and READY!');
    console.log('');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

completeFixNow();
