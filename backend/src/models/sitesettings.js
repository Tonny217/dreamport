import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema({
  heroBg: { type: String, default: '' },
  hero: {
    badgeText: { type: String, default: 'Trusted by thousands worldwide' },
    headline: { type: String, default: 'Your Gateway to Global Opportunities' },
    subtext: { type: String, default: 'Discover verified jobs, scholarships and internships worldwide.' },
    ctaTitle: { type: String, default: 'Ready to Start Your Journey?' },
    ctaSubtext: { type: String, default: 'Join thousands who have already found their dream opportunities.' }
  },
  stats: {
    universities: { type: String, default: '20+' },
    placed: { type: String, default: '700+' },
    countries: { type: String, default: '15+' },
    scholarships: { type: String, default: '70+' }
  },
  contact: {
    phone: { type: String, default: '+255 613 705 957' },
    email: { type: String, default: 'dreamportltd@gmail.com' },
    hours: { type: String, default: 'Mon-Sat, 8AM-5PM' },
    location: { type: String, default: 'Morogoro, Tanzania' }
  },
  social: {
    whatsapp: { type: String, default: '' },
    facebook: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    instagram: { type: String, default: '' }
  },
  security: {
    warningSeconds: { type: Number, default: 30 },
    autoSignOut: { type: Number, default: 90 }
  },
  about: {
    mission: { type: String, default: '' }
  },
  slides: [{
    imageUrl: String,
    title: String,
    link: String,
    order: { type: Number, default: 1 }
  }],
  forms: [{
    name: String,
    description: String,
    fileUrl: String,
    fileName: String,
    active: { type: Boolean, default: true },
    order: { type: Number, default: 1 }
  }],
  gallery: [{
    imageUrl: String,
    title: String,
    caption: String,
    tag: { type: String, default: 'General' }
  }],
  team: [{
    name: String,
    position: String,
    photo: String,
    order: { type: Number, default: 1 }
  }]
}, { timestamps: true });

export default mongoose.model('SiteSettings', siteSettingsSchema);