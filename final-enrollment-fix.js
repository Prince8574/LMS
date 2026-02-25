// Final comprehensive enrollment fix
const mongoose = require('mongoose');

async function finalFix() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnsync');
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('enrollments');

    // Step 1: Remove all invalid enrollments
    console.log('\n🧹 Step 1: Cleaning invalid enrollments...');
    const invalidResult = await collection.deleteMany({
      $or: [
        { student_id: null },
        { course_id: null },
        { student_id: { $exists: false } },
        { course_id: { $exists: false } },
        { studentId: null },
        { courseId: null }
      ]
    });
    console.log(`✅ Deleted ${invalidResult.deletedCount} invalid enrollments`);

    // Step 2: Drop all indexes except _id
    console.log('\n🔧 Step 2: Dropping old indexes...');
    const indexes = await collection.indexes();
    for (const index of indexes) {
      if (index.name !== '_id_') {
        try {
          await collection.dropIndex(index.name);
          console.log(`✅ Dropped ${index.name}`);
        } catch (err) {
          console.log(`⚠️  Could not drop ${index.name}`);
        }
      }
    }

    // Step 3: Remove duplicates (keep only the first one)
    console.log('\n🧹 Step 3: Removing duplicates...');
    const enrollments = await collection.find({}).toArray();
    const seen = new Map();
    const toDelete = [];

    for (const enrollment of enrollments) {
      // Skip if missing required fields
      if (!enrollment.student_id || !enrollment.course_id) {
        toDelete.push(enrollment._id);
        continue;
      }
      
      const key = `${enrollment.student_id}_${enrollment.course_id}`;
      if (seen.has(key)) {
        toDelete.push(enrollment._id);
      } else {
        seen.set(key, enrollment._id);
      }
    }

    if (toDelete.length > 0) {
      await collection.deleteMany({ _id: { $in: toDelete } });
      console.log(`✅ Deleted ${toDelete.length} duplicate enrollments`);
    } else {
      console.log('✅ No duplicates found');
    }

    // Step 4: Create unique compound index
    console.log('\n🔨 Step 4: Creating unique compound index...');
    await collection.createIndex(
      { student_id: 1, course_id: 1 },
      { 
        unique: true,
        name: 'unique_student_course',
        background: true
      }
    );
    console.log('✅ Created unique index on student_id and course_id');

    // Step 5: Verify final state
    console.log('\n📊 Step 5: Final verification...');
    const finalIndexes = await collection.indexes();
    console.log('Indexes:');
    finalIndexes.forEach(index => {
      console.log(`  - ${index.name}:`, JSON.stringify(index.key));
    });

    const finalCount = await collection.countDocuments();
    console.log(`Total enrollments: ${finalCount}`);

    const invalidCount = await collection.countDocuments({
      $or: [
        { student_id: null },
        { course_id: null },
        { student_id: { $exists: false } },
        { course_id: { $exists: false } }
      ]
    });
    console.log(`Invalid enrollments: ${invalidCount}`);

    if (invalidCount === 0) {
      console.log('\n✅ ALL CHECKS PASSED! Enrollment system is ready.');
    } else {
      console.log('\n⚠️  Warning: Still have invalid enrollments');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
  }
}

finalFix();
