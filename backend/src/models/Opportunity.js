import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema({
  type: { 
    type: String, 
    required: true, 
    enum: ['job', 'scholarship', 'internship'] 
  },
  country: { type: String, required: true },
  countryCode: { type: String, required: true },
  flag: { type: String, default: '' },
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  salary: { type: String, required: true },
  deadline: { type: Date, required: true },
  deadlineFormatted: { type: String },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  documents: [{ type: String }],
  experience: { type: String, enum: ['Fresh', 'Experienced'] },
  education: { type: String, enum: ['Unskilled', 'Certificate', 'Diploma', 'Degree', 'Masters', 'PhD', 'Not Required'] },
  featured: { type: Boolean, default: false },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },

  // Admin fields
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  applicantsCount: { type: Number, default: 0 }
}, { timestamps: true });

// Index for search
opportunitySchema.index({ title: 'text', description: 'text', country: 'text', category: 'text' });
opportunitySchema.index({ type: 1, country: 1, category: 1, status: 1 });

export default mongoose.model('Opportunity', opportunitySchema);