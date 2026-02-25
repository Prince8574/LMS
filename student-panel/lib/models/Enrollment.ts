import mongoose, { Schema, Document } from 'mongoose';

export interface IEnrollment extends Document {
  _id: mongoose.Types.ObjectId;
  student_id?: mongoose.Types.ObjectId;
  studentId?: mongoose.Types.ObjectId;
  course_id?: mongoose.Types.ObjectId;
  courseId?: mongoose.Types.ObjectId;
  enrollmentDate?: Date;
  enrolled_at?: Date;
  status: 'active' | 'completed' | 'dropped';
  progress: number;
  completedLectures?: mongoose.Types.ObjectId[];
  completed_at?: Date;
  last_accessed?: Date;
  grade?: number;
  certificateIssued: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  created_at?: Date;
  updated_at?: Date;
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
    status: {
      type: String,
      enum: ['active', 'completed', 'dropped'],
      default: 'active',
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    completedLectures: [{
      type: Schema.Types.ObjectId,
      ref: 'Lecture',
    }],
    completed_at: {
      type: Date,
      default: null,
    },
    last_accessed: {
      type: Date,
      default: null,
    },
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

// No unique index in model - managed at database level

export default mongoose.models.Enrollment || mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
