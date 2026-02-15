const express = require('express');
const router = express.Router();
const Portfolio = require('../models/Portfolio');
const User = require('../models/User');

// Middleware to get user ID (Simulated for now, should use JWT middleware in production)
// In a real app, you'd extract userId from req.user set by auth middleware
const getUserId = async (req) => {
    // For MVP, we pass userId in body or headers, or assume a test user
    // ideally, this comes from authMiddleware
    const { email } = req.body;
    if (email) {
        const user = await User.findOne({ email });
        return user ? user._id : null;
    }
    return null;
};

// GET /api/portfolio/:email - Get all holdings for a user
router.get('/:email', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.params.email });
        if (!user) return res.status(404).json({ message: "User not found" });

        const portfolio = await Portfolio.find({ userId: user._id });
        res.json(portfolio);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/portfolio/buy - Buy stock (Add to portfolio)
router.post('/buy', async (req, res) => {
    const { email, symbol, name, quantity, price } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });

        let holding = await Portfolio.findOne({ userId: user._id, symbol });

        if (holding) {
            // Update Average Price
            // New Avg = ((Old Qty * Old Avg) + (New Qty * New Price)) / (Old Qty + New Qty)
            const totalCost = (holding.quantity * holding.averagePrice) + (quantity * price);
            const totalQty = holding.quantity + quantity;

            holding.averagePrice = totalCost / totalQty;
            holding.quantity = totalQty;
            await holding.save();
        } else {
            // Create New Holding
            holding = new Portfolio({
                userId: user._id,
                symbol,
                name,
                quantity,
                averagePrice: price
            });
            await holding.save();
        }

        res.status(200).json(holding);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/portfolio/sell - Sell stock (Remove from portfolio)
router.post('/sell', async (req, res) => {
    const { email, symbol, quantity, price } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });

        let holding = await Portfolio.findOne({ userId: user._id, symbol });

        if (!holding) return res.status(400).json({ message: "Stock not owned" });
        if (holding.quantity < quantity) return res.status(400).json({ message: "Insufficient quantity" });

        // Update Quantity
        holding.quantity -= quantity;

        if (holding.quantity === 0) {
            await Portfolio.deleteOne({ _id: holding._id });
            return res.json({ message: "Stock sold completely", holding: null });
        } else {
            await holding.save();
            return res.json(holding);
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
