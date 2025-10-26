 const mongoose = require('mongoose');
    const bcrypt = require('bcryptjs');

    const UserSchema = new mongoose.Schema({
      username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
      },
      email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
      },
      password: {
        type: String,
        required: true,
      },
      name: {
        type: String,
        trim: true,
        default: '',
      },
      walletAmount: { // Current balance in user's wallet
        type: Number,
        default: 0,
        min: 0,
      },
      moneyInUse: { // Funds currently tied up in active bids
        type: Number,
        default: 0,
        min: 0,
      },
      // Note: `transactions` array is REMOVED from here.
      // Transactions will be stored in a separate `WalletTransaction` collection.
    }, {
      timestamps: true
    });

    // Hash password before saving
    UserSchema.pre('save', async function(next) {
      if (!this.isModified('password')) {
        next();
      }
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
      next();
    });

    // Method to compare passwords
    UserSchema.methods.matchPassword = async function(enteredPassword) {
      return await bcrypt.compare(enteredPassword, this.password);
    };

    module.exports = mongoose.model('User', UserSchema);
