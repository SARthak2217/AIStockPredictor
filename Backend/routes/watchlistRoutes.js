const express = require('express');
const router = express.Router();
const Watchlist = require('../models/Watchlist');

// GET /api/watchlist/:userId
router.get('/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        console.log(`Fetching watchlist for user: ${userId}`);
        const watchlist = await Watchlist.find({ userId }).sort({ addedAt: -1 });
        res.json(watchlist);
    } catch (error) {
        console.error("Error fetching watchlist:", error);
        res.status(500).json({ message: "Failed to fetch watchlist", error: error.message, stack: error.stack });
    }
});

// POST /api/watchlist
router.post('/', async (req, res) => {
    try {
        const { userId, symbol } = req.body;
        if (!userId || !symbol) return res.status(400).json({ message: "Missing userId or symbol" });

        // Check if already exists (handled by unique index roughly, but good to check)
        const exists = await Watchlist.findOne({ userId, symbol });
        if (exists) return res.status(400).json({ message: "Stock already in watchlist" });

        const newItem = new Watchlist({ userId, symbol });
        await newItem.save();
        res.status(201).json(newItem);
    } catch (error) {
        console.error("Error adding to watchlist:", error);
        res.status(500).json({ message: "Failed to add to watchlist" });
    }
});

// DELETE /api/watchlist/:userId/:symbol
router.delete('/:userId/:symbol', async (req, res) => {
    try {
        const { userId, symbol } = req.params;
        const result = await Watchlist.findOneAndDelete({ userId, symbol });

        if (!result) return res.status(404).json({ message: "Item not found" });

        res.json({ message: "Removed from watchlist" });
    } catch (error) {
        console.error("Error removing from watchlist:", error);
        res.status(500).json({ message: "Failed to remove from watchlist" });
    }
});

module.exports = router;
