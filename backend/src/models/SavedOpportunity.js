import mongoose from 'mongoose';

const savedSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true }
}, { timestamps: true });

savedSchema.index({ user: 1, opportunity: 1 }, { unique: true });

export default mongoose.model('SavedOpportunity', savedSchema);