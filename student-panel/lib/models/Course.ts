import mongoose, { Schema, Document } from 'mongoose';

const ModuleSchema = new Schema({
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['video', 'text', 'quiz', 'assignment', 'interactive'],
    required: true
  },
  content: {
    type: String,
    default: ''
  },
  duration: {
    type: Number,
    default: 0
  },
  order: {
    type: Number,
    required: true
  },
  isCompleted: {
    type: Boolean,
    default: false
  }
});

export interface ICourse extends Document {
  title: string;
  description: string;
  instructor: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  thumbnail?: string;
  duration: string;
  status: 'draft' | 'published' | 'archived';
  enrolledStudents: number;
  completionRate: number;
  tags: string[];
  modules: any[];
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    instructor: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner'
    },
    thumbnail: String,
    duration: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft'
    },
    enrolledStudents: {
      type: Number,
      default: 0
    },
    completionRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    tags: [{
      type: String,
      trim: true
    }],
    modules: [ModuleSchema],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: false
    }
  },
  {
    timestamps: true,
  }
);

// Create indexes for better performance
CourseSchema.index({ createdBy: 1, status: 1 });
CourseSchema.index({ category: 1 });
CourseSchema.index({ tags: 1 });

// Prevent model recompilation in development
const Course = mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);

export default Course;
