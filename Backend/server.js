require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { startNewsScheduler } = require('./services/newsFetcher');
const newsRoutes = require('./routes/newsRoutes');
const authRoutes = require('./routes/authRoutes');
const stockRoutes = require('./routes/stockRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/news', newsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/portfolio', require('./routes/portfolioRoutes'));
app.use('/api/watchlist', require('./routes/watchlistRoutes'));

// Database Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/stock_predictor';
console.log(`Connecting to MongoDB at: ${MONGO_URI}`);

mongoose.connect(MONGO_URI, {
    serverSelectionTimeoutMS: 5000 // Fail fast after 5 seconds
})
    .then(() => {
        console.log("✅ MongoDB Connected");
        // Start News Scheduler after DB connection
        startNewsScheduler();
    })
    .catch(err => console.error("❌ MongoDB Connection Error:", err));

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
// Server is ready - Portfolio Routes Added
