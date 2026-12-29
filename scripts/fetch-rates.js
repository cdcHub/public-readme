// Fetches international gold and silver prices and writes rates.json (PKR per tola).
// Docs: https://metalpriceapi.com/documentation
const fs = require('fs');

const OUNCE_GRAMS = 31.1034768;
const TOLA_GRAMS = 11.6638038;

function toRates(data) {
  const { XAU, XAG, PKR } = (data && data.rates) || {};
  if (!data || !data.success || !(XAU > 0) || !(XAG > 0) || !(PKR > 0)) {
    throw new Error('Unexpected API response: ' + JSON.stringify(data && data.error));
  }
  // base is USD: rates.XAU = ounces of gold per 1 USD, rates.PKR = rupees per 1 USD
  const perTola = ounces => Math.round((PKR / ounces) * (TOLA_GRAMS / OUNCE_GRAMS));
  return {
    goldPerTola: perTola(XAU),
    silverPerTola: perTola(XAG),
    date: new Date(data.timestamp * 1000).toISOString().slice(0, 10),
  };
}

async function main() {
  const key = process.env.METAL_KEY;
  if (!key) throw new Error('METAL_KEY secret is missing');
  const res = await fetch('https://api.metalpriceapi.com/v1/latest?base=USD&currencies=XAU,XAG,PKR', {
    headers: { 'X-API-KEY': key },
  });
  const rates = toRates(await res.json());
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
