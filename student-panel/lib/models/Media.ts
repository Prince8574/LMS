import mongoose from 'mongoose';

const MediaSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    enum: ['video', 'pdf', 'image', 'document', 'audio', 'other'],
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    enum: ['lecture', 'assignment', 'resource', 'reference', 'other'],
    default: 'resource'
  },
  tags: [{
    type: String,
    trim: true
  }],
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  downloads: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  duration: {
    type: Number // For videos/audio in seconds
  },
  metadata: {
    type: Map,
    of: String
  }
}, {
  timestamps: true
});

// Indexes
MediaSchema.index({ uploadedBy: 1, createdAt: -1 });
MediaSchema.index({ type: 1, category: 1 });
MediaSchema.index({ tags: 1 });
MediaSchema.index({ courseId: 1 });

export default mongoose.models.Media || mongoose.model('Media', MediaSchema);
