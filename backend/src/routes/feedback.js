import express from 'express';
import Feedback from '../models/Feedback.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// POST feedback (public)
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message, rating } = req.body;
    
    console.log('Received feedback:', req.body); // Debug log
    
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled' });
    }

    const feedback = await Feedback.create({ 
      name, 
      email, 
      subject: subject || 'General Feedback', 
      message,
      rating: rating || 0
    });
    
    res.status(201).json({ success: true, message: 'Feedback submitted successfully', data: feedback });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET all feedback (admin)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    const feedbacks = await Feedback.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: feedbacks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// MARK as read
router.patch('/:id/read', protect, adminOnly, async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndUpdate(req.params.id, { status: 'read' }, { new: true });
    res.json({ success: true, data: feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// REPLY
router.patch('/:id/reply', protect, adminOnly, async (req, res) => {
  try {
    const { replyMessage } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { replied: true, replyMessage, repliedAt: new Date(), status: 'resolved' },
      { new: true }
    );
    res.json({ success: true, data: feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Feedback.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Feedback deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;