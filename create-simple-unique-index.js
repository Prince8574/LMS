// Create simple unique index on enrollments
const mongoose = require('mongoose');

async function createUniqueIndex() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnsync');
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('enrollments');

    // Remove duplicate enrollments first
    console.log('\n🧹 Cleaning up duplicate enrollments...');
    const enrollments = await collection.find({}).toArray();
    const seen = new Map();
    const toDelete = [];

    for (const enrollment of enrollments) {
      if (!enrollment.student_id || !enrollment.course_id) {
        console.log('⚠️  Found enrollment with null values, deleting:', enrollment._id);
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
      console.log(`✅ Deleted ${toDelete.length} duplicate/invalid enrollments`);
    } else {
      console.log('✅ No duplicates found');
    }

    // Drop existing indexes
    console.log('\n🔧 Dropping old indexes...');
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

    // Create unique compound index
    console.log('\n🔨 Creating unique compound index...');
    await collection.createIndex(
      { student_id: 1, course_id: 1 },
      { 
        unique: true,
        name: 'unique_student_course'
      }
    );
    console.log('✅ Created unique index on student_id and course_id');

    // Show final indexes
    console.log('\n📋 Final Indexes:');
    const finalIndexes = await collection.indexes();
    finalIndexes.forEach(index => {
      console.log(JSON.stringify(index, null, 2));
    });

    // Count enrollments
    const count = await collection.countDocuments();
    console.log(`\n📊 Total enrollments: ${count}`);

    console.log('\n✅ Index creation complete!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
  }
}

createUniqueIndex();
