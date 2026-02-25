import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage {
  sender: 'student' | 'admin';
  senderName: string;
  senderAvatar?: string;
  message: string;
  timestamp: Date;
  attachments?: string[];
}

export interface ITicket extends Document {
  ticketNumber: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  subject: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  messages: IMessage[];
  internalNotes: string;
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  sender: {
    type: String,
    enum: ['student', 'admin'],
    required: true
  },
  senderName: {
    type: String,
    required: true
  },
  senderAvatar: String,
  message: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  attachments: [String]
});

const TicketSchema = new Schema<ITicket>({
  ticketNumber: {
    type: String,
    required: true,
    unique: true
  },
  studentId: {
    type: String,
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  studentEmail: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed'],
    default: 'open'
  },
  messages: [MessageSchema],
  internalNotes: {
    type: String,
    default: ''
  },
  assignedTo: String
}, {
  timestamps: true
});

// Generate ticket number before saving
TicketSchema.pre('save', async function() {
  if (!this.ticketNumber) {
    const year = new Date().getFullYear();
    const TicketModel = mongoose.models.Ticket || mongoose.model('Ticket', TicketSchema);
    const count = await TicketModel.countDocuments();
    this.ticketNumber = `TKT-${year}-${String(count + 1).padStart(3, '0')}`;
  }
});

export default mongoose.models.Ticket || mongoose.model<ITicket>('Ticket', TicketSchema);
