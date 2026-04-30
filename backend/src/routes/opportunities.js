import express from 'express';
import Opportunity from '../models/Opportunity.js';
import { protect, adminOnly } from '../middleware/auth.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';


const router = express.Router();

// GET all opportunities with filters
router.get('/', async (req, res) => {
  try {
    // Auto-close expired opportunities before fetching
    const closed = await Opportunity.updateMany(
      { status: 'open', deadline: { $lt: new Date() } },
      { $set: { status: 'closed' } }
    );
    if (closed.modifiedCount > 0) {
      console.log(`Auto-closed ${closed.modifiedCount} expired opportunities`);
    }

    const { 
      type, country, category, education, experience, 
      search, featured, status, page = 1, limit = 12 
    } = req.query;

    const filter = {};
    
    if (status && status !== 'all' && status !== 'undefined') filter.status = status;
    if (type && type !== 'all' && type !== 'undefined') filter.type = type;
    if (country && country !== 'All' && country !== 'undefined') filter.country = country;
    if (category && category !== 'All' && category !== 'undefined') filter.category = category;
    if (education && education !== 'All' && education !== 'undefined') filter.education = education;
    if (experience && experience !== 'All' && experience !== 'undefined') filter.experience = experience;
    if (featured === 'true') filter.featured = true;
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { country: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [opportunities, total] = await Promise.all([
      Opportunity.find(filter)
        .sort({ featured: -1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Opportunity.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: opportunities,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET filter options
router.get('/filters/options', async (req, res) => {
  try {
    const [countries, categories, educationLevels, experienceLevels] = await Promise.all([
      Opportunity.distinct('country'),
      Opportunity.distinct('category'),
      Opportunity.distinct('education'),
      Opportunity.distinct('experience')
    ]);

    res.json({
      success: true,
      data: {
        countries: ['All', ...countries.filter(Boolean).sort()],
        categories: ['All', ...categories.filter(Boolean).sort()],
        educationLevels: ['All', ...educationLevels.filter(Boolean).sort()],
        experienceLevels: ['All', ...experienceLevels.filter(Boolean).sort()]
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET single opportunity
router.get('/:id', async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }
    res.json({ success: true, data: opportunity });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CREATE opportunity (admin only)
// In the CREATE route, add after saving:
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const opportunity = await Opportunity.create({ ...req.body, createdBy: req.user._id });
    
    // Auto-notify all candidates
    const candidates = await User.find({ role: 'candidate' });
    if (candidates.length > 0) {
      await Notification.insertMany(
        candidates.map(user => ({
          recipient: user._id,
          sender: req.user._id,
          title: `New ${opportunity.type}: ${opportunity.title}`,
          message: `A new ${opportunity.type} opportunity in ${opportunity.country} has been posted. Check it out!`,
          type: 'all',
          sendVia: ['in-app']
        }))
      );
    }
    
    res.status(201).json({ success: true, data: opportunity });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// UPDATE opportunity (admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const opportunity = await Opportunity.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }
    res.json({ success: true, data: opportunity });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE opportunity (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const opportunity = await Opportunity.findByIdAndDelete(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }
    res.json({ success: true, message: 'Opportunity deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// TOGGLE status (admin only)
router.patch('/:id/toggle-status', protect, adminOnly, async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }
    opportunity.status = opportunity.status === 'open' ? 'closed' : 'open';
    await opportunity.save();
    res.json({ success: true, data: opportunity });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;