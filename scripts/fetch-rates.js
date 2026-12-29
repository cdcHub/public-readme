// Writes rates.json (PKR per tola, international rate). No API key needed.
// Gold and silver in USD per ounce: https://gold-api.com (terms allow commercial use)
// USD to PKR: https://github.com/fawazahmed0/exchange-api (CC0)
const fs = require('fs');

const OUNCE_GRAMS = 31.1034768;
const TOLA_GRAMS = 11.6638038;
const GOLD_URL = 'https://api.gold-api.com/price/XAU';
const SILVER_URL = 'https://api.gold-api.com/price/XAG';
const FX_URL = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json';

function toRates(gold, silver, fx) {
  const pkr = fx && fx.usd && fx.usd.pkr;
  if (!(gold && gold.price > 0) || !(silver && silver.price > 0) || !(pkr > 0)) {
    throw new Error('Unexpected API response');
  }
  const perTola = usdPerOunce => Math.round(usdPerOunce * pkr * (TOLA_GRAMS / OUNCE_GRAMS));
  return {
    goldPerTola: perTola(gold.price),
    silverPerTola: perTola(silver.price),
    date: new Date(gold.updatedAt).toISOString().slice(0, 10),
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
