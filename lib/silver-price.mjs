export function scaledDecimal(value, places, maximum) {
  if (value.startsWith('.')) value='0'+value;
  if (!new RegExp('^\\d+(?:\\.\\d{1,' + places + '})?$').test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  const scaled = Number(whole + fraction.padEnd(places, '0'));
  return Number.isSafeInteger(scaled) && scaled <= maximum ? scaled : null;
}

const rounded = (value, divisor) => (value + divisor / 2n) / divisor;

export function silverPriceBreakdown(rate, config) {
  const weight = BigInt(config.weight);
  const silver = rounded(BigInt(rate) * weight * BigInt(config.purity), 10_000_000n);
  const making = config.makingMode === 'percent'
    ? rounded(silver * BigInt(config.making), 10_000n)
    : config.makingMode === 'per-gram'
      ? rounded(weight * BigInt(config.making), 1000n)
      : BigInt(config.making);
  const taxable = silver + making + BigInt(config.extra) - BigInt(config.discount);
  if (taxable <= 0n) return null;
  const tax = rounded(taxable * BigInt(config.tax), 10_000n);
  const final = taxable + tax;
  return final <= 100_000_000n ? {
    silver:Number(silver), making:Number(making), extra:config.extra, discount:config.discount, tax:Number(tax), final:Number(final)
  } : null;
}

export function silverPrice(rate, config) {
  return silverPriceBreakdown(rate,config)?.final ?? null;
}
