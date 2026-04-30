import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  rating: { type: Number, min: 0, max: 5, default: 0 },
  status: { type: String, enum: ['new', 'read', 'resolved'], default: 'new' },
  replied: { type: Boolean, default: false },
  replyMessage: { type: String, default: '' },
  repliedAt: { type: Date }
}, { timestamps: true });

export default mongoose.model('Feedback', feedbackSchema);