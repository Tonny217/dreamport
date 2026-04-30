import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Opportunity from '../models/Opportunity.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const opportunities = [
  {
    type: 'job',
    country: 'Canada',
    countryCode: 'CA',
    flag: '🇨🇦',
    title: 'Healthcare Assistant',
    category: 'Health',
    salary: 'CA$ 28,000 - CA$ 35,000',
    deadline: new Date('2025-05-15'),
    deadlineFormatted: 'May 15, 2025',
    description: 'Join a leading healthcare facility in Toronto. We are seeking compassionate healthcare assistants to support patient care. Full training provided.',
    requirements: ['Diploma in Nursing or related field', '1+ year experience preferred', 'English proficiency (IELTS 6.0+)', 'Valid passport'],
    documents: ['CV/Resume', 'Passport copy', 'Educational certificates', 'Recommendation letter'],
    experience: 'Experienced',
    education: 'Diploma',
    featured: true,
    status: 'open'
  },
  {
    type: 'scholarship',
    country: 'Germany',
    countryCode: 'DE',
    flag: '🇩🇪',
    title: 'DAAD Undergraduate Scholarship',
    category: 'Engineering',
    salary: 'Fully Funded',
    deadline: new Date('2025-06-30'),
    deadlineFormatted: 'Jun 30, 2025',
    description: 'Full scholarship for undergraduate studies in STEM fields at top German universities. Covers tuition, accommodation, and monthly stipend.',
    requirements: ['High school diploma with excellent grades', 'German or English proficiency', 'Strong motivation letter', 'Academic references'],
    documents: ['Academic transcripts', 'Motivation letter', 'Language certificate', 'Recommendation letters'],
    experience: 'Fresh',
    education: 'Certificate',
    featured: true,
    status: 'open'
  },
  {
    type: 'job',
    country: 'UAE',
    countryCode: 'AE',
    flag: '🇦🇪',
    title: 'Civil Engineer',
    category: 'Engineering',
    salary: 'AED 8,000 - AED 12,000',
    deadline: new Date('2025-05-20'),
    deadlineFormatted: 'May 20, 2025',
    description: 'Exciting opportunity to work on mega infrastructure projects in Dubai. Looking for skilled civil engineers with structural design experience.',
    requirements: ["Bachelor's in Civil Engineering", '3+ years experience', 'AutoCAD & Revit proficiency', 'UAE visa eligibility'],
    documents: ['Engineering degree', 'Work experience letters', 'Portfolio of projects', 'Professional license'],
    experience: 'Experienced',
    education: 'Degree',
    featured: true,
    status: 'open'
  },
  {
    type: 'internship',
    country: 'USA',
    countryCode: 'US',
    flag: '🇺🇸',
    title: 'Digital Marketing Intern',
    category: 'IT',
    salary: '$1,000 / Month',
    deadline: new Date('2025-05-25'),
    deadlineFormatted: 'May 25, 2025',
    description: 'Join a Silicon Valley tech startup as a digital marketing intern. Learn SEO, content marketing, and social media strategy from industry experts.',
    requirements: ['Currently enrolled in Marketing/Business degree', 'Basic knowledge of digital tools', 'Creative mindset', 'Available for 6 months'],
    documents: ['Student ID', 'University enrollment letter', 'Portfolio (if any)', 'Cover letter'],
    experience: 'Fresh',
    education: 'Diploma',
    featured: true,
    status: 'open'
  },
  {
    type: 'job',
    country: 'UK',
    countryCode: 'GB',
    flag: '🇬🇧',
    title: 'Software Developer',
    category: 'IT',
    salary: '£35,000 - £50,000',
    deadline: new Date('2025-06-15'),
    deadlineFormatted: 'Jun 15, 2025',
    description: 'Join a fintech company in London. Build cutting-edge financial applications using React, Node.js, and cloud technologies.',
    requirements: ["Bachelor's in Computer Science", '2+ years React/Node.js experience', 'Problem-solving skills', 'Team player'],
    documents: ['CV/Resume', 'GitHub portfolio', 'Degree certificate', 'References'],
    experience: 'Experienced',
    education: 'Degree',
    featured: false,
    status: 'open'
  },
  {
    type: 'scholarship',
    country: 'Australia',
    countryCode: 'AU',
    flag: '🇦🇺',
    title: 'Australia Awards Scholarship',
    category: 'Health',
    salary: 'Fully Funded + Living Allowance',
    deadline: new Date('2025-07-01'),
    deadlineFormatted: 'Jul 1, 2025',
    description: 'Prestigious scholarship for postgraduate studies in public health, medicine, or nursing at Australian universities.',
    requirements: ["Bachelor's degree with honors", '2+ years work experience', 'Leadership potential', 'Return to home country commitment'],
    documents: ['Academic transcripts', 'Research proposal', 'Leadership evidence', 'Employer endorsement'],
    experience: 'Experienced',
    education: 'Degree',
    featured: false,
    status: 'open'
  },
  {
    type: 'internship',
    country: 'Singapore',
    countryCode: 'SG',
    flag: '🇸🇬',
    title: 'Data Science Intern',
    category: 'IT',
    salary: 'S$ 1,500 / Month',
    deadline: new Date('2025-06-10'),
    deadlineFormatted: 'Jun 10, 2025',
    description: 'Work with AI/ML team at a leading tech company in Singapore. Gain hands-on experience in machine learning and data analytics.',
    requirements: ['Pursuing degree in Data Science/CS/Statistics', 'Python & SQL knowledge', 'Basic ML understanding', 'Strong analytical skills'],
    documents: ['Transcripts', 'Coding samples', 'Course certificates', 'Recommendation letter'],
    experience: 'Fresh',
    education: 'Diploma',
    featured: false,
    status: 'open'
  },
  {
    type: 'job',
    country: 'Japan',
    countryCode: 'JP',
    flag: '🇯🇵',
    title: 'English Teacher',
    category: 'Education',
    salary: '¥250,000 - ¥300,000 / Month',
    deadline: new Date('2025-08-01'),
    deadlineFormatted: 'Aug 1, 2025',
    description: 'Teach English at public schools across Japan through the JET Programme. Cultural immersion and professional development included.',
    requirements: ["Bachelor's degree (any field)", 'Native English speaker', 'Interest in Japanese culture', 'Adaptability'],
    documents: ['Degree certificate', 'Passport', 'Health certificate', 'Teaching philosophy statement'],
    experience: 'Fresh',
    education: 'Degree',
    featured: false,
    status: 'open'
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dreamport');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Opportunity.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');

    // Seed opportunities
    await Opportunity.insertMany(opportunities);
    console.log(`✅ Seeded ${opportunities.length} opportunities`);

    // Create admin user
    const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 12);
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL || 'admin@dreamport.com',
      password: adminPassword,
      role: 'admin'
    });
    console.log('✅ Created admin user');

console.log('🎉 Database seeded successfully!');
process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDB();