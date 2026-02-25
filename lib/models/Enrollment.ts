// Enrollment Model for MongoDB - Supports both naming conventions
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEnrollment extends Document {
  _id: mongoose.Types.ObjectId;
  student_id?: mongoose.Types.ObjectId;
  studentId?: mongoose.Types.ObjectId;
  course_id?: mongoose.Types.ObjectId;
  courseId?: mongoose.Types.ObjectId;
  progress: number;
  status: 'active' | 'completed' | 'dropped';
  enrolled_at?: Date;
  enrollmentDate?: Date;
  completed_at?: Date;
  last_accessed?: Date;
  completedLectures?: mongoose.Types.ObjectId[];
  grade?: number;
  certificateIssued?: boolean;
  created_at?: Date;
  updated_at?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const EnrollmentSchema = new Schema<IEnrollment>(
  {
    // Admin panel format
    student_id: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
    },
    course_id: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
    },
    enrolled_at: {
      type: Date,
    },
    // Student panel format
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
    },
    enrollmentDate: {
      type: Date,
    },
    // Common fields
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'dropped'],
      default: 'active',
    },
    completed_at: {
      type: Date,
      default: null,
    },
    last_accessed: {
      type: Date,
      default: null,
    },
    completedLectures: [{
      type: Schema.Types.ObjectId,
      ref: 'Lecture',
    }],
    grade: {
      type: Number,
      min: 0,
      max: 100,
    },
    certificateIssued: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    strict: false, // Allow fields not in schema
  }
);

// No unique index to avoid conflicts between naming conventions

const Enrollment: Model<IEnrollment> = mongoose.models.Enrollment || mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);

export default Enrollment;
