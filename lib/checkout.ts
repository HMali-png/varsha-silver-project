export type CheckoutMode = 'disabled' | 'demo' | 'cod';

export function checkoutMode(): CheckoutMode {
  if (process.env.VERCEL === '1') return 'disabled';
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

export function promotion(settings:Record<string,string>,code?:string) {
  const percent=Number(settings.offerPercent);
  if (!Number.isInteger(percent)||percent<1||percent>99) return 0;
  return !settings.offerCode||settings.offerCode===code ? percent : 0;
}

export function offerPrice(price:number,rateBased:boolean,percent:number) {
  if (rateBased||!percent) return price;
  // Round the per-unit discount to the nearest paisa before multiplying by quantity.
  return Math.max(1,price-Math.floor((price*percent+50)/100));
}

export function parseBag(value?:string):Record<string,number> {
  try {
    const data:unknown=JSON.parse(value||'{}');
    if (!data || typeof data!=='object' || Array.isArray(data)) return {};
    return Object.fromEntries(Object.entries(data).filter(([id,n])=>
      /^[1-9]\d{0,12}$/.test(id) && Number.isSafeInteger(n) && n>0 && n<=99
    ).slice(0,40));
  } catch { return {}; }
}
