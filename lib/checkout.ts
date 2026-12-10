export type CheckoutMode = 'disabled' | 'demo' | 'cod';

export function checkoutMode(): CheckoutMode {
  const configured = process.env.SHOP_CHECKOUT_MODE?.trim();
  if (configured === 'demo' || configured === 'cod') return configured;
  if (!configured && process.env.NODE_ENV === 'development') return 'demo';
  return 'disabled';
}

export function deliveryPrefixes(value: string): string[] | null {
  const prefixes = value.split(/[\s,]+/).filter(Boolean);
  return prefixes.every(prefix => /^[1-9][0-9]{0,5}$/.test(prefix)) ? [...new Set(prefixes)] : null;
}
