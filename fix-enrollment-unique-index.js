// Fix enrollment unique index properly
const mongoose = require('mongoose');

async function fixUniqueIndex() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnsync');
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('enrollments');

    // Drop all existing indexes except _id
    console.log('\n🔧 Dropping all indexes...');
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

    // Remove duplicate enrollments first
    console.log('\n🧹 Cleaning up duplicate enrollments...');
    const enrollments = await collection.find({}).toArray();
    const seen = new Set();
    const toDelete = [];

    for (const enrollment of enrollments) {
      const key = `${enrollment.student_id}_${enrollment.course_id}`;
      if (seen.has(key)) {
        toDelete.push(enrollment._id);
      } else {
        seen.add(key);
      }
    }

    if (toDelete.length > 0) {
      await collection.deleteMany({ _id: { $in: toDelete } });
      console.log(`✅ Deleted ${toDelete.length} duplicate enrollments`);
    } else {
      console.log('✅ No duplicates found');
    }

    // Create unique compound index with partial filter (only when both fields exist)
    console.log('\n🔨 Creating unique compound index...');
    await collection.createIndex(
      { student_id: 1, course_id: 1 },
      { 
        unique: true,
        partialFilterExpression: {
          student_id: { $exists: true, $ne: null },
          course_id: { $exists: true, $ne: null }
        },
        name: 'unique_student_course'
      }
    );
    console.log('✅ Created unique index with partial filter');

    // Show final indexes
    console.log('\n📋 Final Indexes:');
    const finalIndexes = await collection.indexes();
    finalIndexes.forEach(index => {
      console.log(JSON.stringify(index, null, 2));
    });

    console.log('\n✅ Unique index fix complete!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
  }
}

fixUniqueIndex();
