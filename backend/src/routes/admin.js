import express from 'express';
import User from '../models/User.js';
import Opportunity from '../models/Opportunity.js';
import Application from '../models/Application.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { sendApplicationStatusEmail } from '../utils/email.js';

const router = express.Router();

// All admin routes require admin role
router.use(protect, adminOnly);

// Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalOpportunities, totalApplications, recentApplications] = await Promise.all([
      User.countDocuments(),
      Opportunity.countDocuments(),
      Application.countDocuments(),
      Application.find()
        .populate('applicant', 'name email')
        .populate('opportunity', 'title country')
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    const statusCounts = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalOpportunities,
        totalApplications,
        statusCounts: statusCounts.reduce((acc, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {}),
        recentApplications
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      User.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: users,
      pagination: { page: parseInt(page), limit: parseInt(limit), total }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all applications with filters
router.get('/applications', async (req, res) => {
  try {
    const { status, opportunity, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (opportunity) filter.opportunity = opportunity;

    const [applications, total] = await Promise.all([
      Application.find(filter)
        .populate('applicant', 'name email phone educationLevel experienceLevel')
        .populate('opportunity', 'title country type')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      Application.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: applications,
      pagination: { page: parseInt(page), limit: parseInt(limit), total }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update application status
router.put('/applications/:id/status', async (req, res) => {
  try {
    const { status, message } = req.body;

    const application = await Application.findById(req.params.id)
      .populate('applicant')
      .populate('opportunity');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    application.status = status;
    application.updates.push({
      status,
      message: message || `Status updated to ${status}`,
      updatedBy: req.user._id,
      date: new Date()
    });
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();

    await application.save();

    // Send email notification
    try {
      await sendApplicationStatusEmail(application.applicant, application, application.opportunity);
    } catch (emailError) {
      console.error('Email notification failed:', emailError);
    }

    res.json({ success: true, data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create opportunity
router.post('/opportunities', async (req, res) => {
  try {
    const opportunity = await Opportunity.create({
      ...req.body,
      createdBy: req.user._id
    });
    res.status(201).json({ success: true, data: opportunity });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update opportunity
router.put('/opportunities/:id', async (req, res) => {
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
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete opportunity
router.delete('/opportunities/:id', async (req, res) => {
  try {
    const opportunity = await Opportunity.findByIdAndDelete(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }
    res.json({ success: true, message: 'Opportunity deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;