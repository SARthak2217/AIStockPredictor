const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
    headline: { type: String, required: true },
    image: { type: String },
    source: { type: String, required: true },
    summary: { type: String },
    url: { type: String, required: true, unique: true },
    datetime: { type: Number, required: true }, // Unix timestamp from Finnhub
    category: { type: String, default: 'General' },
    createdAt: { type: Date, default: Date.now }
});

// Index to automatically expire old news after 7 days to save space
newsSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 7 });

module.exports = mongoose.model('News', newsSchema);
