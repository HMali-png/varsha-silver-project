import { all, get } from './db.mjs';
import { localDay } from './shop';

const localTimestamp=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'});
export const formatDate=(value:string)=>localTimestamp.format(new Date(value));

export function validDay(value?: string): string | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
  const date=new Date(value+'T00:00:00.000Z');
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0,10)!==value) return;
  return value;
}

export function reportPeriods(today=localDay()) {
  const midnight=new Date(today+'T00:00:00Z');
  const weekday=(midnight.getUTCDay()+6)%7;
  const monday=new Date(midnight.getTime()-weekday*86400000).toISOString().slice(0,10);
  return [['Today',today],['This week',monday],['This month',today.slice(0,8)+'01'],['This year',today.slice(0,4)+'-01-01']]
    .map(([label,from])=>({label,from,to:today}));
}

export function salesReport(from?: string, to?: string) {
  const today=localDay();
  const start=validDay(from) ?? today.slice(0,8)+'01';
  const end=validDay(to) ?? today;
  const startTime=new Date(start+'T00:00:00+05:30').toISOString();
  const endTime=new Date(new Date(end+'T00:00:00+05:30').valueOf()+86_400_000).toISOString();
  const sales=get(`SELECT
    count(*) AS orders,
    count(*) FILTER (WHERE fulfilment IN ('pending','confirmed','processing','packed','shipped')) AS pending,
    count(*) FILTER (WHERE fulfilment='delivered') AS delivered,
    count(*) FILTER (WHERE fulfilment='cancelled') AS cancelled,
    coalesce(sum(subtotal+shipping-coalesce((SELECT sum(amount) FROM order_adjustments a WHERE a.order_id=orders.id AND a.kind='cancel'),0)) FILTER (WHERE payment_method='cod' AND payment='pending' AND fulfilment<>'cancelled'),0) AS outstanding
    FROM orders WHERE mode='live' AND placed>=? AND placed<?`,startTime,endTime);
  const paid=get(`SELECT coalesce(sum(subtotal-coalesce((SELECT sum(amount) FROM order_adjustments a WHERE a.order_id=orders.id AND a.kind='cancel'),0)),0) AS merchandise, coalesce(sum(shipping),0) AS shipping
    FROM orders WHERE mode='live' AND payment='paid' AND fulfilment<>'cancelled' AND paid_at>=? AND paid_at<?`,startTime,endTime);
  // Cohort by payment date. Returns affect units even before cash is refunded.
  const methods=all(`SELECT payment_method,count(*) AS orders,
      sum(subtotal+shipping-coalesce((SELECT sum(amount) FROM order_adjustments a
        WHERE a.order_id=o.id AND a.kind='cancel'),0)) AS collected
    FROM orders o WHERE mode='live' AND payment='paid' AND fulfilment<>'cancelled' AND paid_at>=? AND paid_at<?
    GROUP BY payment_method ORDER BY payment_method`,startTime,endTime);
  const items=all(`WITH lines AS (
    SELECT oi.order_id,oi.line_key,oi.variant,oi.name,oi.price,oi.quantity,oi.unit_cost,oi.tax_basis_points,
      count(*) FILTER (WHERE a.kind='exchange') AS exchanges,
      coalesce(sum(a.quantity) FILTER (WHERE a.kind='cancel'),0) AS cancelled,
      coalesce(sum(a.quantity) FILTER (WHERE a.kind='return'),0) AS returned
    FROM order_items oi JOIN orders o ON o.id=oi.order_id
    LEFT JOIN order_adjustments a ON a.order_id=oi.order_id AND a.line_key=oi.line_key
    WHERE o.mode='live' AND o.payment='paid' AND o.fulfilment<>'cancelled' AND o.paid_at>=? AND o.paid_at<?
    GROUP BY oi.order_id,oi.line_key,oi.variant
  )
  SELECT coalesce(p.sku,'Unknown') AS sku,coalesce(p.category,'Unknown') AS category,
    coalesce(p.name,l.name) AS name,sum(l.quantity-l.cancelled) AS sold,sum(l.returned) AS returned,
    sum(l.quantity-l.cancelled-l.returned) AS units,
    sum((l.quantity-l.cancelled-l.returned)*l.price) AS net,
    sum((l.quantity-l.cancelled-l.returned)*coalesce(l.unit_cost,0)) AS costs,
    sum(CASE WHEN (l.unit_cost IS NULL OR l.tax_basis_points IS NOT 0 OR l.exchanges>0)
      AND l.quantity>l.cancelled+l.returned THEN 1 ELSE 0 END) AS unresolved
    FROM lines l LEFT JOIN variants v ON v.id=l.variant LEFT JOIN products p ON p.id=v.product
    GROUP BY p.id,coalesce(p.name,l.name) ORDER BY units DESC,name,sku`,startTime,endTime);
  // Historical costs cannot be inferred from today's catalogue.
  const earnings=items.reduce((total,i)=>total+i.net-i.costs,0);
  const gross=items.some(i=>i.unresolved) || !Number.isSafeInteger(earnings) ? null : earnings;
  const expense=get('SELECT amount,recorded FROM report_expenses WHERE start_day=? AND end_day=?',start,end);
  const freight=get("SELECT coalesce(sum(s.expense),0) n FROM shipment_records s JOIN orders o ON o.id=s.order_id WHERE o.mode='live' AND s.recorded>=? AND s.recorded<?",startTime,endTime).n;
  const net=gross===null||!expense||expense.amount<freight ? null : gross+paid.shipping-expense.amount;
  const best=items.filter(item=>item.units>0).slice(0,20);
  const categories=new Map<string,{units:number,returned:number,net:number}>();
  for (const item of items) {
    const totals=categories.get(item.category) ?? {units:0,returned:0,net:0};
    totals.units+=item.units;
    totals.returned+=item.returned;
    totals.net+=item.net;
    categories.set(item.category,totals);
  }
  const stock=get(`WITH per_product AS (
    SELECT p.id, sum(v.stock) AS units, p.purchase_cost,
      count(*) FILTER (WHERE v.stock=0) AS empty,
      count(*) FILTER (WHERE v.stock>0 AND v.stock<=p.minimum_stock) AS low
    FROM variants v JOIN products p ON p.id=v.product
    WHERE v.active=1 AND p.status='published' AND p.is_sample=0
    GROUP BY p.id
  ) SELECT coalesce(sum(units),0) AS units,
    coalesce(sum(units*purchase_cost),0) AS valuation,
    coalesce(sum(units) FILTER (WHERE purchase_cost IS NULL),0) AS unknown,
    coalesce(sum(empty),0) AS empty, coalesce(sum(low),0) AS low,
    count(*) AS products, count(*) FILTER (WHERE units=0) AS emptyProducts,
    count(*) FILTER (WHERE low>0) AS lowProducts FROM per_product`);
  const refunds=get("SELECT coalesce(sum(a.amount),0) AS amount FROM order_adjustments a JOIN orders o ON o.id=a.order_id WHERE o.mode='live' AND a.refunded_at>=? AND a.refunded_at<?",startTime,endTime);
  const purchases=get('SELECT count(*) AS receipts, coalesce(sum(quantity),0) AS units, coalesce(sum(quantity*unit_cost),0) AS cost FROM stock_purchases WHERE recorded>=? AND recorded<?',startTime,endTime);
  return {methods,gross,expense,freight,net,start,end,sales,paid,best,items,categories,startTime,endTime,stock,refunds,purchases};
}
