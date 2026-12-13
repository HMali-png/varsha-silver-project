'use client';

import {useTransition} from 'react';

export default function ShopError({retry}:{retry:()=>void}) {
  const [pending,startTransition]=useTransition();
  return <main className="wrap">
    <h1>We could not load this page</h1>
    <p role="alert">Please try again. If you just placed an order, check its status before submitting it again.</p>
    <div className="inline"><button disabled={pending} onClick={()=>startTransition(retry)}>Try again</button><a href="/">Return to the shop</a></div>
    <p role="status">{pending?'Loading the page again…':''}</p>
  </main>;
}
