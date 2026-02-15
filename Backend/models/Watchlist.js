const mongoose = require('mongoose');

const WatchlistSchema = new mongoose.Schema({
    userId: {
        type: String, // Can be email or ObjectId, using email for consistency with Portfolio
        required: true
    },
    symbol: {
        type: String,
        required: true
    },
    addedAt: {
        type: Date,
        default: Date.now
    }
});

// Ensure a user can't add the same stock twice
WatchlistSchema.index({ userId: 1, symbol: 1 }, { unique: true });

module.exports = mongoose.model('Watchlist', WatchlistSchema);
