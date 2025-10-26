const mongoose = require('mongoose');

    const ProjectSchema = new mongoose.Schema({
      owner: { // User who posted the project
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      title: {
        type: String,
        required: true,
        trim: true,
      },
      description: {
        type: String,
        required: true,
      },
      startingAmount: { // Minimum amount for the first bid
        type: Number,
        required: true,
        min: 0,
      },
      highestBid: { // Details of the current highest bid (still useful for quick display)
        amount: {
          type: Number,
          default: 0,
        },
        bidder: { // User who placed the highest bid
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          default: null,
        },
        time: { // When the highest bid was placed
          type: Date,
        }
      },
      // Note: `bids` array is REMOVED from here.
      // Individual bids will be stored in a separate `Bid` collection.
      startTime: { // When the project became active for bidding
        type: Date,
        default: Date.now,
      },
      endTime: { // When bidding officially ends
        type: Date,
        required: true,
      },
      status: { // Current state of the project
        type: String,
        enum: ['active', 'sold', 'unsold', 'archived', 'pending_payment'],
        default: 'active',
      },
      file: { // Details for the file associated with the project
        fileName: String,
        filePath: String, // Path to the file on the server/storage
        fileType: String,
      },
      winner: { // User who won the project (if sold)
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
    }, {
      timestamps: true
    });

    // Initialize highestBid.amount with startingAmount when a new project is created
    ProjectSchema.pre('save', function(next) {
      if (this.isNew && (!this.highestBid.amount || this.highestBid.amount === 0)) { // Only on new documents and if default
        this.highestBid.amount = this.startingAmount;
        this.highestBid.time = this.startTime; // Set time to project start time
      }
      next();
    });

    module.exports = mongoose.model('Project', ProjectSchema);