import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  opportunity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity',
    required: true
  },
  status: {
    type: String,
    enum: ['Submitted', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'],
    default: 'Submitted'
  },
  notes: {
    type: String,
    default: ''
  },
  assessment: {
    educationMatch: { type: String, enum: ['Excellent', 'Good', 'Fair', 'Poor', 'N/A'], default: 'N/A' },
    experienceMatch: { type: String, enum: ['Excellent', 'Good', 'Fair', 'Poor', 'N/A'], default: 'N/A' },
    skillsMatch: { type: String, enum: ['Excellent', 'Good', 'Fair', 'Poor', 'N/A'], default: 'N/A' },
    documentsComplete: { type: String, enum: ['Complete', 'Partial', 'Missing', 'N/A'], default: 'N/A' },
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    recommendation: { type: String, default: '' }
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  }
}, { timestamps: true });

applicationSchema.index({ applicant: 1, opportunity: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);