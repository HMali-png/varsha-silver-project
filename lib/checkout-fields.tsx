'use client';

import {useState} from 'react';

type Props = {
  pickupAvailable:boolean;
  localAvailable:boolean;
  demo:boolean;
  shippingLabel:string;
  shippingInfo:string;
  shippingDays:string;
  localDays:string;
  shippedTotal:string;
  pickupTotal:string;
};

export function CheckoutFields({pickupAvailable,localAvailable,demo,shippingLabel,shippingInfo,shippingDays,localDays,shippedTotal,pickupTotal}:Props) {
  const [method,setMethod]=useState('shipping');
  const [offers,setOffers]=useState(false);
  const pickup=method==='pickup';
  const days=method==='local'?localDays:shippingDays;
  return <>
    {(pickupAvailable||localAvailable)&&<label className="wide">Fulfilment
      <select name="deliveryMethod" value={method} onChange={event=>setMethod(event.target.value)}>
        <option value="shipping">Ship to my address</option>
        {localAvailable&&<option value="local">Local delivery (standard fee)</option>}
        {pickupAvailable&&<option value="pickup">Pick up at the showroom</option>}
      </select>
    </label>}
    <label>Full name<input name="name" autoComplete="name" required maxLength={300}/></label>
    <label>Email {offers?'(required for offers)':'(optional)'}<input name="email" type="email" autoComplete="email" required={offers} maxLength={300}/></label>
    <label>Mobile number<input name="phone" type="tel" autoComplete="tel" required maxLength={300}/></label>
    {Object.entries({address:['Street address','address-line1'],city:['City','address-level2'],state:['State','address-level1'],pin:['PIN code','postal-code']}).map(([key,[label,autocomplete]])=>
      <label key={key} style={pickup?{display:'none'}:undefined}>{label}
        <input name={key} disabled={pickup} required={!pickup} autoComplete={'shipping '+autocomplete}
          inputMode={key==='pin'?'numeric':undefined} pattern={key==='pin'?'[1-9][0-9]{5}':undefined} maxLength={key==='pin'?6:300}/>
      </label>)}
    {!demo&&<label className="wide check"><input type="checkbox" name="marketing" checked={offers} onChange={event=>setOffers(event.target.checked)}/>
      I would like occasional showroom offers by email. Optional. Withdraw from the private order page.</label>}
    <details className="wide"><summary>Use a different billing address</summary>
      <label>Billing address, including city, state and PIN<textarea name="billingAddress" autoComplete="billing street-address" maxLength={500}/></label>
      <small>{pickup?'Optional for showroom pickup.':'Leave blank to use the delivery address.'}</small>
    </details>
    <div className="wide" aria-live="polite" aria-atomic="true">
      {pickup?<p>Showroom pickup · No shipping charge. <a href="/contact" target="_blank" rel="noreferrer">Showroom details</a></p>:
        <p>{demo?'Demo shipping':'Shipping'} <strong>{shippingLabel}</strong> · <a href="/policies/shipping" target="_blank" rel="noreferrer">Shipping information</a></p>}
      {!pickup&&days&&<p data-delivery-estimate="">Estimated delivery in {days} {days==='1'?'day':'days'} after dispatch.</p>}
      {!pickup&&<details><summary>Delivery timing</summary>
        <p style={{whiteSpace:'pre-line',overflowWrap:'anywhere'}}>{shippingInfo.trim()||'Contact the showroom for a delivery estimate before ordering.'}</p>
      </details>}
      <p className="price">Total {pickup?pickupTotal:shippedTotal}</p>
      {!demo&&<p>{pickup?'Pay at the showroom when you collect your order.':'Pay when your order arrives.'}</p>}
    </div>
    <div className="wide"><button>{demo?'Place demo order':pickup?'Place pickup order':'Place cash on delivery order'}</button></div>
  </>;
}
