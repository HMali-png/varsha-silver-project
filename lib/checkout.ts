export type CheckoutMode = 'disabled' | 'demo' | 'cod';

export function checkoutMode(): CheckoutMode {
  const configured = process.env.SHOP_CHECKOUT_MODE?.trim();
  if (configured === 'demo' || configured === 'cod') return configured;
  return 'disabled';
}

export function deliveryPrefixes(value: string): string[] | null {
  const prefixes = value.split(/[\s,]+/).filter(Boolean);
  return prefixes.every(prefix => /^[1-9][0-9]{0,5}$/.test(prefix)) ? [...new Set(prefixes)] : null;
}

export function deliveryCharge(subtotal: number, settings: Record<string,string>): number {
  const threshold=Math.round(Number(settings.freeShippingThreshold)*100);
  return threshold>0 && subtotal>=threshold ? 0 : Math.round(Number(settings.shippingFee)*100)||0;
}
