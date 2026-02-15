const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance({
    fetchOptions: {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
    }
});

async function testFetch() {
    console.log("Testing connection to Yahoo Finance...");
    try {
        const symbol = "RELIANCE.NS";
        console.log(`Fetching quote for ${symbol}...`);
        const quote = await yahooFinance.quote(symbol);
        console.log("Success! Quote received:");
        console.log(`Price: ${quote.regularMarketPrice}`);
    } catch (error) {
        console.error("Test Failed:");
        console.error(error.message);
        if (error.cause) console.error("Cause:", error.cause);
    }
}

testFetch();
