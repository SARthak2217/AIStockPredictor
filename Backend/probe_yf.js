const pkg = require('yahoo-finance2');
console.log('Keys:', Object.keys(pkg));
if (pkg.default) console.log('Default type:', typeof pkg.default);
if (pkg.YahooFinance) console.log('YahooFinance type:', typeof pkg.YahooFinance);
