// Student Model for MongoDB
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStudent extends Document {
  _id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  initials: string;
  color: string;
  device?: string;
  status: 'active' | 'offline' | 'at_risk';
  courses_enrolled: number;
  avg_progress: number;
  created_at: Date;
  updated_at: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    initials: {
      type: String,
      required: true,
      maxlength: 2,
    },
    color: {
      type: String,
      default: '#3b82f6',
    },
    device: {
      type: String,
      default: 'Unknown',
    },
    status: {
      type: String,
      enum: ['active', 'offline', 'at_risk'],
      default: 'active',
    },
    courses_enrolled: {
      type: Number,
      default: 0,
    },
    avg_progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

const Student: Model<IStudent> = mongoose.models.Student || mongoose.model<IStudent>('Student', StudentSchema);

export default Student;
