// Writes rates.json (PKR per tola, international rate, and fx: PKR for one unit of each currency). No API key needed.
// Gold and silver in USD per ounce: https://gold-api.com (terms allow commercial use)
// Exchange rates: https://github.com/fawazahmed0/exchange-api (CC0)
const fs = require('fs');
 
const OUNCE_GRAMS = 31.1034768;
const TOLA_GRAMS = 11.6638038;
const GOLD_URL = 'https://api.gold-api.com/price/XAU';
const SILVER_URL = 'https://api.gold-api.com/price/XAG';
const FX_URL = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json';
 
// Keep in step with src/currency.ts in the app.
const CURRENCIES = ['USD', 'GBP', 'EUR', 'AED', 'SAR', 'QAR', 'KWD', 'OMR', 'BHD', 'INR', 'BDT', 'CAD', 'AUD', 'TRY', 'MYR'];
 
function toRates(gold, silver, fx) {
  const pkr = fx && fx.usd && fx.usd.pkr;
  if (!(gold && gold.price > 0) || !(silver && silver.price > 0) || !(pkr > 0)) {
    throw new Error('Unexpected API response');
  }
  const perTola = usdPerOunce => Math.round(usdPerOunce * pkr * (TOLA_GRAMS / OUNCE_GRAMS));
  const rate = {};
  for (const c of CURRENCIES) {
    const perUsd = c === 'USD' ? 1 : fx.usd[c.toLowerCase()];
    if (perUsd > 0) rate[c] = Number((pkr / perUsd).toPrecision(8));
  }
  return {
    goldPerTola: perTola(gold.price),
    silverPerTola: perTola(silver.price),
    date: new Date(gold.updatedAt).toISOString().slice(0, 10),
    fx: rate,
  };
}
 
async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return res.json();
}
 
async function main() {
  const rates = toRates(await getJson(GOLD_URL), await getJson(SILVER_URL), await getJson(FX_URL));
  fs.writeFileSync('rates.json', JSON.stringify(rates, null, 2) + '\n');
  console.log(rates);
}
 
module.exports = { toRates };
if (require.main === module) {
  main().catch(e => {
    console.error(e.message);
    process.exit(1);
  });
}
 
