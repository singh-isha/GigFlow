const express = require('express');
const router = express.Router();
const {
  rechargeWallet,
  withdrawFromWallet,
  getMyWalletTransactions,
} = require('../controllers/walletTransactionController');
const protect = require('../middleware/authMiddleware');

// All routes in this file are protected
router.use(protect); // Apply middleware to all routes in this file

// @route   POST /api/wallet/recharge
router.post('/recharge', rechargeWallet);

// @route   POST /api/wallet/withdraw
router.post('/withdraw', withdrawFromWallet);

// @route   GET /api/wallet/transactions
router.get('/transactions', getMyWalletTransactions);

module.exports = router;