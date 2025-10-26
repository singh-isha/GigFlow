const cron = require('node-cron');
const mongoose = require('mongoose');
const Project = require('../models/Project');
const User = require('../models/User');
const Bid = require('../models/Bid');
const WalletTransaction = require('../models/WalletTransaction');

const handleExpiredAuctions = async () => {
  console.log('Running cron job: Checking for expired auctions...');

  // Find active projects whose end time has passed
  const expiredProjects = await Project.find({
    status: 'active',
    endTime: { $lte: new Date() }
  });

  if (expiredProjects.length === 0) {
    console.log('No expired auctions to process.');
    return;
  }

  console.log(`Found ${expiredProjects.length} expired auction(s).`);

  for (const project of expiredProjects) {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      console.log(`Processing project: ${project.title} (${project._id})`);

      const highestBid = project.highestBid;
      
      // CASE 1: Project has a bidder (SOLD)
      if (highestBid && highestBid.bidder) {
        const winner = await User.findById(highestBid.bidder).session(session);
        const owner = await User.findById(project.owner).session(session);
        const winningAmount = highestBid.amount;
        
        // --- Update Winner ---
        // Money was already in `moneyInUse`, now it's officially spent.
        winner.moneyInUse -= winningAmount;
        await winner.save({ session });
        
        // --- Update Owner ---
        // Transfer funds to owner's wallet
        owner.walletAmount += winningAmount;
        await owner.save({ session });
        
        // --- Create Transactions ---
        // For winner (payment)
        await WalletTransaction.create([{
          user: winner._id, type: 'project_payment', amount: -winningAmount,
          description: `Paid for winning project: "${project.title}"`,
          relatedProject: project._id
        }], { session });

        // For owner (received funds)
         await WalletTransaction.create([{
          user: owner._id, type: 'project_payment', amount: winningAmount,
          description: `Received payment for project: "${project.title}"`,
          relatedProject: project._id
        }], { session });

        // --- Update Project ---
        project.status = 'sold';
        project.winner = winner._id;
        await project.save({ session });

        // --- Refund all other bidders ---
        const losingBids = await Bid.find({ project: project._id, bidder: { $ne: winner._id } }).session(session);
        for(const bid of losingBids) {
            const loser = await User.findById(bid.bidder).session(session);
            if (loser) {
                loser.moneyInUse -= bid.amount;
                await loser.save({ session });
                // Create refund transaction for the loser
                 await WalletTransaction.create([{
                    user: loser._id, type: 'bid_refund', amount: bid.amount,
                    description: `Bid refunded for ended project: "${project.title}"`,
                    relatedProject: project._id
                }], { session });
            }
        }
        
        console.log(`Project "${project.title}" processed as SOLD to ${winner.username}.`);

      } else {
        // CASE 2: Project has no bids (UNSOLD)
        project.status = 'unsold';
        await project.save({ session });
        console.log(`Project "${project.title}" processed as UNSOLD.`);
      }

      // If all operations were successful, commit the transaction
      await session.commitTransaction();

    } catch (error) {
      // If any error occurred, abort the transaction
      await session.abortTransaction();
      console.error(`Failed to process project ${project._id}. Rolled back changes. Error:`, error.message);
    } finally {
      // End the session
      session.endSession();
    }
  }
};

// Schedule the task to run every minute
// The cron syntax '* * * * *' means "at every minute"
const startAuctionProcessorJob = () => {
  cron.schedule('* * * * *', handleExpiredAuctions);
  console.log('Auction processor cron job scheduled to run every minute.');
};

module.exports = { startAuctionProcessorJob };