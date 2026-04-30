import express from 'express';
import Application from '../models/Application.js';
import User from '../models/User.js';
import Upload from '../models/Upload.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// ============ STATIC ROUTES FIRST ============

// GET my applications
router.get('/my-applications', protect, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('opportunity').sort({ createdAt: -1 });
    res.json({ success: true, data: applications });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// GET saved list
router.get('/saved/list', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, data: user.savedOpportunities || [] });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// TOGGLE save
router.post('/save', protect, async (req, res) => {
  try {
    const { opportunityId } = req.body;
    const user = await User.findById(req.user._id);
    if (!user.savedOpportunities) user.savedOpportunities = [];
    const index = user.savedOpportunities.indexOf(opportunityId);
    if (index > -1) user.savedOpportunities.splice(index, 1);
    else user.savedOpportunities.push(opportunityId);
    await user.save();
    res.json({ success: true, saved: user.savedOpportunities });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// CHECK saved
router.get('/saved/check/:opportunityId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const saved = (user.savedOpportunities || []).includes(req.params.opportunityId);
    res.json({ success: true, saved });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// CHECK applied
router.get('/check/:opportunityId', protect, async (req, res) => {
  try {
    const app = await Application.findOne({ applicant: req.user._id, opportunity: req.params.opportunityId });
    res.json({ success: true, applied: !!app });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// POST apply
router.post('/', protect, async (req, res) => {
  try {
    const { opportunityId } = req.body;
    const existing = await Application.findOne({ applicant: req.user._id, opportunity: opportunityId });
    if (existing) return res.status(400).json({ success: false, message: 'Already applied' });
    const application = await Application.create({ applicant: req.user._id, opportunity: opportunityId, status: 'Submitted' });
    res.status(201).json({ success: true, data: application });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// ============ DYNAMIC ROUTES (with :id) ============

// GET all applications (admin)
router.get('/', protect, async (req, res) => {
  try {
    // Check if admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    const applications = await Application.find(filter)
      .populate('applicant', '-password').populate('opportunity').sort({ createdAt: -1 });
    res.json({ success: true, data: applications });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// GET single application with details
router.get('/:id', protect, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('applicant', '-password').populate('opportunity');
    if (!application) return res.status(404).json({ success: false, message: 'Not found' });
    
    const documents = await Upload.find({ user: application.applicant?._id });
    
    res.json({ success: true, data: { application, documents } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// UPDATE status (admin)
router.put('/:id/status', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const { status, assessment } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status, assessment, reviewedBy: req.user._id, reviewedAt: new Date() },
      { new: true }
    );
    if (!application) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: application });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

export default router;