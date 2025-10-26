const mongoose = require('mongoose');

    const WalletTransactionSchema = new mongoose.Schema({
      user: { // User associated with this transaction
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      type: { // e.g., 'recharge', 'withdraw', 'bid', 'project_won', 'bid_refund', 'project_payment'
        type: String,
        required: true,
        enum: ['recharge', 'withdraw', 'bid', 'project_won', 'bid_refund', 'project_payment']
      },
      amount: { // The value of the transaction (positive for deposit, negative for withdrawal/expense)
        type: Number,
        required: true,
      },
      description: {
        type: String,
        required: true,
      },
      relatedProject: { // Optional: Link to a Project if transaction is bid/win related
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        default: null,
      },
      balanceAfterTransaction: { // Optional: Store the user's walletAmount after this transaction
        type: Number,
      },
    }, {
      timestamps: true // `createdAt` and `updatedAt`
    });

    module.exports = mongoose.model('WalletTransaction', WalletTransactionSchema);