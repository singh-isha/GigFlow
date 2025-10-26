const User = require('../models/User');
const Project = require('../models/Project');
const Bid = require('../models/Bid'); // Import Bid model
const mongoose = require('mongoose'); // Import mongoose
const jwt = require('jsonwebtoken');

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/users/register
 * @access  Public
 */
const registerUser = async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ message: 'User with that email or username already exists' });
    }
    const user = await User.create({ username, email, password });
    if (user) {
      res.status(201).json({
        _id: user._id,
        username: user.username,
        email: user.email,
        name: user.name,
        walletAmount: user.walletAmount,
        moneyInUse: user.moneyInUse,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Error during user registration:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/users/login
 * @access  Public
 */
const loginUser = async (req, res) => {
  const { identifier, password } = req.body;
  try {
    const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] });
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        name: user.name,
        walletAmount: user.walletAmount,
        moneyInUse: user.moneyInUse,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('Error during user login:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// /**
//  * @desc    Get user profile and dashboard stats
//  * @route   GET /api/users/profile
//  * @access  Private
//  */
// const getUserProfile = async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id).select('-password');
//     if (user) {
//       const projectsPostedCount = await Project.countDocuments({ owner: user._id });
//       const projectsPurchasedCount = await Project.countDocuments({ winner: user._id, status: 'sold' });

//       // Find unique project IDs where the user has placed bids that are still active
//       const activeBids = await Bid.find({ bidder: user._id, status: 'active' }).distinct('project');
//       const activeBiddingProjectsCount = await Project.countDocuments({
//         _id: { $in: activeBids },
//         status: 'active',
//         endTime: { $gt: Date.now() }
//       });

//       res.json({
//         ...user.toObject(),
//         projectsPostedCount,
//         projectsPurchasedCount,
//         activeBiddingProjectsCount,
//       });
//     } else {
//       res.status(404).json({ message: 'User not found' });
//     }
//   } catch (error) {
//     console.error('Error fetching user profile:', error.message);
//     res.status(500).json({ message: 'Server error' });
//   }
// };

/**
 * @desc    Get user profile and dashboard stats
 * @route   GET /api/users/profile
 * @access  Private
 */
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      // Correctly fetch stats
      const projectsPostedCount = await Project.countDocuments({ owner: user._id });
      const projectsPurchasedCount = await Project.countDocuments({ winner: user._id, status: 'sold' });

      // --- START OF THE FIX ---
      // Step 1: Find all unique project IDs where the user has placed at least one bid.
      // using .distinct() is efficient for getting a simple array of IDs.
      const projectIdsUserHasBidOn = await Bid.distinct('project', { bidder: user._id });

      // Step 2: Count how many of THOSE projects are currently active.
      // We query the Project collection, filtering by the IDs we just found.
      const activeBiddingProjectsCount = await Project.countDocuments({
        _id: { $in: projectIdsUserHasBidOn }, // The project must be one the user has bid on
        status: 'active',                    // The project must be currently active
        endTime: { $gt: Date.now() }         // The project's end time must be in the future
      });
      // --- END OF THE FIX ---

      res.json({
        ...user.toObject(), // Use .toObject() to convert mongoose doc to plain object
        projectsPostedCount,
        projectsPurchasedCount,
        activeBiddingProjectsCount, // Use the new, correctly calculated count
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Error fetching user profile:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};





/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      user.name = req.body.name !== undefined ? req.body.name : user.name;
      if (req.body.username && req.body.username !== user.username) {
        const usernameExists = await User.findOne({ username: req.body.username });
        if (usernameExists) return res.status(400).json({ message: 'Username already taken' });
        user.username = req.body.username;
      }
      if (req.body.email && req.body.email !== user.email) {
        const emailExists = await User.findOne({ email: req.body.email });
        if (emailExists) return res.status(400).json({ message: 'Email already taken' });
        user.email = req.body.email;
      }
      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        name: updatedUser.name,
        walletAmount: updatedUser.walletAmount,
        moneyInUse: updatedUser.moneyInUse,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Error updating user profile:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
};