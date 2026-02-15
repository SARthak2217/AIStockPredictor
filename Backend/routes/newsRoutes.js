const express = require('express');
const router = express.Router();
const axios = require('axios');
const News = require('../models/News'); // Kept for schema reference if needed, but bypassing DB for now

// Keywords to filter for Indian context
const INDIA_KEYWORDS = ['India', 'Sensex', 'Nifty', 'BSE', 'NSE', 'Rupee', 'Mumbai', 'Delhi', 'Adani', 'Reliance', 'Tata', 'HDFC', 'Infosys', 'Wipro', 'ICICI'];

// Fallback data (Static High-Quality items)
const fallbackNews = [
    {
        headline: "Sensex touches new all-time high amid foreign inflows",
        image: "https://images.unsplash.com/photo-1611974765270-ca12586343bb?auto=format&fit=crop&w=800&q=80",
        source: "Market Live",
        summary: "Indian benchmark indices Sensex and Nifty hit fresh record highs today led by strong buying in banking and IT stocks.",
        url: "https://www.bseindia.com",
        datetime: Math.floor(Date.now() / 1000),
        category: 'India Market'
    },
    {
        headline: "RBI keeps repo rate unchanged at 6.5% for the seventh time",
        image: "https://images.unsplash.com/photo-1621981386829-9b78e88a5c51?auto=format&fit=crop&w=800&q=80",
        source: "Economy Watch",
        summary: "The Reserve Bank of India's MPC decided to keep the policy repo rate unchanged at 6.5% to keep inflation in check.",
        url: "https://rbi.org.in",
        datetime: Math.floor(Date.now() / 1000) - 3600,
        category: 'India Market'
    },
    {
        headline: "Tech Mahindra shares surge 10% on strong Q4 results",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
        source: "Tech Daily",
        summary: "IT major Tech Mahindra reported a better-than-expected profit for the fourth quarter, triggering a sharp rally in its stock price.",
        url: "https://www.nseindia.com",
        datetime: Math.floor(Date.now() / 1000) - 7200,
        category: 'India Market'
    },
    {
        headline: "Reliance Industries to invest ₹75,000 cr in Green Energy",
        image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80",
        source: "Energy Now",
        summary: "RIL confirms massive investment plan for its new energy business in Gujarat, aiming for net-zero carbon by 2035.",
        url: "https://www.reliance.com",
        datetime: Math.floor(Date.now() / 1000) - 10800,
        category: 'India Market'
    },
    {
        headline: "HDFC Bank Q1 Results: Net profit rises 18% YoY",
        image: "https://images.unsplash.com/photo-1601597111158-2fceff292cdc?auto=format&fit=crop&w=800&q=80",
        source: "Banking Today",
        summary: "India's largest private lender reported steady growth in net profit driven by healthy loan growth and stable asset quality.",
        url: "https://www.hdfcbank.com",
        datetime: Math.floor(Date.now() / 1000) - 14400,
        category: 'India Market'
    },
    {
        headline: "Tata Motors launches new EV lineup for Indian market",
        image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80",
        source: "Auto World",
        summary: "Tata Motors expands its electric vehicle portfolio with three new models, targeting 50,000 unit sales this fiscal year.",
        url: "https://www.tatamotors.com",
        datetime: Math.floor(Date.now() / 1000) - 18000,
        category: 'India Market'
    },
    {
        headline: "Gold prices hit record high of ₹72,000 per 10g",
        image: "https://images.unsplash.com/photo-1610375461490-6799d1461f5f?auto=format&fit=crop&w=800&q=80",
        source: "Commodity Pulse",
        summary: "Geopolitical tensions and buying by central banks have pushed gold prices to historical highs in the domestic market.",
        url: "https://www.mcxindia.com",
        datetime: Math.floor(Date.now() / 1000) - 21600,
        category: 'India Market'
    },
    {
        headline: "Infra sector grows by 8% in March: Govt Data",
        image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80",
        source: "Govt News",
        summary: "The eight core industries showed robust growth, signaling strong economic momentum ahead of the budget session.",
        url: "https://www.pib.gov.in",
        datetime: Math.floor(Date.now() / 1000) - 25200,
        category: 'India Market'
    },
    {
        headline: "Startups raise $1.2B in Q1 2024 despite funding winter",
        image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
        source: "Startup Insider",
        summary: "Late-stage deals made a comeback as Indian startups showed resilience amidst global economic uncertainties.",
        url: "https://www.startupindia.gov.in",
        datetime: Math.floor(Date.now() / 1000) - 28800,
        category: 'India Market'
    },
    {
        headline: "Airtel rolls out 5G services in 500 more cities",
        image: "https://images.unsplash.com/photo-1534536281715-e28d76689b4d?auto=format&fit=crop&w=800&q=80",
        source: "Telecom Talk",
        summary: "Bharti Airtel accelerates its 5G Plus rollout, aiming for pan-India coverage by the end of this year.",
        url: "https://www.airtel.in",
        datetime: Math.floor(Date.now() / 1000) - 32400,
        category: 'India Market'
    },
    {
        headline: "Crypto bill unlikely to be tabled in this session",
        image: "https://images.unsplash.com/photo-1621416894569-0f39ed31d247?auto=format&fit=crop&w=800&q=80",
        source: "Crypto Wire",
        summary: "The government seeks more global consensus on crypto regulations before introducing the bill in Parliament.",
        url: "https://www.coindesk.com",
        datetime: Math.floor(Date.now() / 1000) - 36000,
        category: 'India Market'
    },
    {
        headline: "FMCG volume growth recovers in rural areas",
        image: "https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?auto=format&fit=crop&w=800&q=80",
        source: "Consumer Insight",
        summary: "After quarters of slowdown, rural consumption is showing green shoots, boosting sales for HUL and ITC.",
        url: "https://www.fmcg.com",
        datetime: Math.floor(Date.now() / 1000) - 39600,
        category: 'India Market'
    }
];

