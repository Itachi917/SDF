// ======================================================
// صَدف — Currency System
// ======================================================

const Currency = (() => {
  let rates = { ...CONFIG.exchangeRates };
  let selected = Store.getSelectedCurrency();

  function getSelected() {
    return selected;
  }

  function setSelected(code) {
    if (CONFIG.exchangeRates[code] !== undefined) {
      selected = code;
      Store.setSelectedCurrency(code);
      document.dispatchEvent(new CustomEvent('currencyChanged', { detail: { currency: code } }));
    }
  }

  function convert(amount, from, to) {
    if (from === to) return amount;
    const fromRate = rates[from] || 1;
    const toRate = rates[to] || 1;
    // Convert to OMR first, then to target
    const inOmr = amount / fromRate;
    return Math.round(inOmr * toRate * 100) / 100;
  }

  function convertFromBase(amount) {
    return convert(amount, CONFIG.baseCurrency, selected);
  }

  function format(amount, currencyCode) {
    const code = currencyCode || selected;
    const symbol = CONFIG.currencySymbols[code] || code;
    const formatted = amount.toFixed(code === 'KWD' || code === 'BHD' ? 3 : 2);
    return `${formatted} ${symbol}`;
  }

  function formatFromBase(amount) {
    const converted = convertFromBase(amount);
    return format(converted);
  }

  function getSymbol(code) {
    return CONFIG.currencySymbols[code || selected] || code;
  }

  function getName(code) {
    return CONFIG.currencyNames[code || selected] || code;
  }

  // Try to fetch live rates
  async function fetchLiveRates() {
    if (!CONFIG.exchangeApiKey) return;
    try {
      const resp = await fetch(`${CONFIG.exchangeApiUrl}${CONFIG.exchangeApiKey}/latest/OMR`);
      const data = await resp.json();
      if (data.result === 'success' && data.conversion_rates) {
        Object.keys(rates).forEach(code => {
          if (data.conversion_rates[code]) {
            rates[code] = data.conversion_rates[code];
          }
        });
      }
    } catch (e) {
      console.warn('صَدف: Could not fetch live rates, using fallback', e);
    }
  }

  // Initialize
  fetchLiveRates();

  return {
    getSelected, setSelected,
    convert, convertFromBase,
    format, formatFromBase,
    getSymbol, getName,
    fetchLiveRates
  };
})();
