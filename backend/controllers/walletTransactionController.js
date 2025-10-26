const User = require('../models/User');
const WalletTransaction = require('../models/WalletTransaction');

/**
 * @desc    Recharge user wallet
 * @route   POST /api/wallet/recharge
 * @access  Private
 */
const rechargeWallet = async (req, res) => {
  const { amount } = req.body;
  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ message: 'Recharge amount must be a positive number.' });
  }

  try {
    const user = await User.findById(req.user._id);
    if (user) {
      user.walletAmount += amount;
      const updatedUser = await user.save();

      await WalletTransaction.create({
        user: user._id,
        type: 'recharge',
        amount: amount,
        description: `Recharged wallet with $${amount.toFixed(2)}`,
        balanceAfterTransaction: updatedUser.walletAmount,
      });

      res.json({
        walletAmount: updatedUser.walletAmount,
        moneyInUse: updatedUser.moneyInUse,
        message: 'Wallet recharged successfully'
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error){
    console.error('Error recharging wallet:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Withdraw from user wallet
 * @route   POST /api/wallet/withdraw
 * @access  Private
 */
const withdrawFromWallet = async (req, res) => {
  const { amount } = req.body;
  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ message: 'Withdraw amount must be a positive number.' });
  }

  try {
    const user = await User.findById(req.user._id);
    if (user) {
      if (user.walletAmount < amount) {
        return res.status(400).json({ message: 'Insufficient wallet balance.' });
      }
      if (user.walletAmount - user.moneyInUse < amount) {
        return res.status(400).json({ message: 'Cannot withdraw money currently in use for active bids.' });
      }

      user.walletAmount -= amount;
      const updatedUser = await user.save();

      await WalletTransaction.create({
        user: user._id,
        type: 'withdraw',
        amount: -amount,
        description: `Withdrew $${amount.toFixed(2)} from wallet`,
        balanceAfterTransaction: updatedUser.walletAmount,
      });

      res.json({
        walletAmount: updatedUser.walletAmount,
        moneyInUse: updatedUser.moneyInUse,
        message: 'Withdrawal successful'
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Error withdrawing from wallet:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @desc    Get current user's wallet transactions history
 * @route   GET /api/wallet/transactions
 * @access  Private
 */
const getMyWalletTransactions = async (req, res) => {
  try {
    const transactions = await WalletTransaction.find({ user: req.user._id })
      .populate('relatedProject', 'title') // Optionally show project title if linked
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    console.error('Error fetching wallet transactions:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  rechargeWallet,
  withdrawFromWallet,
  getMyWalletTransactions,
};