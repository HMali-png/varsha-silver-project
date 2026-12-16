import { formatDate as date, type salesReport } from './reports';
import PDFDocument from 'pdfkit';
import { join } from 'node:path';

type Receipt = {
  number:string; placed:string; mode:string; payment:string; payment_method:string; fulfilment:string;
  delivery_method:string; subtotal:number; shipping:number;
  localDelivery?:string; deliveryDays?:string;
};
type Line = { name:string; size:string; quantity:number; price:number };
type Adjustment = { kind:string; name:string; quantity:number; amount:number; refunded_at:string|null };
const currency = (paise:number) => 'INR ' + (paise/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});

function startPdf(title:string) {
  const font=join(process.cwd(),'public','fonts','noto-sans-gujarati.ttf');
  const document=new PDFDocument({size:'A4',margin:46,font,info:{Title:title,Author:'Varsha Silver'}});
  const output:Buffer[]=[];
  const complete=new Promise<Buffer>((resolve,reject)=>{
    document.on('data',chunk=>output.push(chunk));
    document.once('end',()=>resolve(Buffer.concat(output)));
    document.once('error',reject);
  });
  return {document,complete};
}

export function receiptPdf(order:Receipt, lines:Line[], adjustments:Adjustment[],billing?:string) {
  const {document,complete}=startPdf('Varsha Silver receipt '+order.number);
  const left=46;
  const width=document.page.width-92;
  const ink='#342331';
  const plum='#622846';
  const rule=()=>{
    document.moveDown(.65).moveTo(left,document.y).lineTo(left+width,document.y).strokeColor('#d6c7ce').stroke().moveDown(.7);
  };
  const heading=(value:string)=>{
    document.moveDown(.45).fillColor(plum).fontSize(13).text(value);
    document.moveDown(.45).fillColor(ink).fontSize(10);
  };
  const detail=(value:string)=>document.fillColor(ink).fontSize(10).text(value.replace(/[\u00b7\u2022\u2010-\u2015]/g,'-'),{width,lineGap:2});
  document.fillColor(plum).fontSize(26).text('Varsha Silver');
  document.fillColor(ink).fontSize(12).text(billing?
    (order.mode==='demo'?'TEST ONLY - ':'')+'Pro forma invoice - not a tax invoice':
    order.mode==='demo'?'Demo order receipt':'Order receipt');
  document.moveDown(.8);
  detail('Order '+order.number+'  |  '+date(order.placed));
  if(billing)detail('Bill to: '+billing);
  const pickup=order.delivery_method==='pickup';
  detail('Fulfilment: '+order.fulfilment+'  |  '+(pickup?'Showroom pickup':order.localDelivery==='yes'?'Local delivery':'Shipping'));
  if(!pickup && order.deliveryDays && !['cancelled','delivered'].includes(order.fulfilment))
    detail('Estimated delivery in '+order.deliveryDays+(order.deliveryDays==='1'?' day':' days')+' after dispatch.');
  detail(order.mode==='demo'?'No payment collected.':('Payment: '+order.payment_method.toUpperCase()+' - '+order.payment));
  rule();
  heading('Items');
  for (const line of lines) {
    if (document.y>document.page.height-118) document.addPage();
    detail(line.name+'  |  '+line.size);
    detail(String(line.quantity)+' x '+currency(line.price)+' = '+currency(line.quantity*line.price));
    document.moveDown(.35);
  }
  if (document.y>document.page.height-220) document.addPage();
  rule();
  heading('Order amounts');
  detail('Merchandise: '+currency(order.subtotal));
  detail('Shipping: '+currency(order.shipping));
  detail('Original order total: '+currency(order.subtotal+order.shipping));
  const cancelled=adjustments.filter(row=>row.kind==='cancel').reduce((total,row)=>total+row.amount,0);
  if (cancelled && order.fulfilment!=='cancelled') detail('Adjusted total: '+currency(order.subtotal+order.shipping-cancelled));
  if (order.fulfilment==='cancelled') detail('Order cancelled.');
  if (adjustments.length) heading('Order adjustments');
  for (const row of adjustments) {
    if (document.y>document.page.height-118) document.addPage();
    detail(row.kind+'  |  '+String(row.quantity)+' x '+row.name);
    if (row.kind==='return'&&row.amount) detail((row.refunded_at?'Refund recorded: ':'Refund pending: ')+currency(row.amount));
  }
  document.end();
  return complete;
}

export function salesReportPdf(report:ReturnType<typeof salesReport>) {
  const {document,complete}=startPdf('Varsha Silver owner report');
  const {sales,paid,purchases,stock,refunds}=report;
  const section=(title:string, values:[string,string|number][])=>{
    if (document.y>document.page.height-165) document.addPage();
    document.moveDown(.7).fillColor('#622846').fontSize(14).text(title);
    document.moveDown(.35).fillColor('#342331').fontSize(10);
    for (const [label,value] of values) document.text(label+': '+String(value).replace(/[\u00b7\u2022\u2010-\u2015]/g,'-'),{lineGap:2});
  };
  document.fillColor('#622846').fontSize(24).text('Varsha Silver');
  document.fillColor('#342331').fontSize(12).text('Owner report');
  document.moveDown(.35).fontSize(10).text(report.start+' through '+report.end+' (Asia/Kolkata)').text('Live orders only. Inventory is current.');
  section('Orders and collections',[
    ['Orders',sales.orders],['Open fulfilments',sales.pending],['Delivered',sales.delivered],['Cancelled',sales.cancelled],
    ['Pending COD',currency(sales.outstanding)],['Merchandise receipts',currency(paid.merchandise)],
    ['Shipping fees received',currency(paid.shipping)],['Cash refunds recorded',currency(refunds.amount)]
  ]);
  section('Profit for paid orders',[
    ['Gross merchandise profit',report.gross===null?'Incomplete':currency(report.gross)],
    ['Expenses for exact period',report.expense?currency(report.expense.amount):'Not confirmed'],
    ['Net profit including shipping',report.net===null?'Incomplete':currency(report.net)]
  ]);
  section('Inventory',[
    ['Units available',stock.units],['Low-stock variants',stock.low],['Out-of-stock variants',stock.empty],
    ['Published products',stock.products],['Low-stock products',stock.lowProducts],['Out-of-stock products',stock.emptyProducts],
    ['Inventory valuation',stock.unknown?'Incomplete - some stock has no recorded cost':currency(stock.valuation)]
  ]);
  section('Purchase receipts',[
    ['Receipts',purchases.receipts],['Units received',purchases.units],['Purchase cost',currency(purchases.cost)]
  ]);
  if (report.best.length) section('Best-selling items',report.best.map(item=>[item.sku+' '+item.name,item.units]));
  document.end();
  return complete;
}
