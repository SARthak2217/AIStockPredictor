require('dotenv').config();
const mongoose = require('mongoose');
const Watchlist = require('./models/Watchlist');

const MONGO_URI = 'mongodb://127.0.0.1:27017/stock_predictor';
const USER_EMAIL = 'jainsarthaksv178@gmail.com';

const stocksToAdd = ['RELIANCE.NS', 'TCS.NS', 'HDFCBANK.NS', 'INFY.NS', 'TATAMOTORS.NS'];

async function populateWatchlist() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to DB");

        for (const symbol of stocksToAdd) {
            try {
                // Check if exists
                const exists = await Watchlist.findOne({ userId: USER_EMAIL, symbol });
                if (!exists) {
                    await new Watchlist({ userId: USER_EMAIL, symbol }).save();
                    console.log(`Added ${symbol}`);
                } else {
                    console.log(`${symbol} already in watchlist`);
                }
            } catch (e) {
                console.error(`Failed to add ${symbol}:`, e.message);
            }
        }

        console.log("Watchlist updated successfully");
        process.exit(0);
    } catch (error) {
        console.error("Script failed:", error);
        process.exit(1);
    }
}

populateWatchlist();
