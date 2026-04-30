import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Multer setup for profile pictures
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads/profiles');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images allowed'), false);
    }
  }
});

// ============ STATIC ROUTES FIRST ============

// GET profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// UPDATE profile
router.put('/profile', protect, async (req, res) => {
  try {
    const updates = {};
    const fields = [
      'phone', 'gender', 'nationality', 'dateOfBirth',
      'educationLevel', 'fieldOfStudy', 'institution', 'graduationYear',
      'experience', 'jobTitle', 'industry', 'englishLevel',
      'preferredField', 'preferredCountries', 'interestType'
    ];
    
    fields.forEach(field => {
      if (req.body[field] !== undefined && req.body[field] !== null) {
        let value = req.body[field];
        
        if (field === 'preferredCountries') {
          if (Array.isArray(value)) {
            value = value.filter(Boolean).join(', ');
          } else if (typeof value === 'string') {
            value = value.replace(/^\[|\]$/g, '').replace(/'/g, '').replace(/"/g, '').trim();
            const items = value.split(',').map(item => item.trim()).filter(Boolean);
            value = items.join(', ');
          }
        }
        
        updates[field] = value;
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: false }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Calculate profile completion
    const profileFields = ['phone', 'gender', 'nationality', 'educationLevel', 'experience', 'preferredField'];
    let filled = 0;
    profileFields.forEach(f => { 
      if (user[f] && user[f] !== '—' && user[f] !== '') filled++; 
    });
    user.profileCompletion = Math.round((filled / profileFields.length) * 60);
    await user.save();

    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// UPLOAD profile picture
router.post('/profile-picture', protect, upload.single('picture'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profilePicture: `/uploads/profiles/${req.file.filename}` },
      { new: true }
    ).select('-password');
    
    res.json({ success: true, url: user.profilePicture });
  } catch (error) {
    console.error('Picture upload error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET stats
router.get('/stats', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.json({
      success: true,
      stats: {
        profileCompletion: user.profileCompletion || 0,
        applicationsCount: 0
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ UPDATE USER ROLE (ADMIN ONLY) ============
router.put('/:id/role', protect, async (req, res) => {
  try {
    // Check if the requesting user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized. Admin only.' });
    }
    
    const { role, permissions } = req.body;
    
    // Validate role
    const validRoles = ['candidate', 'staff', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role, permissions: permissions || [] },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.json({ success: true, data: user, message: `Role updated to ${role}` });
  } catch (error) {
    console.error('Role update error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;