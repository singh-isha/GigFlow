const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
} = require('../controllers/userController');
const protect = require('../middleware/authMiddleware'); // Import our auth middleware

// --- Public Routes ---
// @route   POST /api/users/register
router.post('/register', registerUser);

// @route   POST /api/users/login
router.post('/login', loginUser);

// --- Private Routes (protected by auth middleware) ---
// @route   GET /api/users/profile
// @route   PUT /api/users/profile
router.route('/profile')
  .get(protect, getUserProfile)   // GET request needs protection
  .put(protect, updateUserProfile); // PUT request also needs protection

module.exports = router;