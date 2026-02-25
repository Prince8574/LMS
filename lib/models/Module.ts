import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IModule extends Document {
  _id: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  order: number;
  lectures: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const ModuleSchema = new Schema<IModule>({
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
  description: {
    type: String,
    default: ''
  },
  order: {
    type: Number,
    required: true
  },
  lectures: [{
    type: Schema.Types.ObjectId,
    ref: 'Lecture'
  }]
}, {
  timestamps: true
});

const ModuleModel: Model<IModule> = mongoose.models.Module || mongoose.model<IModule>('Module', ModuleSchema);

export default ModuleModel;
