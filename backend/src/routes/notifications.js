import express from 'express';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// SEND notification (admin only)
router.post('/send', protect, adminOnly, async (req, res) => {
  try {
    const { title, message, type, recipientId, sendVia } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required' });
    }

    // Specific recipient
    if (type === 'specific' && recipientId) {
      const notification = await Notification.create({
        recipient: recipientId,
        sender: req.user._id,
        title,
        message,
        type: 'specific',
        sendVia: sendVia || ['in-app']
      });
      return res.status(201).json({ success: true, data: notification, count: 1 });
    }

    // All users
    if (type === 'all') {
      const users = await User.find({ role: { $ne: 'admin' } });
      if (users.length === 0) {
        return res.status(400).json({ success: false, message: 'No users found' });
      }
      const notifications = await Promise.all(
        users.map(user => Notification.create({
          recipient: user._id, sender: req.user._id, title, message,
          type: 'all', sendVia: sendVia || ['in-app']
        }))
      );
      return res.status(201).json({ success: true, data: notifications, count: notifications.length });
    }

    res.status(400).json({ success: false, message: 'Invalid notification type' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET sent notifications (admin)
router.get('/sent', protect, adminOnly, async (req, res) => {
  try {
    const notifications = await Notification.find({ sender: req.user._id })
      .populate('recipient', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET received notifications (user)
router.get('/received', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({
      $or: [{ recipient: req.user._id }, { type: 'all' }]
    })
    .populate('sender', 'name')
    .sort({ createdAt: -1 })
    .limit(50);
    res.json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// MARK as read
router.patch('/:id/read', protect, async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id, { read: true, readAt: new Date() }, { new: true }
    );
    res.json({ success: true, data: notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET unread count
router.get('/unread-count', protect, async (req, res) => {
  try {
    const count = await Notification.countDocuments({ recipient: req.user._id, read: false });
    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// SEARCH candidates (admin)
router.get('/search-candidates', protect, adminOnly, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ success: true, data: [] });
    const users = await User.find({
      role: { $ne: 'admin' },
      $or: [{ name: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }]
    }).select('name email').limit(10);
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;