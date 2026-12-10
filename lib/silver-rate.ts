import { all, get } from './db.mjs';
import { digest } from './shop';
import { silverPrice } from './silver-price.mjs';

export function currentSilverRate(): number {
  return get('SELECT rate FROM silver_rates ORDER BY id DESC LIMIT 1')?.rate ?? 0;
}

export function ratePreview(rate: number) {
  const rows = all("SELECT id,name,price,pricing FROM products WHERE pricing IS NOT NULL AND status<>'archived' ORDER BY id")
    .map(row => ({...row, next:silverPrice(rate,JSON.parse(row.pricing))}));
  return {rows, revision:digest(JSON.stringify([currentSilverRate(),rate,rows]))};
}
