const Project = require('../models/Project');
const User = require('../models/User');
const Bid = require('../models/Bid');
const WalletTransaction = require('../models/WalletTransaction');
const mongoose = require('mongoose');

/**
 * @desc    Place a bid on a project
 * @route   POST /api/bids
 * @access  Private
 */
const placeBid = async (req, res) => {
  const { amount, projectId } = req.body; // projectId will now be in the body
  const bidderId = req.user._id;

  if (typeof amount !== 'number' || amount <= 0 || !projectId) {
    return res.status(400).json({ message: 'Valid bid amount and projectId are required.' });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const project = await Project.findById(projectId).session(session);
    if (!project) throw new Error('Project not found');
    if (project.owner.toString() === bidderId.toString()) throw new Error('You cannot bid on your own project.');
    if (project.status !== 'active' || project.endTime < Date.now()) throw new Error('Bidding has ended or project is not active.');

    const currentHighestBidAmount = project.highestBid.amount || project.startingAmount;
    if (amount <= currentHighestBidAmount) throw new Error(`Bid must be higher than current highest bid ($${currentHighestBidAmount.toFixed(2)}).`);

    const user = await User.findById(bidderId).session(session);
    if (!user) throw new Error('User not found.');
    if (user.walletAmount - user.moneyInUse < amount) throw new Error('Insufficient wallet balance.');

    // Refund previous bid by this user on this project, if any
    const previousBid = await Bid.findOne({ project: projectId, bidder: bidderId, isHighest: true }).session(session);
    if (previousBid) {
      user.moneyInUse -= previousBid.amount;
      await WalletTransaction.create([{
        user: user._id, type: 'bid_refund', amount: previousBid.amount,
        description: `Refunded $${previousBid.amount.toFixed(2)} from old bid on "${project.title}"`,
        relatedProject: projectId
      }], { session });
    }

    // Mark all previous bids from this user on this project as not highest
    await Bid.updateMany({ project: projectId, bidder: bidderId }, { $set: { isHighest: false } }, { session });

    // Mark the previous global highest bid as not highest
    await Bid.updateMany({ project: projectId, isHighest: true }, { $set: { isHighest: false, status: 'outbid' } }, { session });

    // Update user's moneyInUse
    user.moneyInUse += amount;
    await user.save({ session });

    // Create new Bid
    const newBid = (await Bid.create([{
      project: projectId, bidder: bidderId, amount: amount, isHighest: true, status: 'active'
    }], { session }))[0];

    // Create new Wallet Transaction for the bid
    await WalletTransaction.create([{
      user: user._id, type: 'bid', amount: -amount,
      description: `Placed bid of $${amount.toFixed(2)} on "${project.title}"`,
      relatedProject: projectId
    }], { session });

    // Update Project's highestBid
    project.highestBid = { amount: amount, bidder: bidderId, time: Date.now() };
    await project.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      message: 'Bid placed successfully',
      newBid,
      walletAmount: user.walletAmount,
      moneyInUse: user.moneyInUse,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('Error placing bid:', error.message);
    res.status(400).json({ message: error.message || 'Server error' });
  }
};

/**
 * @desc    Get bids for a specific project
 * @route   GET /api/bids/project/:projectId
 * @access  Public
 */
const getBidsForProject = async (req, res) => {
  try {
    const bids = await Bid.find({ project: req.params.projectId })
      .populate('bidder', 'username')
      .sort({ amount: -1 });
    res.json(bids);
  } catch (error) {
    console.error('Error fetching bids for project:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Get bids made by the current user (bidding history)
 * @route   GET /api/bids/my-bids
 * @access  Private
 */
// const getMyBids = async (req, res) => {
//   try {
//     const bids = await Bid.find({ bidder: req.user._id })
//       .populate('project', 'title status endTime highestBid')
//       .sort({ createdAt: -1 });
//     res.json(bids);
//   } catch (error) {
//     console.error('Error fetching user bids:', error.message);
//     res.status(500).json({ message: 'Server error' });
//   }
// };

const getMyBids = async (req, res) => {
  try {
    const bids = await Bid.find({ bidder: req.user._id })
      // This nested populate is the key. It gets the project AND the user who made the highest bid on that project.
      .populate({
        path: 'project',
        select: 'title status endTime highestBid winner', // Added winner for final check
        populate: [
          { path: 'highestBid.bidder', select: 'username' },
          { path: 'winner', select: 'username' }
        ]
      })
      .sort({ createdAt: -1 }); // Sort by newest bid first
    res.json(bids);
  } catch (error) {
    console.error('Error fetching user bids:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  placeBid,
  getBidsForProject,
  getMyBids,
};