const express = require('express');
const router = express.Router();
const {
  createProject,
  getActiveProjects,
  getProjectById,
  getMyPostedProjects,
  getMyWonProjects,
  downloadProjectFile,
  getMyActiveBiddingProjects
} = require('../controllers/projectController');
const protect = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

// --- Multer Setup for File Uploads ---
// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads');
const fs = require('fs');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 1024 * 1024 * 10 }, // 10MB limit
});

// --- Routes ---
// @route   GET /api/projects
// @route   POST /api/projects
router.route('/')
  .get(getActiveProjects) // Public: Anyone can see active projects
  .post(protect, upload.single('projectFile'), createProject); // Private: Must be logged in to post

// @route GET /api/projects/my-posted
router.get('/my-posted', protect, getMyPostedProjects);

// @route GET /api/projects/my-won
router.get('/my-won', protect, getMyWonProjects);

// @route GET /api/projects/my-active-bids  <-- ADD THIS NEW ROUTE
// Gets active projects the current user has placed a bid on
router.get('/my-active-bids', protect, getMyActiveBiddingProjects);

// @route   GET /api/projects/:id
router.get('/:id', getProjectById); // Public: Anyone can view a single project

// @route GET /api/projects/:id/file
router.get('/:id/file', protect, downloadProjectFile); // Private: Must be owner or winner to download

module.exports = router;
// Notice that the `multer` setup is now part of the routes file. This is a common pattern as it's directly related to handling the request for a specific route (`POST /`).