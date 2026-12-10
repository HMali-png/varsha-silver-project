'use client';

export function PrintOrder({label='Print receipt'}:{label?:string}) {
  return <button type="button" className="outline print-hide" onClick={()=>window.print()}>{label}</button>;
}
