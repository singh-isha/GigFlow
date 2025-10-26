const express = require('express');
const router = express.Router();
const {
  placeBid,
  getBidsForProject,
  getMyBids,
} = require('../controllers/bidController');
const protect = require('../middleware/authMiddleware');

// @route   POST /api/bids
// Place a new bid on a project
router.post('/', protect, placeBid); // Private: Must be logged in to bid

// @route   GET /api/bids/my-bids
// Get all bids made by the currently logged-in user
router.get('/my-bids', protect, getMyBids);

// @route   GET /api/bids/project/:projectId
// Get all bids for a specific project
router.get('/project/:projectId', getBidsForProject); // Public: Anyone can see the bids on a project

module.exports = router;