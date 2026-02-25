// Complete fix for student enrollment
const mongoose = require('mongoose');

async function completeFix() {
  try {
    console.log('🔧 Starting Complete Enrollment Fix...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnsync');
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;
    const enrollmentsCollection = db.collection('enrollments');

    // Step 1: Check and remove invalid enrollments
    console.log('📋 Step 1: Checking for invalid enrollments...');
    const invalidEnrollments = await enrollmentsCollection.find({
      $or: [
        { student_id: null },
        { course_id: null },
        { student_id: { $exists: false } },
        { course_id: { $exists: false } }
      ]
    }).toArray();

    console.log(`Found ${invalidEnrollments.length} invalid enrollments`);

    if (invalidEnrollments.length > 0) {
      console.log('Deleting invalid enrollments...');
      const deleteResult = await enrollmentsCollection.deleteMany({
        $or: [
          { student_id: null },
          { course_id: null },
          { student_id: { $exists: false } },
          { course_id: { $exists: false } }
        ]
      });
      console.log(`✅ Deleted ${deleteResult.deletedCount} invalid enrollments\n`);
    } else {
      console.log('✅ No invalid enrollments found\n');
    }

    // Step 2: Check indexes
    console.log('📋 Step 2: Checking indexes...');
    const indexes = await enrollmentsCollection.indexes();
    console.log('Current indexes:');
    indexes.forEach(index => {
      console.log(`  - ${index.name}:`, JSON.stringify(index.key));
    });
    console.log('');

    // Step 3: Verify unique index exists
    const hasUniqueIndex = indexes.some(idx => 
      idx.name === 'unique_student_course' && idx.unique === true
    );

    if (!hasUniqueIndex) {
      console.log('⚠️  Unique index missing, creating...');
      
      // First remove duplicates
      const allEnrollments = await enrollmentsCollection.find({}).toArray();
      const seen = new Map();
      const toDelete = [];

      for (const enrollment of allEnrollments) {
        if (!enrollment.student_id || !enrollment.course_id) continue;
        
        const key = `${enrollment.student_id}_${enrollment.course_id}`;
        if (seen.has(key)) {
          toDelete.push(enrollment._id);
        } else {
          seen.set(key, enrollment._id);
        }
      }

      if (toDelete.length > 0) {
        await enrollmentsCollection.deleteMany({ _id: { $in: toDelete } });
        console.log(`✅ Removed ${toDelete.length} duplicates`);
      }

      // Create unique index
      await enrollmentsCollection.createIndex(
        { student_id: 1, course_id: 1 },
        { unique: true, name: 'unique_student_course' }
      );
      console.log('✅ Created unique index\n');
    } else {
      console.log('✅ Unique index exists\n');
    }

    // Step 4: Check students and courses
    console.log('📋 Step 3: Checking data...');
    const studentsCount = await db.collection('students').countDocuments();
    const coursesCount = await db.collection('courses').countDocuments();
    const enrollmentsCount = await enrollmentsCollection.countDocuments();

    console.log(`Students: ${studentsCount}`);
    console.log(`Courses: ${coursesCount}`);
    console.log(`Enrollments: ${enrollmentsCount}`);
    console.log('');

    // Step 5: Sample data check
    if (studentsCount > 0 && coursesCount > 0) {
      const sampleStudent = await db.collection('students').findOne();
      const sampleCourse = await db.collection('courses').findOne();

      console.log('📋 Step 4: Sample Data');
      console.log('Sample Student:');
      console.log(`  ID: ${sampleStudent._id}`);
      console.log(`  Email: ${sampleStudent.email}`);
      console.log(`  Name: ${sampleStudent.name}`);
      console.log('');
      console.log('Sample Course:');
      console.log(`  ID: ${sampleCourse._id}`);
      console.log(`  Title: ${sampleCourse.title}`);
      console.log('');
    }

    // Final status
    console.log('========================================');
    console.log('✅ COMPLETE FIX APPLIED SUCCESSFULLY!');
    console.log('========================================');
    console.log('');
    console.log('Next Steps:');
    console.log('1. Restart student panel server (Ctrl+C then npm run dev)');
    console.log('2. Clear browser cache and localStorage');
    console.log('3. Login again to get fresh token');
    console.log('4. Try enrolling in a course');
    console.log('5. Check terminal logs for detailed debugging');
    console.log('');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

completeFix();
