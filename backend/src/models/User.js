import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['candidate', 'admin', 'staff'], default: 'candidate' },
  profileCompletion: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  
  phone: { type: String, default: '' },
  gender: { type: String, default: '' },
  nationality: { type: String, default: '' },
  dateOfBirth: { type: String, default: '' },
  profilePicture: { type: String, default: '' },
  
  educationLevel: { type: String, default: '' },
  fieldOfStudy: { type: String, default: '' },
  institution: { type: String, default: '' },
  graduationYear: { type: String, default: '' },
  
  experience: { type: String, default: '' },
  jobTitle: { type: String, default: '' },
  industry: { type: String, default: '' },
  englishLevel: { type: String, default: '' },
  
  preferredField: { type: String, default: '' },
  preferredCountries: { type: mongoose.Schema.Types.Mixed, default: '' },
  interestType: { type: String, default: '' },
  
city: { type: String, default: '' },
interestType: { type: String, default: '' },

  savedOpportunities: [{ type: String }],
  
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.password);
};



export default mongoose.model('User', userSchema);