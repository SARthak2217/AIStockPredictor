const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance();

async function testTuple() {
    const symbols = ['SIGACHI.NS'];
    for (const s of symbols) {
        try {
            const q = await yahooFinance.quote(s);
            if (q) {
                console.log(`Symbol: ${s}`);
                console.log(`  longName: ${q.longName}`);
                console.log(`  shortName: ${q.shortName}`);
                console.log(`  regularMarketPrice: ${q.regularMarketPrice}`);
            } else {
                console.log(`Symbol: ${s} returned NO data.`);
            }
        } catch (e) {
            console.error(`Error for ${s}:`, e.message);
        }
    }
}

testTuple();
