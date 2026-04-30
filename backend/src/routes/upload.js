import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { protect, adminOnly } from '../middleware/auth.js';
import Upload from '../models/Upload.js';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `${req.user._id}-${uniqueSuffix}${ext}`);
  }
});

// File filter - only allow specific formats
const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/jpg': '.jpg'
  };

  if (allowedTypes[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed: PDF, DOC, DOCX, JPG, PNG`), false);
  }
};

// Multer upload configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
    files: 1
  }
});

// Upload document
router.post('/document', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const { type, name } = req.body;

    // Validate document type
    const validTypes = ['cv', 'passport', 'certificates', 'recommendation', 'language', 'experience'];
    if (!type || !validTypes.includes(type)) {
      // Remove uploaded file if invalid type
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ success: false, message: 'Invalid document type' });
    }

    // Check if document of this type already exists
    const existingDoc = await Upload.findOne({ user: req.user._id, type });
    if (existingDoc) {
      // Delete old file
      const oldPath = path.join(__dirname, '../../', existingDoc.filePath);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
      // Update existing document
      existingDoc.fileName = req.file.originalname;
      existingDoc.filePath = `/uploads/${req.file.filename}`;
      existingDoc.fileSize = req.file.size;
      existingDoc.mimeType = req.file.mimetype;
      existingDoc.name = name || type;
      existingDoc.status = 'uploaded';
      existingDoc.verified = false;
      await existingDoc.save();
      
      return res.json({ success: true, data: existingDoc, message: 'Document updated successfully' });
    }

    // Create new document record
    const document = await Upload.create({
      user: req.user._id,
      type,
      name: name || type,
      fileName: req.file.originalname,
      filePath: `/uploads/${req.file.filename}`,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      status: 'uploaded',
      verified: false
    });

    res.status(201).json({ success: true, data: document, message: 'Document uploaded successfully' });
  } catch (error) {
    // Clean up file if error occurs
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get current user's documents
router.get('/documents', protect, async (req, res) => {
  try {
    const documents = await Upload.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: documents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single document
router.get('/document/:id', protect, async (req, res) => {
  try {
    const document = await Upload.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }
    
    // Check ownership (unless admin)
    if (document.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    res.json({ success: true, data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete document - uses document ID
router.delete('/document/:id', protect, async (req, res) => {
  try {
    const document = await Upload.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }
    
    // Check ownership or admin
    if (document.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    // Delete physical file
    const filePath = path.join(__dirname, '../../', document.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    await Upload.findByIdAndDelete(req.params.id);
    
    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ADMIN ROUTES

// Get all documents (admin only)
router.get('/admin/documents', protect, adminOnly, async (req, res) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (type) filter.type = type;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [documents, total] = await Promise.all([
      Upload.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Upload.countDocuments(filter)
    ]);
    
    res.json({
      success: true,
      data: documents,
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

// Verify/reject document (admin only)
router.put('/admin/document/:id/verify', protect, adminOnly, async (req, res) => {
  try {
    const { verified, notes } = req.body;
    const document = await Upload.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }
    
    document.verified = verified;
    document.verificationNotes = notes || '';
    document.verifiedAt = new Date();
    document.verifiedBy = req.user._id;
    document.status = verified ? 'verified' : 'rejected';
    
    await document.save();
    
    res.json({ success: true, data: document, message: `Document ${verified ? 'verified' : 'rejected'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get document stats (admin only)
router.get('/admin/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalDocuments = await Upload.countDocuments();
    const totalUsers = await Upload.distinct('user');
    
    const byStatus = await Upload.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const byType = await Upload.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);
    
    res.json({
      success: true,
      data: {
        totalDocuments,
        totalUsers: totalUsers.length,
        byStatus,
        byType
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;