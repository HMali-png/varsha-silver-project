'use client';

export default function ShopError({retry}:{retry:()=>void}) {
  return <main className="wrap">
    <h1>We could not load this page</h1>
    <p>Please try again. If you just placed an order, check its status before submitting it again.</p>
    <div className="inline"><button onClick={retry}>Try again</button><a href="/">Return to the shop</a></div>
  </main>;
}
