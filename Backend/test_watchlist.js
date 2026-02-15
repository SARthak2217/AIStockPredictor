require('dotenv').config();
const mongoose = require('mongoose');
const Watchlist = require('./models/Watchlist');

async function testWatchlist() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/stock_predictor');
        console.log("Connected to DB");

        const userId = "test@example.com";
        const symbol = "TEST.NS";

        // clean up
        await Watchlist.deleteOne({ userId, symbol });

        // Add
        const newItem = new Watchlist({ userId, symbol });
        await newItem.save();
        console.log("Added item");

        // Fetch
        const list = await Watchlist.find({ userId });
        console.log("Fetched list:", list);

        console.log("Test Passed");
        process.exit(0);
    } catch (error) {
        console.error("Test Failed:", error);
        process.exit(1);
    }
}

testWatchlist();