// GET /api/news
router.get('/', async (req, res) => {
    try {
        console.log("🔄 Fetching LIVE news from Finnhub...");
        const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;

        if (!FINNHUB_API_KEY) {
            throw new Error("Missing API Key");
        }

        const response = await axios.get(`https://finnhub.io/api/v1/news?category=general&token=${FINNHUB_API_KEY}`, {
            timeout: 5000, // Timeout after 5s
            headers: { 'User-Agent': 'Mozilla/5.0' }
        });

        const liveArticles = response.data;

        // Transform live articles to match our schema and filter for relevance
        const formattedArticles = liveArticles
            .map(article => {
                // Check if relevant
                const text = `${article.headline} ${article.summary}`.toLowerCase();
                const isRelevant = INDIA_KEYWORDS.some(keyword => text.includes(keyword.toLowerCase()));

                // We will return ALL articles, but maybe boost relevant ones or mark them?
                // For now, let's just return everything but map it correctly
                return {
                    headline: article.headline,
                    image: article.image || "https://images.unsplash.com/photo-1611974765270-ca12586343bb?auto=format&fit=crop&w=800&q=80", // Fallback image if missing
                    source: article.source,
                    summary: article.summary,
                    url: article.url,
                    datetime: article.datetime,
                    category: isRelevant ? 'India Market' : 'Global Market',
                    _isLive: true // Flag for debugging
                };
            })
            // Optional: Filter to show only relevant ones if that's what the user strictly wants, 
            // but usually showing Global news is better than showing nothing if no India news exists.
            // Let's Sort: Relevant first
            .sort((a, b) => {
                if (a.category === 'India Market' && b.category !== 'India Market') return -1;
                if (a.category !== 'India Market' && b.category === 'India Market') return 1;
                return b.datetime - a.datetime; // Newest first
            });

        // Loop to ensure we have enough cards (at least 12)
        // If we don't have enough live articles, append fallback articles at the end
        let finalNews = formattedArticles;
        if (finalNews.length < 12) {
            finalNews = [...finalNews, ...fallbackNews.slice(0, 12 - finalNews.length)];
        }

        console.log(`✅ Served ${finalNews.length} articles (Live + Fallback mixed)`);
        res.json(finalNews);

    } catch (error) {
        console.error("❌ Live Fetch Failed:", error.message);
        console.log("⚠️ Serving pure fallback data.");

        // Shuffle fallback for variety if live fetch fails completely
        const shuffledFallback = [...fallbackNews].sort(() => Math.random() - 0.5);
        res.json(shuffledFallback);
    }
});

// POST /api/news/personalized
router.post('/personalized', async (req, res) => {
    try {
        const { symbols } = req.body;
        console.log("🔄 Fetching Personalized News for:", symbols);

        if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
            return res.status(400).json({ message: "No symbols provided" });
        }

        const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
        if (!FINNHUB_API_KEY) throw new Error("Missing API Key");

        // Calculate date range: Last 7 days
        const toDate = new Date().toISOString().split('T')[0];
        const fromDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        // Fetch news for each symbol in parallel
        // Limit to first 5 symbols to avoid rate limits if any, or just fetch all
        // Finnhub free tier has limits, so let's be careful.
        // We'll take unique symbols
        const uniqueSymbols = [...new Set(symbols)].slice(0, 5);

        const newsPromises = uniqueSymbols.map(async (sym) => {
            try {
                // Ensure symbol is clean for Finnhub? Finnhub accepts "RELIANCE.NS" usually.
                // Endpoint: /company-news
                const response = await axios.get(`https://finnhub.io/api/v1/company-news?symbol=${sym}&from=${fromDate}&to=${toDate}&token=${FINNHUB_API_KEY}`);
                return response.data;
            } catch (err) {
                console.error(`Failed to fetch news for ${sym}:`, err.message);
                return [];
            }
        });

        const results = await Promise.all(newsPromises);

        // Flatten and deduplicate
        const allArticles = results.flat();

        // Transform to our format
        const formattedArticles = allArticles.map(article => ({
            headline: article.headline,
            image: article.image || "https://images.unsplash.com/photo-1611974765270-ca12586343bb?auto=format&fit=crop&w=800&q=80",
            source: article.source,
            summary: article.summary,
            url: article.url,
            datetime: article.datetime,
            category: 'My Portfolio',
            related: article.related
        }));

        // Deduplicate by URL or Headline
        const uniqueArticles = Array.from(new Map(formattedArticles.map(item => [item.headline, item])).values());

        // Sort by date desc
        uniqueArticles.sort((a, b) => b.datetime - a.datetime);

        console.log(`✅ Served ${uniqueArticles.length} personalized articles`);
        res.json(uniqueArticles);

    } catch (error) {
        console.error("❌ Personalized Fetch Failed:", error.message);
        res.status(500).json({ message: "Failed to fetch personlized news" });
    }
});

module.exports = router;
