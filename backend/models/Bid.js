const mongoose = require('mongoose');

    const BidSchema = new mongoose.Schema({
      project: { // The project this bid is for
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true,
      },
      bidder: { // The user who placed this bid
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      amount: {
        type: Number,
        required: true,
        min: 0,
      },
      status: { // e.g., 'active', 'outbid', 'won'
        type: String,
        enum: ['active', 'outbid', 'won'],
        default: 'active', // A bid is 'active' until it's outbid or wins
      },
      isHighest: { // Denotes if this bid is currently the highest bid on the project
        type: Boolean,
        default: false,
      }
    }, {
      timestamps: true // `createdAt` and `updatedAt`
    });

    module.exports = mongoose.model('Bid', BidSchema);