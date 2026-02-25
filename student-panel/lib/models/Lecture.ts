import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILecture extends Document {
  _id: mongoose.Types.ObjectId;
  moduleId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  title: string;
  type: 'video' | 'text' | 'quiz' | 'assignment' | 'interactive';
  content: string;
  duration?: number;
  order: number;
  isCompleted?: boolean;
  videoUrl?: string;
  attachments?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const LectureSchema = new Schema<ILecture>({
  moduleId: {
    type: Schema.Types.ObjectId,
    ref: 'Module',
    required: true
  },
  courseId: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['video', 'text', 'quiz', 'assignment', 'interactive'],
    default: 'video'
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
  },
  videoUrl: {
    type: String,
    default: ''
  },
  attachments: [{
    type: String
  }]
}, {
  timestamps: true
});

const LectureModel: Model<ILecture> = mongoose.models.Lecture || mongoose.model<ILecture>('Lecture', LectureSchema);

export default LectureModel;
